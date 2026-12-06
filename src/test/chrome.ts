import { existsSync } from "node:fs";
import process from "node:process";

/** Dónde está Chrome para los e2e (`CHROME_PATH` o una instalación habitual); `undefined` si no hay y el e2e se salta. */
const CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];

export const chromePath = CANDIDATES.find((candidate) => candidate && existsSync(candidate));
