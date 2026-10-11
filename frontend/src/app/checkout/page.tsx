import { Checkout } from "@/components/checkout/checkout";
export const metadata = { title: "Checkout", robots: { index: false } };
export default function CheckoutPage() {
  return (
    <>
      <div className="page-intro">
        <h1>Good things, on their way.</h1>
        <p>A considered checkout. Demonstration orders only.</p>
      </div>
      <section className="section" style={{ paddingTop: 0 }}>
        <Checkout />
      </section>
    </>
  );
}
