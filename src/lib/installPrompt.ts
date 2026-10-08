/** Shares the browser's "install app" prompt between the banner and the profile menu. */
export type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let current: InstallPrompt | null = null;
const listeners = new Set<() => void>();

export function setInstallPrompt(prompt: InstallPrompt | null) {
  current = prompt;
  listeners.forEach((l) => l());
}

export const getInstallPrompt = () => current;

export function subscribeInstallPrompt(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function runInstallPrompt() {
  if (!current) return false;
  await current.prompt();
  const { outcome } = await current.userChoice;
  setInstallPrompt(null);
  return outcome === "accepted";
}
