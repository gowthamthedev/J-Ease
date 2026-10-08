import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setConcurrency(4);
// Render with the Microsoft Edge already on this laptop (no extra browser download).
if (process.platform === "win32") {
  Config.setBrowserExecutable("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe");
}
