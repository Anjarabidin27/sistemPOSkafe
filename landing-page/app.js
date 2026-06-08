/* ==========================================================================
   KASIRQ LANDING PAGE — INTERACTIVE LOGIC
   ========================================================================== */

// --- GLOBAL CONFIG ---
const kasirqConfig = {
    brand: {
        name: "KasirQ",
        tagline: "Sistem operasional dan POS kasir terintegrasi F&B untuk menumbuhkan bisnis kuliner Anda."
    },
    pricing: {
        starter: { baseMonthly: 299000, annualDiscountFactor: 0.8 },
        pro:     { baseMonthly: 599000, annualDiscountFactor: 0.8 },
        addons: {
            outletCostMonthly: 150000,
            outletAnnualDiscountFactor: 0.8,
            foodDelivery: { monthly: 99000,  annual: 79000  },
            crm:          { monthly: 149000, annual: 119000 },
            accounting:   { monthly: 129000, annual: 99000  }
        }
    }
};

// --- INIT ---
document.addEventListener("DOMContentLoaded", () => {
    initNavbarScroll();
    initMobileMenu();
    initProductTabs();
    initPricingCalculator();
    initFAQAccordion();
    initLeadForm();
    initScrollAnimations();
    initMicroDemos();
    initStatsCounter();
    loadDynamicConfigs();
});

/* ==========================================================================
   1. NAVBAR SCROLL
   ========================================================================== */
function initNavbarScroll() {
    const navbar = document.getElementById("navbar");
    if (!navbar) return;
    window.addEventListener("scroll", () => {
        navbar.classList.toggle("scrolled", window.scrollY > 40);
    });
}

/* ==========================================================================
   2. MOBILE MENU
   ========================================================================== */
function initMobileMenu() {
    const btn  = document.getElementById("mobileMenuBtn");
    const menu = document.getElementById("navbarMenu");
    if (!btn || !menu) return;

    btn.addEventListener("click", () => {
        const open = menu.classList.toggle("active");
        const spans = btn.querySelectorAll("span");
        if (open) {
            spans[0].style.transform = "rotate(-45deg) translate(-5px, 5px)";
            spans[1].style.opacity   = "0";
            spans[2].style.transform = "rotate(45deg) translate(-5px, -5px)";
        } else {
            spans[0].style.transform = "";
            spans[1].style.opacity   = "";
            spans[2].style.transform = "";
        }
    });

    menu.querySelectorAll("a").forEach(item => {
        item.addEventListener("click", () => {
            menu.classList.remove("active");
            const spans = btn.querySelectorAll("span");
            spans[0].style.transform = "";
            spans[1].style.opacity   = "";
            spans[2].style.transform = "";
        });
    });
}

/* ==========================================================================
   PRODUCT TABS (F&B ↔ Retail)
   ========================================================================== */
function initProductTabs() {
    const tabs   = document.querySelectorAll(".ptab");
    const panels = document.querySelectorAll(".product-panel");
    if (!tabs.length) return;

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const target = tab.dataset.target;

            tabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");

            panels.forEach(p => {
                p.classList.remove("active");
                p.style.opacity = "0";
            });

            const activePanel = document.getElementById(`panel-${target}`);
            if (activePanel) {
                activePanel.classList.add("active");
                requestAnimationFrame(() => {
                    activePanel.style.transition = "opacity 0.3s ease";
                    activePanel.style.opacity = "1";
                });
            }

            // Update navbar login URL and hero CTA based on mode
            const loginBtn   = document.getElementById("navbar-login-btn");
            const heroCta    = document.getElementById("hero-cta-main");
            const screenImg  = document.getElementById("hero-screen-img");

            if (target === "retail") {
                if (loginBtn) loginBtn.href = "http://localhost:5175/login";
                if (heroCta)  heroCta.style.background = "var(--emerald)";
                if (screenImg) screenImg.src = "assets/kasirq_retail_dashboard.png";
            } else {
                if (loginBtn) loginBtn.href = "http://localhost:5173/login";
                if (heroCta)  heroCta.style.background = "";
                if (screenImg) screenImg.src = "assets/kasirq_fnb_dashboard.png";
            }
        });
    });

    // Init first panel opacity
    const firstPanel = document.querySelector(".product-panel.active");
    if (firstPanel) firstPanel.style.opacity = "1";
}
/* ==========================================================================
   3. STATS COUNTER ANIMATION
   ========================================================================== */
