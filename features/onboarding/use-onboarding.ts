import { create } from "zustand";
import { persist } from "zustand/middleware";

type OnboardingState = {
  /** Ya vio la bienvenida (se guarda en el navegador) */
  welcomeSeen: boolean;
  /** Cerró la lista de primeros pasos (se guarda en el navegador) */
  checklistDismissed: boolean;
  isWelcomeOpen: boolean;
  openWelcome: () => void;
  closeWelcome: () => void;
  dismissChecklist: () => void;
};

export const useOnboarding = create<OnboardingState>()(
  persist(
    (set) => ({
      welcomeSeen: false,
      checklistDismissed: false,
      isWelcomeOpen: false,
      openWelcome: () => set({ isWelcomeOpen: true }),
      closeWelcome: () => set({ isWelcomeOpen: false, welcomeSeen: true }),
      dismissChecklist: () => set({ checklistDismissed: true }),
    }),
    {
      name: "my-finance-onboarding",
      partialize: ({ welcomeSeen, checklistDismissed }) => ({ welcomeSeen, checklistDismissed }),
    },
  ),
);
