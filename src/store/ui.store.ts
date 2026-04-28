import { create } from "zustand";
import type { ToastItem, ToastVariant, WsStatus } from "@/types/ui.types";

let toastCounter = 0;

interface UiState {
  toasts: ToastItem[];
  wsStatus: WsStatus;
  addToast: (toast: { variant: ToastVariant; title: string; description?: string }) => void;
  dismissToast: (id: string) => void;
  setWsStatus: (status: WsStatus) => void;
}

export const useUiStore = create<UiState>((set) => ({
  toasts: [],
  wsStatus: "disconnected",

  addToast: (toast) =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        { ...toast, id: String(++toastCounter) },
      ],
    })),

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  setWsStatus: (wsStatus) => set({ wsStatus }),
}));
