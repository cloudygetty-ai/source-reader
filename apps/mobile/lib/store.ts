import { create } from 'zustand';

interface AppState {
  userId: string;
  currentRepoId: string | null;
  setUserId: (id: string) => void;
  setCurrentRepo: (id: string) => void;
}

export const useStore = create<AppState>((set) => ({
  userId: 'demo-user',
  currentRepoId: null,
  setUserId: (id) => set({ userId: id }),
  setCurrentRepo: (id) => set({ currentRepoId: id }),
}));
