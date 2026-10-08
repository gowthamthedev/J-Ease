import { loadFont as loadBricolage } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadInstrument } from "@remotion/google-fonts/InstrumentSans";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

export const display = loadBricolage("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;
export const sans = loadInstrument("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily;
export const brandFont = loadMontserrat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;

/** The app's own palette (src/app/globals.css). */
export const C = {
  paper: "#f5f6fa",
  surface: "#ffffff",
  ink: "#191b2b",
  muted: "#5b6074",
  line: "#e2e4ee",
  brand: "#1128a6",
  brandDeep: "#0d1f86",
  loom50: "#eff2fd",
  loom100: "#dde3fb",
  loom200: "#bcc7f4",
  loom400: "#5d74de",
  loom500: "#2f48c6",
  turmeric50: "#fdf6e6",
  turmeric400: "#f0b740",
  turmeric500: "#e9a21b",
  turmeric700: "#9c6a0c",
  leaf50: "#e9f6f1",
  leaf500: "#1e7a5f",
  leaf700: "#135642",
  chili500: "#c8382e",
  night: "#0c0e19",
  nightSurface: "#141727",
};

export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const J_PATH =
  "M35.3 17.8H71.3V58C71.3 72.6 62.6 81.8 49 81.8C40.4 81.8 33.4 77.9 28.9 71.8L36.7 63.3C39.6 67.6 43.6 70.7 49 70.7C55 70.7 58.4 66.4 58.4 57.6V28.9H35.3Z";
