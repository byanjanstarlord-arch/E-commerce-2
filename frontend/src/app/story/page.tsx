import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
export const metadata = { title: "Our story", alternates: { canonical: "/story" } };
export default function StoryPage() {
  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">THE IDEA BEHIND OBJECTORY</span>
        <h1 style={{ marginTop: 23 }}>A more considered everyday.</h1>
        <p>Thoughtful objects. Useful details. A little space to make them your own.</p>
      </div>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="story-page-hero">
          <ProductImage
            src="/images/bundle.webp"
            alt="A thoughtfully arranged collection of workspace concept objects"
            priority
            sizes="100vw"
          />
        </div>
        <div className="story-prose">
          <h2>
            The objects we keep
            <br />
            shape the way we live.
          </h2>
          <p>
            Objectory Studio is a design concept built around a simple question: what if the things
            we use every day deserved a little more attention?
          </p>
          <p>
            Our demonstration collection explores the small objects that shape a workspace: a
            notebook ready for an idea, a cable with somewhere to live, a tray that keeps the
            essentials close. Each one is designed around usefulness, simple forms, and a palette
            that works together.
          </p>
          <p>
            The studio invites you into that process. Choose a material, a finish, a color, and an
            arrangement. See your choices take shape in a procedural 3D concept, then save a design
            that feels like yours.
          </p>
          <p>
            This is a working demonstration of the Objectory experience. Photography is original
            AI-generated concept imagery. Product descriptions, sample prices, and inventory are
            editable demonstration content. We make no unverified manufacturing, environmental, or
            certification claims.
          </p>
          <Link href="/shop" className="button" style={{ marginTop: 20 }}>
            Explore our objects <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
