import { create } from "zustand";

type CommandMenuState = {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
};

export const useCommandMenu = create<CommandMenuState>((set) => ({
  isOpen: false,
  setOpen: (isOpen) => set({ isOpen }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
}));
