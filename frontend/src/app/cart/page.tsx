import { CartContent } from "@/components/cart/cart-content";
export const metadata = { title: "Your bag" };
export default function CartPage() {
  return (
    <>
      <div className="page-intro">
        <h1>A few good things.</h1>
        <p>Your selected objects. A little more intention.</p>
      </div>
      <section className="section" style={{ paddingTop: 0 }}>
        <CartContent full />
      </section>
    </>
  );
}
