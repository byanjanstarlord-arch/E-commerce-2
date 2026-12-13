"use client";
import { useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  desktopMotion,
  motionAllowed,
  scrollToChapter,
} from "@/lib/motion";
import type { Product } from "@/types/commerce";

const chapters = [
  {
    title: "A place for everything.",
    text: "A cup, a tray, a place to pause. Give your daily essentials a considered home, and leave a little space for the work ahead.",
  },
  {
    title: "Look a little closer.",
    text: "The quiet relationship between a walnut base and olive modules. Explore the details in our concept photography.",
  },
  {
    title: "Make it your own.",
    text: "Choose your palette, material, and arrangement in the studio. See the available combinations and price before adding your object to the bag.",
  },
];
export function ProductStory({ product }: { product: Product }) {
  const scope = useRef<HTMLElement>(null);
  const previousImage = useRef(0);
  const [active, setActive] = useState(0);
  const id = useId();
  const imageIndex = active === 1 && product.images[1] ? 1 : 0;
  useGSAP(
    () => {
      const match = gsap.matchMedia();
      match.add(desktopMotion, () => {
        scope.current?.querySelectorAll<HTMLElement>(".story-chapter").forEach((chapter, index) => {
          ScrollTrigger.create({
            trigger: chapter,
            start: "top 55%",
            end: "bottom 55%",
            onEnter: () => setActive(index),
            onEnterBack: () => setActive(index),
            onRefresh: (self) => {
              if (self.isActive) setActive(index);
            },
          });
        });
      });
      return () => match.revert();
    },
    { scope },
  );
  useGSAP(
    () => {
      const old = previousImage.current;
      previousImage.current = imageIndex;
      const match = gsap.matchMedia();
      match.add(motionAllowed, () => {
        if (old === imageIndex) return;
        const photos = scope.current?.querySelectorAll(".story-photo");
        if (!photos) return;
        gsap.fromTo(
          photos[old],
          { opacity: 1 },
          { opacity: 0, duration: 0.55, ease: "power2.out", clearProps: "opacity" },
        );
        gsap.fromTo(
          photos[imageIndex],
          { opacity: 0, clipPath: "inset(0 0 14% 0)" },
          {
            opacity: 1,
            clipPath: "inset(0 0 0% 0)",
            duration: 0.75,
            ease: "power3.out",
            clearProps: "opacity,clipPath",
          },
        );
      });
      return () => match.revert();
    },
    { scope, dependencies: [imageIndex], revertOnUpdate: true },
  );
  const select = (index: number) => {
    setActive(index);
    if (window.matchMedia("(min-width: 1024px)").matches) {
      const chapter = scope.current?.querySelector<HTMLElement>(`[data-chapter="${index}"]`);
      if (chapter) scrollToChapter(chapter);
    }
  };
  return (
    <section
      className="signature section product-story"
      ref={scope}
      aria-label="The organizer, in detail"
    >
      <div className="story-sticky">
        <span className="eyebrow">OUR SIGNATURE OBJECT</span>
        <h2>
          Less clutter.
          <br />
          More clarity.
        </h2>
        <div className="signature-image story-photo-frame">
          {product.images.slice(0, 2).map((image, index) => (
            <div
              key={image.url}
              className="story-photo"
              data-current={index === imageIndex}
              aria-hidden={index !== imageIndex}
            >
              <ProductImage
                src={image.url}
                alt={image.alt}
                sizes="(max-width: 1023px) 100vw, 50vw"
              />
            </div>
          ))}
        </div>
        <p className="signature-caption">The Modular Desk Organizer. Concept photography.</p>
        <Link className="text-link" href={`/products/${product.slug}`}>
          Meet the organizer <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="story-narrative">
        <nav className="story-chapter-nav" aria-label="Organizer story chapters">
          {chapters.map((chapter, index) => (
            <button
              key={chapter.title}
              onClick={() => select(index)}
              aria-pressed={active === index}
              aria-controls={`${id}-${index}`}
            >
              <span>0{index + 1}</span>
              {["Organize", "Details", "Personalize"][index]}
            </button>
          ))}
        </nav>
        <div className="story-chapters">
          {chapters.map((chapter, index) => (
            <article
              className="story-chapter"
              data-chapter={index}
              data-active={active === index}
              id={`${id}-${index}`}
              key={chapter.title}
            >
              <span className="eyebrow">
                0{index + 1} /{" "}
                {["A CALMER WORKSPACE", "CONSIDERED DETAILS", "YOUR POINT OF VIEW"][index]}
              </span>
              <h3>{chapter.title}</h3>
              <p>{chapter.text}</p>
              {index === 2 && (
                <Link className="text-link" href={`/studio/${product.slug}`}>
                  Explore the studio <ArrowUpRight size={17} />
                </Link>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
