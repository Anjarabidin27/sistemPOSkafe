import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface CartItem {
  menu_item_id: string
  name: string
  price: number
  quantity: number
  notes: string
}

interface CartState {
  items: CartItem[]
  merchantId: string
  merchantSlug: string
  tableToken: string
  tableNumber: string
  merchantName: string
  brandColor: string
  bannerUrl: string | null
  theme: string
  promoBanners: string[]
  taxRate: number
  serviceRate: number
  isTaxEnabled: boolean
  isServiceEnabled: boolean
  appCustomization: { search_placeholder?: string; promo_pill?: string; flash_sale_title?: string; flash_sale_discount?: string } | null
  setTableInfo: (info: { 
    merchantId: string;
    merchantSlug: string; 
    tableToken: string; 
    tableNumber: string; 
    merchantName: string; 
    brandColor: string;
    bannerUrl: string | null;
    theme: string;
    promoBanners: string[];
    taxRate: number;
    serviceRate: number;
    isTaxEnabled: boolean;
    isServiceEnabled: boolean;
    appCustomization: any;
  }) => void
  addItem: (item: Omit<CartItem, 'quantity' | 'notes'>) => void
  removeItem: (id: string) => void
  updateQty: (id: string, qty: number) => void
  updateNotes: (id: string, notes: string) => void
  clearCart: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      merchantId: '',
      merchantSlug: '',
      tableToken: '',
      tableNumber: '',
      merchantName: '',
      brandColor: '#6366f1',
      bannerUrl: null,
      theme: 'default',
      promoBanners: [],
      taxRate: 0,
      serviceRate: 0,
      isTaxEnabled: false,
      isServiceEnabled: false,
      appCustomization: null,
      setTableInfo: (info) => set({ ...info }),
      addItem: (newItem) => set((s) => {
        const existing = s.items.find(i => i.menu_item_id === newItem.menu_item_id)
        if (existing) return { items: s.items.map(i => i.menu_item_id === newItem.menu_item_id ? { ...i, quantity: i.quantity + 1 } : i) }
        return { items: [...s.items, { ...newItem, quantity: 1, notes: '' }] }
      }),
      removeItem: (id) => set((s) => ({ items: s.items.filter(i => i.menu_item_id !== id) })),
      updateQty: (id, qty) => set((s) => ({
        items: qty === 0 ? s.items.filter(i => i.menu_item_id !== id) : s.items.map(i => i.menu_item_id === id ? { ...i, quantity: qty } : i)
      })),
      updateNotes: (id, notes) => set((s) => ({ items: s.items.map(i => i.menu_item_id === id ? { ...i, notes } : i) })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'smart-pos-cart',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
)