function initStatsCounter() {
    const counters = document.querySelectorAll(".stat-number[data-target]");
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el     = entry.target;
            const target = parseInt(el.getAttribute("data-target")) || 0;
            const dur    = 1800; // ms
            const start  = Date.now();

            const tick = () => {
                const elapsed  = Date.now() - start;
                const progress = Math.min(elapsed / dur, 1);
                const ease     = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.round(ease * target).toLocaleString("id-ID");
                if (progress < 1) requestAnimationFrame(tick);
            };

            requestAnimationFrame(tick);
            observer.unobserve(el);
        });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
}

/* ==========================================================================
   4. PRICING CALCULATOR (F&B)
   ========================================================================== */
function initPricingCalculator() {
    const pricingToggle    = document.getElementById("pricingToggle");
    const monthlyLbl       = document.getElementById("toggle-monthly-lbl");
    const yearlyLbl        = document.getElementById("toggle-yearly-lbl");
    const priceStarterEl   = document.getElementById("price-starter");
    const priceProEl       = document.getElementById("price-pro");
    const noteStarterEl    = document.getElementById("note-starter");
    const noteProEl        = document.getElementById("note-pro");
    const outletCountInput = document.getElementById("outletCount");
    const btnMinus         = document.getElementById("outletMinus");
    const btnPlus          = document.getElementById("outletPlus");
    const addonDelivery    = document.getElementById("addon-fooddelivery");
    const addonCrm         = document.getElementById("addon-crm");
    const addonAccounting  = document.getElementById("addon-accounting");
    const calcTotalEl      = document.getElementById("calc-total-price");
    const calcPeriodEl     = document.getElementById("calc-period");
    const calcSummaryEl    = document.getElementById("calc-summary-text");

    if (!pricingToggle || !priceStarterEl || !priceProEl) return;

    function calc() {
        const yearly = pricingToggle.checked;
        const factor = yearly ? kasirqConfig.pricing.starter.annualDiscountFactor : 1;

        const starterCost = Math.round(kasirqConfig.pricing.starter.baseMonthly * factor);
        const proCost     = Math.round(kasirqConfig.pricing.pro.baseMonthly     * factor);

        priceStarterEl.textContent = fmt(starterCost);
        priceProEl.textContent     = fmt(proCost);

        if (yearly) {
            monthlyLbl.classList.remove("billing-lbl-active");
            yearlyLbl.classList.add("billing-lbl-active");
            noteStarterEl.textContent = `Ditagih tahunan (Rp ${fmt(starterCost * 12)})`;
            noteProEl.textContent     = `Ditagih tahunan (Rp ${fmt(proCost * 12)})`;
        } else {
            monthlyLbl.classList.add("billing-lbl-active");
            yearlyLbl.classList.remove("billing-lbl-active");
            noteStarterEl.textContent = "Ditagih bulanan";
            noteProEl.textContent     = "Ditagih bulanan";
        }

        const outlets     = parseInt(outletCountInput?.value) || 0;
        const outletRate  = yearly
            ? Math.round(kasirqConfig.pricing.addons.outletCostMonthly * kasirqConfig.pricing.addons.outletAnnualDiscountFactor)
            : kasirqConfig.pricing.addons.outletCostMonthly;

        const delivRate   = yearly ? kasirqConfig.pricing.addons.foodDelivery.annual : kasirqConfig.pricing.addons.foodDelivery.monthly;
        const crmRate     = yearly ? kasirqConfig.pricing.addons.crm.annual          : kasirqConfig.pricing.addons.crm.monthly;
        const acctRate    = yearly ? kasirqConfig.pricing.addons.accounting.annual   : kasirqConfig.pricing.addons.accounting.monthly;

        let addons = 0;
        if (addonDelivery?.checked)   addons += delivRate;
        if (addonCrm?.checked)        addons += crmRate;
        if (addonAccounting?.checked) addons += acctRate;

        const total = proCost + (outlets * outletRate) + addons;

        if (calcTotalEl)  calcTotalEl.textContent  = fmt(total);
        if (calcPeriodEl) calcPeriodEl.textContent  = "/bulan";
        if (calcSummaryEl) {
            calcSummaryEl.textContent = yearly
                ? `Paket Pro tagihan tahunan (Hemat 20%). Total: Rp ${fmt(total * 12)}/tahun.`
                : `Paket Pro ditagih bulanan (termasuk ${outlets} cabang & add-on terpilih).`;
        }
    }

    pricingToggle.addEventListener("change", calc);
    addonDelivery?.addEventListener("change", calc);
    addonCrm?.addEventListener("change", calc);
    addonAccounting?.addEventListener("change", calc);

    btnMinus?.addEventListener("click", () => {
        const v = parseInt(outletCountInput.value) || 0;
        if (v > 0) { outletCountInput.value = v - 1; calc(); }
    });

    btnPlus?.addEventListener("click", () => {
        const v = parseInt(outletCountInput.value) || 0;
        if (v < 20) { outletCountInput.value = v + 1; calc(); }
    });

    pricingToggle.checked = true;
    calc();
    window.runPricingCalculation = calc;
}

