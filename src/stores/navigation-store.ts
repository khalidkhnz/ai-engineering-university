import { create } from 'zustand'

interface NavigationStore {
  mobileNavOpen: boolean
  setMobileNavOpen(open: boolean): void
}

export const useNavigationStore = create<NavigationStore>()((set) => ({
  mobileNavOpen: false,
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
}))
