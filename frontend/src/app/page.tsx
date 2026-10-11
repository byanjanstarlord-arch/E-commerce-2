import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Layers3,
  SlidersHorizontal,
  PackageCheck,
  MoveUpRight,
} from "lucide-react";
import { getCatalog, getCategories } from "@/lib/server-api";
import { ProductCard } from "@/components/products/product-card";
import { ProductImage } from "@/components/ui/product-image";
import { MagneticLink } from "@/components/ui/magnetic-link";
import { Newsletter } from "@/components/newsletter";
import { money } from "@/lib/format";
import { HomeMotion } from "@/components/animations/motion";

export default async function Home() {
  const [catalog, categories] = await Promise.all([getCatalog(), getCategories()]);
  const hero = catalog.results.find((product) => product.slug === "modular-desk-organizer");
  const featured = catalog.results.filter((product) => product.featured).slice(0, 4);
  return (
    <HomeMotion>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow" data-hero-reveal>
            OBJECTS FOR INTENTIONAL LIVING
          </span>
          <h1 data-hero-reveal>
            Everyday objects.
            <br />
            <span>
              Extraordinary
              <br className="hero-break" /> by design.
            </span>
          </h1>
          <p data-hero-reveal>
            Thoughtfully crafted essentials for the spaces
            <br className="desktop-only" /> and moments that matter.
          </p>
          <div className="hero-ctas" data-hero-reveal>
            <MagneticLink href="/shop">
              Explore collection <ArrowUpRight size={18} strokeWidth={1.5} />
            </MagneticLink>
            <MagneticLink href="/studio/modular-desk-organizer" className="text-link">
              Enter the studio <ArrowRight size={17} strokeWidth={1.5} />
            </MagneticLink>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-photo">
            <ProductImage
              src={hero?.images[0]?.url ?? ""}
              alt="Olive modular organizer on a walnut base in afternoon sunlight"
              priority
              sizes="(max-width: 767px) 100vw, 58vw"
            />
          </div>
          <div className="hero-caption">
            <div>
              <span>THE WORKSPACE EDIT</span>
              <Link href={hero ? `/products/${hero.slug}` : "/shop"}>
                {hero?.name ?? "Explore the collection"}
                <ArrowUpRight size={15} />
              </Link>
            </div>
            <span>{hero ? money(hero.price) : ""}</span>
          </div>
        </div>
      </section>
      <div className="value-strip">
        <span>Purpose in every detail</span>
        <span>Objects that work together</span>
        <span>Designed to be made yours</span>
        <span>A more considered everyday</span>
      </div>
      <section className="section collection-section" id="collection">
        <div className="section-heading" data-reveal>
          <div>
            <h2>
              Good things.
              <br />
              For your everyday.
            </h2>
            <p>A considered collection. A place for everything.</p>
          </div>
          <Link className="text-link" href="/shop">
            Shop all objects <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="featured-grid">
          {featured.map((product, index) => (
            <div key={product.id} data-reveal>
              <ProductCard product={product} large={index === 0} />
            </div>
          ))}
        </div>
      </section>
      {hero && (
        <section className="signature section" data-reveal>
          <div className="signature-visual">
            <div className="signature-image">
              <ProductImage
                src={hero.images[0]?.url ?? ""}
                alt="Walnut base and olive organizer modules, development concept"
                sizes="(max-width: 767px) 100vw, 55vw"
              />
            </div>
            <div className="signature-caption">A home for your everyday essentials.</div>
          </div>
          <div className="signature-copy">
            <span className="eyebrow">OUR SIGNATURE OBJECT</span>
            <h2>
              Less clutter.
              <br />
              More clarity.
            </h2>
            <p>
              A cup, a tray, a place to pause. Our Modular Desk Organizer brings a little intention
              to your workspace.
            </p>
            <div className="signature-features">
              <div>
                <Layers3 size={22} strokeWidth={1.3} />
                <span>
                  One system.
                  <br />
                  Endless rearrangements.
                </span>
              </div>
              <div>
                <SlidersHorizontal size={22} strokeWidth={1.3} />
                <span>
                  Your materials.
                  <br />
                  Your point of view.
                </span>
              </div>
            </div>
            <Link className="text-link" href={`/products/${hero.slug}`}>
              Meet the organizer <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>
      )}
      <section className="studio-promo section" data-reveal>
        <div className="studio-promo-copy">
          <span className="studio-symbol" aria-hidden="true">
            <SlidersHorizontal size={30} strokeWidth={1} />
          </span>
          <h2>
            Designed by us.
            <br />
            Made yours.
          </h2>
          <p>
            A different shade. A thoughtful arrangement.
            <br />
            An object that feels like you.
          </p>
          <Link href="/studio/modular-desk-organizer" className="button">
            Start customizing <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="studio-promo-visual">
          <ProductImage
            src="/images/bundle.webp"
            alt="A coordinated collection of olive, walnut and aluminum workspace objects"
            sizes="(max-width: 767px) 100vw, 50vw"
          />
          <div className="studio-color-caption">
            <span className="color-dot" style={{ background: "#73785C" }} />
            <span className="color-dot" style={{ background: "#D7CCBC" }} />
            <span className="color-dot" style={{ background: "#444640" }} />
            <span>Find your palette.</span>
          </div>
        </div>
      </section>
      <section className="section category-section" data-reveal>
        <h2>Find your kind of object.</h2>
        <div className="category-links">
          {categories.map((category, index) => (
            <Link href={`/shop?category=${category.slug}`} key={category.slug}>
              <span className="category-number">0{index + 1}</span>
              <h3>{category.name}</h3>
              <MoveUpRight size={24} strokeWidth={1} />
            </Link>
          ))}
        </div>
      </section>
      <section className="philosophy section" data-reveal>
        <span className="eyebrow">A LITTLE MORE INTENTION</span>
        <h2>
          Not more things.
          <br />
          More thoughtful things.
        </h2>
        <div className="philosophy-points">
          <div>
            <h3>Form with purpose</h3>
            <p>Every curve, edge, and opening has a reason to be there.</p>
          </div>
          <div>
            <h3>Made for the everyday</h3>
            <p>Useful objects that find their place in your daily rituals.</p>
          </div>
          <div>
            <h3>Materials that make sense</h3>
            <p>Considered textures, simple finishes, and details you can feel.</p>
          </div>
        </div>
      </section>
      <section className="section small-edit" data-reveal>
        <div className="section-heading">
          <h2>A few more possibilities.</h2>
          <Link className="text-link" href="/shop">
            Find your next object <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="small-edit-grid">
          {catalog.results
            .filter((product) => !product.featured)
            .slice(0, 3)
            .map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
        </div>
      </section>
      <section className="brand-story section" data-reveal>
        <div className="story-image">
          <ProductImage
            src="/images/mat.webp"
            alt="A calm workspace with a felt mat and softly lit materials"
            sizes="(max-width: 767px) 100vw, 50vw"
          />
        </div>
        <div className="story-copy">
          <PackageCheck size={28} strokeWidth={1} />
          <h2>
            The objects we keep
            <br />
            shape the way we live.
          </h2>
          <p>
            Objectory began with a simple thought: the things around us should be as considered as
            the lives we want to lead.
          </p>
          <Link className="text-link" href="/story">
            A closer look at the studio <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
      <Newsletter />
    </HomeMotion>
  );
}
