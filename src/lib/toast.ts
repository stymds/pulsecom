import { toast as sonnerToast } from "sonner";

export const toast = {
  success: (message: string, description?: string) => {
    sonnerToast.success(message, {
      description,
    });
  },

  error: (message: string, description?: string) => {
    sonnerToast.error(message, {
      description,
    });
  },

  warning: (message: string, description?: string) => {
    sonnerToast.warning(message, {
      description,
    });
  },

  info: (message: string, description?: string) => {
    sonnerToast.info(message, {
      description,
    });
  },

  loading: (message: string) => {
    return sonnerToast.loading(message);
  },

  dismiss: (toastId?: string | number) => {
    sonnerToast.dismiss(toastId);
  },

  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: unknown) => string);
    }
  ) => {
    return sonnerToast.promise(promise, messages);
  },
};

// Helper for form submission toasts
export async function withToast<T>(
  fn: () => Promise<T>,
  options: {
    loading?: string;
    success?: string;
    error?: string;
  } = {}
): Promise<T> {
  const {
    loading = "Processing...",
    success = "Success!",
    error = "Something went wrong",
  } = options;

  const toastId = toast.loading(loading);

  try {
    const result = await fn();
    toast.dismiss(toastId);
    toast.success(success);
    return result;
  } catch (err) {
    toast.dismiss(toastId);
    toast.error(error);
    throw err;
  }
}