function fmt(val) {
    return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/* ==========================================================================
   5. FAQ ACCORDION
   ========================================================================== */
function initFAQAccordion() {
    document.querySelectorAll(".faq-question").forEach(btn => {
        btn.addEventListener("click", () => {
            const item   = btn.parentElement;
            const answer = item.querySelector(".faq-answer");
            const isOpen = item.classList.contains("active");

            // Close all
            document.querySelectorAll(".faq-item").forEach(el => {
                el.classList.remove("active");
                const a = el.querySelector(".faq-answer");
                a.style.maxHeight = null;
                a.style.padding   = "0";
            });

            if (!isOpen) {
                item.classList.add("active");
                answer.style.maxHeight = answer.scrollHeight + 24 + "px";
            }
        });
    });
}

/* ==========================================================================
   6. LEAD FORM
   ========================================================================== */
function initLeadForm() {
    const form    = document.getElementById("leadForm");
    const success = document.getElementById("formSuccess");
    if (!form || !success) return;

    form.addEventListener("submit", e => {
        e.preventDefault();
        form.classList.add("hidden");
        success.classList.remove("hidden");
    });
}

/* ==========================================================================
   7. SCROLL REVEAL ANIMATIONS
   ========================================================================== */
function initScrollAnimations() {
    // Semua selector yang perlu di-reveal saat scroll
    const revealSelectors = [
        ".reveal-item",       // fs-item (features), testi-card, dll
        ".testi-card",
        ".stat-card",
        ".faq-item",
        ".price-card",
        ".partner-logo"
    ];

    const allTargets = document.querySelectorAll(revealSelectors.join(", "));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.classList.add("visible");
            el.style.opacity   = "1";
            el.style.transform = "translateY(0)";
            observer.unobserve(el);
        });
    }, { threshold: 0.06, rootMargin: "0px 0px -30px 0px" });

    // Set initial invisible state
    allTargets.forEach((el, i) => {
        el.style.opacity    = "0";
        el.style.transform  = "translateY(20px)";
        el.style.transition = `opacity 0.5s ease ${(i % 4) * 0.07}s, transform 0.5s ease ${(i % 4) * 0.07}s`;
        observer.observe(el);
    });
}

/* ==========================================================================
   8. MICRO-DEMOS (F&B)
   ========================================================================== */
