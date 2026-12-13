"use client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { EditorialHeading } from "@/components/animations/editorial-heading";
import { useState } from "react";
const schema = z.object({
  email: z.email("Enter a valid email address."),
  consent: z.boolean().refine(Boolean, "Please agree to receive studio letters."),
});
export function Newsletter() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const [message, setMessage] = useState("");
  return (
    <section className="newsletter section" id="newsletter" data-reveal>
      <div>
        <span className="eyebrow">LETTERS FROM THE STUDIO</span>
        <EditorialHeading lines={["A little inspiration.", "Every now and then."]} />
        <p>New objects, thoughtful ideas, and a closer look at the studio.</p>
      </div>
      <form
        noValidate
        onSubmit={handleSubmit(async (values) => {
          try {
            const result = await api<{ message: string }>("newsletter/subscribe/", "POST", values);
            setMessage(result.message);
            reset();
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Please try again.");
          }
        })}
      >
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <div className="newsletter-input">
          <input
            id="newsletter-email"
            placeholder="Your email address"
            autoComplete="email"
            {...register("email")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "newsletter-error" : undefined}
          />
          <button aria-label="Subscribe to studio letters" disabled={isSubmitting}>
            <ArrowRight size={23} strokeWidth={1.5} />
          </button>
        </div>
        {errors.email && (
          <p className="field-error" id="newsletter-error">
            {errors.email.message}
          </p>
        )}
        <label className="consent">
          <input type="checkbox" {...register("consent")} />I agree to receive studio letters.
          Request removal anytime through our contact form.
        </label>
        {errors.consent && <p className="field-error">{errors.consent.message}</p>}
        <p role="status" className="form-status">
          {message}
        </p>
      </form>
    </section>
  );
}
