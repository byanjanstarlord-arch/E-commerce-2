import Link from "next/link";
import { notFound } from "next/navigation";
const policies: Record<string, { title: string; sections: { title: string; text: string }[] }> = {
  privacy: {
    title: "Privacy, considered.",
    sections: [
      {
        title: "About this demonstration",
        text: "This policy explains the data used by the development demonstration. It is not a finalized commercial privacy policy. A real business identity, privacy contact, retention schedule and applicable legal basis must be provided before launch.",
      },
      {
        title: "What is stored",
        text: "The application stores an essential session cookie, cart selections, wishlist items, saved studio configurations and account information. If you submit them, addresses, contact messages and newsletter email addresses are saved in the backend database. Passwords are hashed using Django’s password framework.",
      },
      {
        title: "Your choices",
        text: "Newsletter enrollment requires explicit consent. Newsletter automation and unsubscribe delivery are not enabled in this development build. Contact the studio to request removal of your demonstration subscriber record. You can remove saved objects, cart lines, configurations and addresses yourself.",
      },
      {
        title: "Payments and external services",
        text: "Payment information is entered in Razorpay’s hosted checkout only when sandbox keys are configured. Objectory does not store card details. Original concept assets and fonts are served locally in development. There are no advertising or analytics cookies in this build.",
      },
      {
        title: "Using real personal data",
        text: "Please use sample information while exploring the demonstration. The application has not completed a production security or privacy review. Contact and deletion requests can be submitted through the contact form.",
      },
    ],
  },
  terms: {
    title: "A thoughtful demonstration.",
    sections: [
      {
        title: "Demonstration terms",
        text: "Objectory Studio is a development demonstration. Catalog objects, prices, shipping estimates, stock counts and images are sample content. Browsing or submitting a sandbox checkout does not create a real sale or a physical fulfillment commitment.",
      },
      {
        title: "Your account and designs",
        text: "Use sample information and keep account credentials private. Studio previews are original procedural concepts, not precise manufacturing specifications. Saved choices are validated against demonstration rules and prices maintained by the backend.",
      },
      {
        title: "Sandbox payment",
        text: "Checkout is disabled without Razorpay test configuration. When enabled, use test details only. An order is marked paid only after server verification of a captured sandbox payment. This build rejects live Razorpay keys.",
      },
      {
        title: "Before a commercial launch",
        text: "Final seller details, tax treatment, accepted payment methods, fulfillment responsibilities, warranties, dispute resolution and legally reviewed policies must be supplied before the application is used commercially.",
      },
    ],
  },
  shipping: {
    title: "A place for delivery details.",
    sections: [
      {
        title: "Demonstration shipping",
        text: "Sample shipping is ₹150 for orders below ₹3,000 and complimentary for orders of ₹3,000 or more. These amounts are backend-calculated demonstration estimates, not a carrier quotation.",
      },
      {
        title: "Addresses",
        text: "The initial checkout supports Indian addresses with city, state or union territory, a 6-digit PIN code and a 10-digit mobile number. A valid-format PIN code does not confirm delivery serviceability.",
      },
      {
        title: "No physical dispatch",
        text: "This demonstration does not ship products. Dispatch windows, carriers, tracking, serviceable PIN codes, delivery charges and handling of lost packages must be configured and confirmed before launch.",
      },
    ],
  },
  returns: {
    title: "Care for what you keep.",
    sections: [
      {
        title: "Demonstration returns",
        text: "No physical products are purchased or fulfilled by this demonstration, so a commercial return process is not active. Sandbox payment issues must be reconciled in the test payment provider account.",
      },
      {
        title: "Product care",
        text: "Concept descriptions are not final care instructions. Material-specific cleaning, durability, warranty and repair guidance must be validated using manufactured products before publication.",
      },
      {
        title: "Before launch",
        text: "Return eligibility, the return window, personalized-object exceptions, refund timings, return shipping responsibility and customer support details require business and legal review.",
      },
    ],
  },
};
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: policies[slug]?.title ?? "Policy unavailable" };
}
export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = policies[slug];
  if (!policy) notFound();
  return (
    <article className="section policy">
      <div className="breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Policies</span>
      </div>
      <h1>{policy.title}</h1>
      <p>Development policy. Last updated 11 October 2026.</p>
      {policy.sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          <p>{section.text}</p>
        </section>
      ))}
      <p style={{ marginTop: 35 }}>
        Have a question? <Link href="/contact">Contact the studio.</Link>
      </p>
    </article>
  );
}
