import { Account } from "@/components/account/account";
export const metadata = { title: "Your account", robots: { index: false, follow: false } };
export default function AccountPage() {
  return (
    <>
      <div className="page-intro">
        <h1>Your own little Objectory.</h1>
        <p>Your objects, designs, orders and details. All in one place.</p>
      </div>
      <section className="section" style={{ paddingTop: 10 }}>
        <Account />
      </section>
    </>
  );
}
