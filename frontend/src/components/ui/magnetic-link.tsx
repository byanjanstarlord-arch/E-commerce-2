"use client";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, pointerMotion } from "@/lib/motion";
export function MagneticLink({
  href,
  children,
  className = "button",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  useGSAP(
    () => {
      const match = gsap.matchMedia();
      match.add(pointerMotion, () => {
        const element = ref.current;
        if (!element) return;
        const x = gsap.quickTo(element, "x", { duration: 0.35, ease: "power3.out" });
        const y = gsap.quickTo(element, "y", { duration: 0.35, ease: "power3.out" });
        const move = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const box = element.getBoundingClientRect();
          x(gsap.utils.clamp(-5, 5, (event.clientX - box.left - box.width / 2) * 0.07));
          y(gsap.utils.clamp(-4, 4, (event.clientY - box.top - box.height / 2) * 0.12));
        };
        const reset = () => {
          x(0);
          y(0);
        };
        element.addEventListener("pointermove", move);
        element.addEventListener("pointerleave", reset);
        element.addEventListener("blur", reset);
        return () => {
          element.removeEventListener("pointermove", move);
          element.removeEventListener("pointerleave", reset);
          element.removeEventListener("blur", reset);
          element.style.removeProperty("transform");
        };
      });
      return () => match.revert();
    },
    { scope: ref },
  );
  return (
    <Link ref={ref} href={href} className={className}>
      {children}
    </Link>
  );
}
