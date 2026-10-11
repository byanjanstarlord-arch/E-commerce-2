"use client";
import Link from "next/link";
import gsap from "gsap";
import { useRef } from "react";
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
  return (
    <Link
      ref={ref}
      href={href}
      className={className}
      onPointerMove={(event) => {
        if (
          !ref.current ||
          !window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches
        )
          return;
        const rect = ref.current.getBoundingClientRect();
        gsap.to(ref.current, {
          x: (event.clientX - rect.left - rect.width / 2) * 0.07,
          y: (event.clientY - rect.top - rect.height / 2) * 0.12,
          duration: 0.3,
          overwrite: true,
        });
      }}
      onPointerLeave={() => {
        if (ref.current) gsap.to(ref.current, { x: 0, y: 0, duration: 0.3, overwrite: true });
      }}
    >
      {children}
    </Link>
  );
}
