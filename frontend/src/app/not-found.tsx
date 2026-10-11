import Link from "next/link";
export default function NotFound() {
  return (
    <div className="section empty-state">
      <h1>This object isn’t here.</h1>
      <p>The page may have moved, or the product is no longer in the collection.</p>
      <Link href="/shop" className="button">
        Explore the collection
      </Link>
    </div>
  );
}
