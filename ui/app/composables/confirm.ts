export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmColor?: "primary" | "secondary" | "success" | "info" | "warning" | "error" | "neutral";
}

interface ConfirmState {
  open: boolean;
  options: ConfirmOptions;
  resolve?: (value: boolean) => void;
}

export function useConfirmState() {
  return useState<ConfirmState>("confirm-dialog", () => ({
    open: false,
    options: { title: "" },
  }));
}

export function useConfirm(options: ConfirmOptions | string): Promise<boolean> {
  const state = useConfirmState();
  if (state.value.resolve) {
    state.value.resolve(false);
  }
  const normalized: ConfirmOptions = typeof options === "string" ? { title: options } : options;
  return new Promise<boolean>((resolve) => {
    state.value = {
      open: true,
      options: normalized,
      resolve,
    };
  });
}

export function resolveConfirm(result: boolean) {
  const state = useConfirmState();
  const resolve = state.value.resolve;
  state.value.open = false;
  state.value.resolve = undefined;
  resolve?.(result);
}
