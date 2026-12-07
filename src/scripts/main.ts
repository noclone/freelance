import "lenis/dist/lenis.css";
import { type Background, createBackground } from "./background";
import { setupPage, type Teardown } from "./motion";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

let background: Background | null = null;
let backgroundTried = false;
let teardown: Teardown | null = null;

function markBackground() {
  document.documentElement.classList.toggle("gl-on", background !== null);
}

function ensureBackground() {
  if (reduce || backgroundTried) return;
  backgroundTried = true;
  const canvas = document.getElementById("gl");
  if (canvas instanceof HTMLCanvasElement) background = createBackground(canvas);
}

document.addEventListener("astro:page-load", () => {
  teardown?.();
  ensureBackground();
  markBackground();
  teardown = setupPage({ reduce, finePointer, background });
});

document.addEventListener("astro:before-swap", () => {
  teardown?.();
  teardown = null;
});

document.addEventListener("astro:after-swap", markBackground);
