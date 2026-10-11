import { ContactForm } from "@/components/contact-form";
export const metadata = { title: "Contact the studio" };
export default function ContactPage() {
  return (
    <>
      <div className="page-intro">
        <h1>Let’s talk objects.</h1>
        <p>A question, an idea, or something you’d like to make yours.</p>
      </div>
      <section className="section contact-grid" style={{ paddingTop: 20 }}>
        <div>
          <h2>
            A conversation
            <br />
            starts here.
          </h2>
          <p>
            Use this form for product questions, customization requests, or feedback on the
            Objectory experience.
            <br />
            <br />
            Messages are saved in this demonstration and can be reviewed by authorized staff. Email
            delivery and support response times will be confirmed before a live launch.
          </p>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
