import { Wishlist } from "@/components/products/wishlist";
export const metadata = { title: "Saved objects" };
export default function WishlistPage() {
  return (
    <>
      <div className="page-intro">
        <h1>Objects you have an eye on.</h1>
        <p>A collection of your own. Saved for another look.</p>
      </div>
      <section className="section" style={{ paddingTop: 0 }}>
        <Wishlist />
      </section>
    </>
  );
}
