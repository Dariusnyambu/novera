import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      productIds: [],

      toggle: (productId) => {
        const has = get().productIds.includes(productId)
        set({
          productIds: has
            ? get().productIds.filter((id) => id !== productId)
            : [...get().productIds, productId],
        })
      },

      isWishlisted: (productId) => get().productIds.includes(productId),
      remove: (productId) =>
        set({ productIds: get().productIds.filter((id) => id !== productId) }),
    }),
    { name: 'novera-wishlist' }
  )
)
