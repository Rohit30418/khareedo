type ToastKind = "success" | "error" | "info";
export type ToastMessage = { message: string; kind: ToastKind };
function notify(kind: ToastKind, message: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<ToastMessage>("khareedo:toast", { detail: { kind, message } }));
}
export const toast = {
  success: (message: string) => notify("success", message),
  error: (message: string) => notify("error", message),
  info: (message: string) => notify("info", message),
};
