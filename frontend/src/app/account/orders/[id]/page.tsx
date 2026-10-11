import { OrderDetail } from "@/components/account/order-detail";
export const metadata = { title: "Your order", robots: { index: false } };
export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <div className="page-intro">
        <h1>A closer look at your order.</h1>
      </div>
      <section className="section" style={{ paddingTop: 20 }}>
        <OrderDetail id={id} />
      </section>
    </>
  );
}