function initMicroDemos() {

    // 8.1 F&B POS: toggle selected rows, recalc total
    const fnbOrders  = document.querySelectorAll(".clickable-order");
    const fnbTotalEl = document.getElementById("mini-pos-total");

    if (fnbOrders.length && fnbTotalEl) {
        fnbOrders.forEach(row => {
            row.addEventListener("click", () => {
                row.classList.toggle("selected");
                let total = 0;
                fnbOrders.forEach(r => {
                    if (r.classList.contains("selected")) total += parseInt(r.dataset.price) || 0;
                });
                fnbTotalEl.textContent = `Rp ${fmt(total)}`;
            });
        });
    }

    // 8.2 QR Order: add to cart
    const addMenuBtns  = document.querySelectorAll(".clickable-add-menu");
    const checkoutBtn  = document.getElementById("phone-checkout-btn");

    if (addMenuBtns.length && checkoutBtn) {
        let cart = {};
        addMenuBtns.forEach(btn => {
            btn.addEventListener("click", e => {
                e.stopPropagation();
                const id    = btn.id;
                const name  = btn.dataset.item;
                const price = parseInt(btn.dataset.price) || 0;
                if (btn.classList.contains("added")) {
                    btn.classList.remove("added");
                    btn.textContent = "Tambah";
                    delete cart[id];
                } else {
                    btn.classList.add("added");
                    btn.textContent = "Batal";
                    cart[id] = { name, price };
                }
                const count = Object.keys(cart).length;
                const total = Object.values(cart).reduce((s, i) => s + i.price, 0);
                checkoutBtn.textContent = count > 0
                    ? `${count} Item — Rp ${fmt(total)}`
                    : "Keranjang Kosong";
                checkoutBtn.style.backgroundColor = count > 0 ? "var(--success)" : "";
            });
        });

        checkoutBtn.addEventListener("click", () => {
            const count = Object.keys(cart).length;
            if (count > 0) {
                alert(`Simulasi QR Order: ${count} item dikirim ke dapur & kasir!`);
                cart = {};
                addMenuBtns.forEach(btn => {
                    btn.classList.remove("added");
                    btn.textContent = "Tambah";
                });
                checkoutBtn.textContent = "Keranjang Kosong";
                checkoutBtn.style.backgroundColor = "";
            }
        });
    }

    // 8.3 KDS: mark complete
    const kdsBtn     = document.getElementById("kds-complete-btn-1");
    const kdsTicket  = document.getElementById("kds-demo-ticket");
    const kdsSuccess = document.getElementById("kds-demo-success");

    if (kdsBtn && kdsTicket && kdsSuccess) {
        kdsBtn.addEventListener("click", () => {
            kdsTicket.classList.add("hidden");
            kdsSuccess.classList.remove("hidden");
            setTimeout(() => {
                kdsTicket.classList.remove("hidden");
                kdsSuccess.classList.add("hidden");
            }, 5000);
        });
    }

    // 8.4 Inventory refill
    const susuRow      = document.getElementById("susu-refill-row");
    const susuProgress = document.getElementById("susu-progress");
    const susuQtyLabel = document.getElementById("susu-qty-label");

    if (susuRow && susuProgress && susuQtyLabel) {
        let refilled = false;
        susuRow.addEventListener("click", () => {
            if (!refilled) {
                susuProgress.style.width   = "100%";
                susuProgress.classList.remove("inv-bar-warn");
                susuQtyLabel.textContent   = "10 Liter ✅";
                susuQtyLabel.style.color   = "var(--success)";
                refilled = true;

                const hint = susuRow.closest(".bento-card")?.querySelector(".interaction-hint");
                if (hint) {
                    const orig = hint.innerHTML;
                    hint.innerHTML = "✅ Stok susu diisi! Sistem backoffice terupdate otomatis.";
                    setTimeout(() => { hint.innerHTML = orig; }, 4000);
                }
            } else {
                susuProgress.style.width   = "20%";
                susuProgress.classList.add("inv-bar-warn");
                susuQtyLabel.textContent   = "2 Liter ⚠️";
                susuQtyLabel.style.color   = "";
                refilled = false;
            }
        });
    }

    // 8.5 RETAIL: POS barcode demo
    const retailOrders  = document.querySelectorAll(".clickable-retail-order");
    const retailTotalEl = document.getElementById("mini-retail-total");

    if (retailOrders.length && retailTotalEl) {
        const recalc = () => {
            let total = 0;
            retailOrders.forEach(r => {
                if (r.classList.contains("selected")) total += parseInt(r.dataset.price) || 0;
            });
            retailTotalEl.textContent = `Rp ${fmt(total)}`;
        };
        retailOrders.forEach(row => {
            row.addEventListener("click", () => { row.classList.toggle("selected"); recalc(); });
        });
        recalc();
    }

    // 8.6 RETAIL: Catalog online
    const retailAddBtns     = document.querySelectorAll(".clickable-retail-add");
    const retailCheckoutBtn = document.getElementById("retail-checkout-btn");

    if (retailAddBtns.length && retailCheckoutBtn) {
        let retailCart = {};
        retailAddBtns.forEach(btn => {
            btn.addEventListener("click", e => {
                e.stopPropagation();
                const id    = btn.id;
                const name  = btn.dataset.item;
                const price = parseInt(btn.dataset.price) || 0;
                if (btn.classList.contains("added")) {
                    btn.classList.remove("added");
                    btn.textContent = "Tambah";
                    delete retailCart[id];
                } else {
                    btn.classList.add("added");
                    btn.textContent = "Batal";
                    retailCart[id] = { name, price };
                }
                const count = Object.keys(retailCart).length;
                const total = Object.values(retailCart).reduce((s, i) => s + i.price, 0);
                retailCheckoutBtn.textContent = count > 0
                    ? `${count} Item — Rp ${fmt(total)}`
                    : "Keranjang Kosong";
                retailCheckoutBtn.style.backgroundColor = count > 0 ? "var(--success)" : "";
            });
        });

        retailCheckoutBtn.addEventListener("click", () => {
            const count = Object.keys(retailCart).length;
            if (count > 0) {
                alert(`Simulasi Catalog Online: ${count} item dikirim ke toko via WhatsApp!`);
                retailCart = {};
                retailAddBtns.forEach(btn => {
                    btn.classList.remove("added");
                    btn.textContent = "Tambah";
                });
                retailCheckoutBtn.textContent = "Keranjang Kosong";
                retailCheckoutBtn.style.backgroundColor = "";
            }
        });
    }

    // 8.7 RETAIL: Stok grosir → eceran
    const convertBtn  = document.getElementById("retail-convert-btn");
    const stockBox    = document.getElementById("retail-stock-box");
    const convertOk   = document.getElementById("retail-convert-success");
    const grosirEl    = document.getElementById("retail-stock-grosir");
    const eceranEl    = document.getElementById("retail-stock-eceran");

    if (convertBtn && stockBox && convertOk) {
        let dus = 15, pcs = 20;
        convertBtn.addEventListener("click", () => {
            if (dus <= 0) { convertBtn.textContent = "Stok Grosir Habis!"; convertBtn.disabled = true; return; }
            dus--; pcs += 40;
            if (grosirEl) grosirEl.textContent = `Stok Grosir: ${dus} Dus`;
            if (eceranEl) eceranEl.textContent = `Stok Eceran: ${pcs} Pcs`;
            stockBox.classList.add("hidden");
            convertOk.classList.remove("hidden");
            setTimeout(() => {
                stockBox.classList.remove("hidden");
                convertOk.classList.add("hidden");
                convertBtn.textContent = dus <= 0 ? "Stok Grosir Habis!" : `Pecah 1 Dus → Eceran (Sisa ${dus} Dus)`;
                if (dus <= 0) convertBtn.disabled = true;
            }, 3500);
        });
    }

    // 8.8 RETAIL: Loyalty poin
    const loyaltyRow  = document.getElementById("retail-loyalty-row");
    const pointsLabel = document.getElementById("retail-points-label");
    const pointsBar   = document.getElementById("retail-points-progress");

    if (loyaltyRow && pointsLabel && pointsBar) {
        let pts = 150;
        const max = 300;

        loyaltyRow.addEventListener("click", () => {
            const gain = Math.floor(Math.random() * 20) + 10;
            pts = Math.min(pts + gain, max);
            const pct = Math.round((pts / max) * 100);

            pointsLabel.textContent = `Poin: ${pts} / ${max}`;
            pointsBar.style.width = `${pct}%`;
            pointsBar.style.transition = "width 0.5s ease";

            const tier = loyaltyRow.querySelector(".loyalty-tier");
            if (tier) {
                if      (pts >= max) { tier.textContent = "🥇 Gold"; tier.style.color = "#f59e0b"; }
                else if (pts >= 200) { tier.textContent = "🥈 Gold Soon"; }
                else                 { tier.textContent = "Silver"; }
            }

            const hint = loyaltyRow.closest(".bento-card")?.querySelector(".interaction-hint");
            if (hint) {
                const orig = hint.innerHTML;
                hint.innerHTML = `🎉 +${gain} poin! Total: ${pts}/${max} poin.`;
                setTimeout(() => { hint.innerHTML = orig; }, 3000);
            }
        });
    }
}

