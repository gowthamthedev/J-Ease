export type ThemePref = "light" | "dark" | "system";

const KEY = "jease-theme";
const EVENT = "jease-theme-change";

/**
 * Runs inline in <head> before first paint: applies the saved theme (so there's no
 * flash of the wrong colours) and marks the splash as seen after the first visit
 * in this browser session.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var p=localStorage.getItem("${KEY}")||"system";var d=p==="dark"||(p==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);var c=document.documentElement.classList;if(d)c.add("dark");if(sessionStorage.getItem("jease-splash"))c.add("splash-seen");else sessionStorage.setItem("jease-splash","1")}catch(e){}})()`;

export function getThemePref(): ThemePref {
  if (typeof window === "undefined") return "system";
  const v = localStorage.getItem(KEY);
  return v === "light" || v === "dark" ? v : "system";
}

export function applyTheme(pref: ThemePref = getThemePref()) {
  const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function setThemePref(pref: ThemePref) {
  if (pref === "system") localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, pref);
  applyTheme(pref);
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeTheme(callback: () => void) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (getThemePref() === "system") applyTheme("system");
    callback();
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", onSystem);
  media.addEventListener("change", onSystem);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", onSystem);
    media.removeEventListener("change", onSystem);
  };
}
