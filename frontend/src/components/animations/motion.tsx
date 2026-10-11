"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(ScrollTrigger, useGSAP);

// The wrapper hydrates with its page, before any timeline mutates its DOM.
export function HomeMotion({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const match = gsap.matchMedia();
      match.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-hero-reveal]", {
          y: 25,
          opacity: 0.75,
          stagger: 0.09,
          duration: 1.05,
          ease: "power3.out",
          clearProps: "all",
        });
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
          gsap.from(element, {
            y: 30,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            clearProps: "all",
            scrollTrigger: { trigger: element, start: "top 92%", once: true },
          });
        });
        const story = scope.current?.querySelector(".signature-image");
        if (story && window.innerWidth >= 1024)
          gsap.fromTo(
            story,
            { y: 16 },
            {
              y: -16,
              ease: "none",
              scrollTrigger: {
                trigger: scope.current?.querySelector(".signature"),
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            },
          );
        const media = scope.current?.querySelector(".hero-photo");
        if (media)
          gsap.from(media, { scale: 1.045, duration: 1.7, ease: "power2.out", clearProps: "all" });
      });
      return () => match.revert();
    },
    { scope },
  );
  return <div ref={scope}>{children}</div>;
}
export function Motion() {
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)").matches)
      return;
    const lenis = new Lenis({
      duration: 0.85,
      anchors: true,
      prevent: (node) =>
        node.tagName === "DIALOG" ||
        !!node.closest("dialog") ||
        document.documentElement.dataset.modal === "true",
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
