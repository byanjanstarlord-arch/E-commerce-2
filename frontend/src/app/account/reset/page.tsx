import { ResetPassword } from "@/components/account/reset-password";
export const metadata = { title: "Reset your password", robots: { index: false } };
export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ uid?: string; token?: string }>;
}) {
  const query = await searchParams;
  return (
    <>
      <div className="page-intro">
        <h1>A fresh start.</h1>
        <p>Choose a new password for your account.</p>
      </div>
      <section className="section">
        <ResetPassword uid={query.uid ?? ""} token={query.token ?? ""} />
      </section>
    </>
  );
}
