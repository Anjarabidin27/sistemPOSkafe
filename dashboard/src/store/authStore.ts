import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UserInfo {
    id: string
    name: string
    email: string
    role: 'super_admin' | 'owner' | 'kasir'
    merchant_id: string | null
    merchant?: { name: string; brand_color?: string; slug?: string } | null
    outlet_id?: string | null
}

interface AuthState {
    token: string | null
    user: UserInfo | null
    setAuth: (token: string, user: UserInfo) => void
    setUser: (user: UserInfo) => void
    logout: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            token: null,
            user: null,
            setAuth: (token, user) => set({ token, user }),
            setUser: (user) => set({ user }),
            logout: () => set({ token: null, user: null }),
        }),
        { name: 'smartpos-auth' }
    )
)
