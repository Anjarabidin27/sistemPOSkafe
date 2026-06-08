import os
import sys
import zipfile
import paramiko

# Configuration
HOST = "43.156.27.169"
USER = "ubuntu"
SECRET = "Es4-Jn6-Jxq-WN4"
REMOTE_DIR = "/home/ubuntu/smart-pos"
ZIP_NAME = "smart-pos-deploy.zip"

def create_zip_archive():
    print(f"Creating ZIP archive: {ZIP_NAME}...")
    exclude_dirs = {
        'node_modules', 'vendor', '.git', '.github', 'dist', 
        '.idea', '.vscode', '__pycache__', 'docx_temp'
    }
    exclude_files = {
        ZIP_NAME, 'deploy.py', '.env', 'smart-pos-deploy.zip', 
        'temp_log.txt', 'temp_log_fix.txt', 'vps_check.py'
    }
    
    with zipfile.ZipFile(ZIP_NAME, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk('.'):
            # Modify dirs in-place to skip excluded directories
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            
            for file in files:
                if file in exclude_files:
                    continue
                file_path = os.path.join(root, file)
                # Keep relative path for archive
                arc_name = os.path.relpath(file_path, '.')
                print(f"Adding: {arc_name}")
                zipf.write(file_path, arc_name)
    print("ZIP archive created successfully.")

def upload_and_deploy():
    print(f"Connecting to {HOST} as {USER}...")
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    
    try:
        ssh.connect(HOST, username=USER, password=SECRET, timeout=15)
        print("SSH Connection established.")
        
        # SFTP Upload
        sftp = ssh.open_sftp()
        print(f"Uploading {ZIP_NAME} to remote...")
        sftp.put(ZIP_NAME, f"/home/ubuntu/{ZIP_NAME}")
        sftp.close()
        print("Upload completed.")
        
        # Deploy commands
        commands = [
            f"mkdir -p {REMOTE_DIR}",
            f"unzip -o /home/ubuntu/{ZIP_NAME} -d {REMOTE_DIR}",
            f"rm /home/ubuntu/{ZIP_NAME}",
            # Create MySQL Database
            "docker exec -i sihadir_mysql mysql -uroot -psihadir_root -e \"CREATE DATABASE IF NOT EXISTS smart_pos;\"",
            # Stop existing containers and delete volumes to refresh app_code
            f"cd {REMOTE_DIR} && docker compose down -v",
            # Build and launch new containers
            f"cd {REMOTE_DIR} && docker compose up -d --build",
            # Wait for backend to be ready
            "sleep 10",
            # Clean migrate and seed database
            "docker exec -i smart_pos_backend php artisan migrate:fresh --seed --force",
            # Clear & Cache Laravel config/routes
            "docker exec -i smart_pos_backend php artisan cache:clear",
            "docker exec -i smart_pos_backend php artisan config:cache",
            "docker exec -i smart_pos_backend php artisan route:cache",
            # Fix storage permissions just in case
            "docker exec -i smart_pos_backend chmod -R 777 storage bootstrap/cache"
        ]
        
        for cmd in commands:
            print(f"Executing: {cmd}")
            stdin, stdout, stderr = ssh.exec_command(cmd)
            
            # Read streams to block until command completes
            out_content = stdout.read().decode('utf-8', errors='ignore')
            err_content = stderr.read().decode('utf-8', errors='ignore')
            
            if out_content:
                # Clean characters that can crash console
                clean_out = out_content.encode(sys.stdout.encoding, errors='replace').decode(sys.stdout.encoding)
                print("STDOUT:")
                print(clean_out)
            if err_content:
                clean_err = err_content.encode(sys.stderr.encoding, errors='replace').decode(sys.stderr.encoding)
                print("STDERR:")
                print(clean_err)
                
        print("\nDeployment completed successfully!")
        
    except Exception as e:
        print(f"Deployment failed: {e}")
        sys.exit(1)
    finally:
        ssh.close()
        # Clean up local ZIP
        if os.path.exists(ZIP_NAME):
            os.remove(ZIP_NAME)
            print("Local ZIP archive cleaned up.")

if __name__ == "__main__":
    # Force UTF-8 stdout if supported, otherwise fall back to string cleaning
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except AttributeError:
        pass
        
    create_zip_archive()
    upload_and_deploy()