/* ==========================================================================
   9. LOAD DYNAMIC CONFIGS FROM BACKEND API
   ========================================================================== */
async function loadDynamicConfigs() {
    try {
        const res = await fetch("http://localhost:8000/api/public/landing-page/configs");
        if (!res.ok) throw new Error("API not ok");
        const data    = await res.json();
        const configs = data.configs || [];

        configs.forEach(item => {
            if (item.key === "landing_starter_price" && item.value !== null)
                kasirqConfig.pricing.starter.baseMonthly = Number(item.value);
            if (item.key === "landing_pro_price" && item.value !== null)
                kasirqConfig.pricing.pro.baseMonthly = Number(item.value);
            if (item.key === "landing_outlet_price" && item.value !== null)
                kasirqConfig.pricing.addons.outletCostMonthly = Number(item.value);
            if (item.key === "landing_delivery_price" && item.value !== null) {
                kasirqConfig.pricing.addons.foodDelivery.monthly = Number(item.value);
                kasirqConfig.pricing.addons.foodDelivery.annual  = Math.round(Number(item.value) * 0.8);
            }
            if (item.key === "landing_crm_price" && item.value !== null) {
                kasirqConfig.pricing.addons.crm.monthly = Number(item.value);
                kasirqConfig.pricing.addons.crm.annual  = Math.round(Number(item.value) * 0.8);
            }
            if (item.key === "landing_accounting_price" && item.value !== null) {
                kasirqConfig.pricing.addons.accounting.monthly = Number(item.value);
                kasirqConfig.pricing.addons.accounting.annual  = Math.round(Number(item.value) * 0.8);
            }
        });

        // Update promo badge if present
        const badgeEl = document.querySelector(".hero-badge");
        const badgeCfg = configs.find(c => c.key === "landing_promo_badge");
        if (badgeEl && badgeCfg?.text_value) badgeEl.textContent = badgeCfg.text_value;

        // Update hero headline
        const headlineEl  = document.querySelector(".hero-headline");
        const headlineCfg = configs.find(c => c.key === "landing_headline");
        if (headlineEl && headlineCfg?.text_value) {
            let t = headlineCfg.text_value;
            headlineEl.innerHTML = t;
        }

        // Update addon price labels
        const delivEl = document.querySelector("#addon-fooddelivery ~ label .checkbox-pricing-info, label[for=addon-fooddelivery] .checkbox-pricing-info");
        if (delivEl) delivEl.textContent = `+ Rp ${fmt(kasirqConfig.pricing.addons.foodDelivery.annual)}/bln`;

        const crmEl   = document.querySelector("#addon-crm ~ label .checkbox-pricing-info, label[for=addon-crm] .checkbox-pricing-info");
        if (crmEl) crmEl.textContent = `+ Rp ${fmt(kasirqConfig.pricing.addons.crm.annual)}/bln`;

        const acctEl  = document.querySelector("#addon-accounting ~ label .checkbox-pricing-info, label[for=addon-accounting] .checkbox-pricing-info");
        if (acctEl) acctEl.textContent = `+ Rp ${fmt(kasirqConfig.pricing.addons.accounting.annual)}/bln`;

        const helpEl  = document.querySelector(".help-text-label");
        if (helpEl) helpEl.textContent = `+ Rp ${fmt(kasirqConfig.pricing.addons.outletCostMonthly)} / bulan per cabang tambahan`;

        // Re-run pricing calculator
        if (window.runPricingCalculation) window.runPricingCalculation();

    } catch (err) {
        console.warn("Dynamic config load failed, using static fallback:", err.message);
    }
}
