"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, useGSAP);
// Lenis and scrubbed timelines share one uninterrupted clock.
gsap.ticker.lagSmoothing(0);
export { gsap, ScrollTrigger, useGSAP };
export const motionAllowed = "(prefers-reduced-motion: no-preference)";
export const pointerMotion = `${motionAllowed} and (hover: hover) and (pointer: fine)`;
export const desktopMotion = `${pointerMotion} and (min-width: 1024px)`;
let engine: Lenis | null = null;
export function setScrollEngine(value: Lenis | null) {
  engine = value;
}
export function scrollToChapter(element: HTMLElement) {
  if (engine) {
    // Sync a native jump (keyboard, browser restoration, assistive technology)
    // before computing the next destination; Lenis may not have seen it yet.
    const position = window.scrollY;
    const box = element.getBoundingClientRect();
    const destination = position + box.top + box.height / 2 - window.innerHeight * 0.55;
    engine.scrollTo(position, { immediate: true });
    engine.scrollTo(destination, { duration: 0.85 });
  } else
    element.scrollIntoView({
      block: "center",
      behavior: window.matchMedia(motionAllowed).matches ? "smooth" : "instant",
    });
}
