import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Each cart line is keyed by product id + size + color so the same
// product in different variants stacks as separate lines.
const lineKey = (item) => `${item.productId}__${item.size || ''}__${item.color || ''}`

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const key = lineKey(item)
        const existing = get().items.find((i) => lineKey(i) === key)
        if (existing) {
          set({
            items: get().items.map((i) =>
              lineKey(i) === key ? { ...i, quantity: i.quantity + item.quantity } : i
            ),
          })
        } else {
          set({ items: [...get().items, item] })
        }
      },

      removeItem: (item) => {
        const key = lineKey(item)
        set({ items: get().items.filter((i) => lineKey(i) !== key) })
      },

      updateQuantity: (item, quantity) => {
        const key = lineKey(item)
        if (quantity <= 0) return get().removeItem(item)
        set({
          items: get().items.map((i) =>
            lineKey(i) === key ? { ...i, quantity } : i
          ),
        })
      },

      clear: () => set({ items: [] }),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'novera-cart' }
  )
)
