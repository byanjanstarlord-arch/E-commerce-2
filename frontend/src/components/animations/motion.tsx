"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  motionAllowed,
  desktopMotion,
  setScrollEngine,
} from "@/lib/motion";

export function HomeMotion({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const match = gsap.matchMedia();
      match.add({ animate: motionAllowed, desktop: desktopMotion }, (context) => {
        if (!context.conditions?.animate) return;
        const desktop = !!context.conditions.desktop;
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .from(
            "[data-hero-heading] .motion-line-inner",
            {
              yPercent: desktop ? 24 : 14,
              opacity: 0.82,
              duration: desktop ? 1.15 : 0.7,
              stagger: 0.1,
              clearProps: "transform,opacity",
            },
            0,
          )
          .from(
            "[data-hero-reveal]",
            { y: 14, duration: 0.85, stagger: 0.08, clearProps: "transform" },
            0.12,
          )
          .fromTo(
            ".hero-photo",
            { clipPath: "inset(0 10% 0 0)" },
            {
              clipPath: "inset(0 0% 0 0)",
              duration: desktop ? 1.35 : 0.75,
              clearProps: "clipPath",
            },
            0,
          )
          .fromTo(
            ".hero-photo .motion-media",
            { scale: 1.065 },
            { scale: 1, duration: desktop ? 1.65 : 0.85, clearProps: "transform" },
            0,
          )
          .from(".hero-caption", { y: 8, duration: 0.7, clearProps: "transform" }, 0.25);
        gsap.utils
          .toArray<HTMLElement>("[data-editorial-heading]:not([data-hero-heading])")
          .forEach((heading) => {
            if (heading.closest(".product-story")) return;
            gsap.from(heading.querySelectorAll(".motion-line-inner"), {
              yPercent: desktop ? 105 : 70,
              duration: desktop ? 0.95 : 0.65,
              stagger: 0.09,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: { trigger: heading, start: "top 96%", once: true },
            });
          });
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
          if (element.tagName === "SECTION" || element.querySelector("[data-editorial-heading]"))
            return;
          gsap.from(element, {
            y: desktop ? 20 : 12,
            duration: 0.8,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: { trigger: element, start: "top 96%", once: true },
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-image-mask]").forEach((frame) => {
          gsap.fromTo(
            frame,
            { clipPath: "inset(14% 0 0 0)" },
            {
              clipPath: "inset(0% 0 0 0)",
              duration: desktop ? 1.2 : 0.7,
              ease: "power3.out",
              clearProps: "clipPath",
              scrollTrigger: { trigger: frame, start: "top 98%", once: true },
            },
          );
        });
        if (desktop) {
          gsap.to(".hero-copy", {
            y: -30,
            ease: "none",
            scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.65 },
          });
          gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((frame) => {
            gsap.fromTo(
              frame.querySelector(".motion-media"),
              { yPercent: -3 },
              {
                yPercent: 3,
                ease: "none",
                scrollTrigger: {
                  trigger: frame,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.7,
                },
              },
            );
          });
        }
      });
      return () => match.revert();
    },
    { scope },
  );
  return (
    <div ref={scope} data-motion-scope="home">
      {children}
    </div>
  );
}

export function Motion() {
  const pathname = usePathname();
  useEffect(() => {
    let engine: Lenis | null = null;
    let disposed = false;
    let refreshFrame = 0;
    let mediaScroll: number | null = null;
    const refresh = () => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => {
        if (!disposed) {
          engine?.resize();
          ScrollTrigger.refresh();
        }
      });
    };
    const match = gsap.matchMedia();
    // Removing the last trigger during a media refresh clears GSAP's scroll
    // memory. Preserve the actual viewport position across that refresh.
    const rememberScroll = () => {
      mediaScroll = window.scrollY;
    };
    const restoreScroll = () => {
      if (mediaScroll === null) return;
      if (engine) engine.scrollTo(mediaScroll, { immediate: true, force: true });
      else window.scrollTo({ top: mediaScroll, behavior: "instant" });
      mediaScroll = null;
      ScrollTrigger.update();
    };
    ScrollTrigger.addEventListener("revert", rememberScroll);
    ScrollTrigger.addEventListener("matchMedia", restoreScroll);
    match.add(desktopMotion, () => {
      const lenis = new Lenis({
        duration: 0.9,
        autoRaf: false,
        syncTouch: false,
        anchors: { offset: -120 },
        prevent: (node) =>
          !!node.closest("dialog") || document.documentElement.dataset.modal === "true",
      });
      engine = lenis;
      setScrollEngine(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const resize = () => lenis.resize();
      ScrollTrigger.addEventListener("refresh", resize);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      if (document.documentElement.dataset.modal === "true") lenis.stop();
      return () => {
        gsap.ticker.remove(tick);
        lenis.off("scroll", ScrollTrigger.update);
        ScrollTrigger.removeEventListener("refresh", resize);
        lenis.destroy();
        engine = null;
        setScrollEngine(null);
      };
    });
    const modalObserver = new MutationObserver(() => {
      if (document.documentElement.dataset.modal === "true") engine?.stop();
      else {
        engine?.start();
        refresh();
      }
    });
    modalObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-modal"],
    });
    const resizeObserver = new ResizeObserver(refresh);
    const main = document.querySelector("main");
    if (main) resizeObserver.observe(main);
    void document.fonts.ready.then(() => {
      if (!disposed) refresh();
    });
    refresh();
    return () => {
      disposed = true;
      cancelAnimationFrame(refreshFrame);
      modalObserver.disconnect();
      resizeObserver.disconnect();
      ScrollTrigger.removeEventListener("revert", rememberScroll);
      ScrollTrigger.removeEventListener("matchMedia", restoreScroll);
      match.revert();
    };
  }, [pathname]);
  return null;
}
