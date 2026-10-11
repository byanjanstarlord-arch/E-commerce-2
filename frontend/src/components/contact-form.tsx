"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/lib/api";
import { ArrowRight } from "lucide-react";
const schema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.email("Enter a valid email address."),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters).").max(3000),
});
export function ContactForm() {
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (values) => {
        try {
          const result = await api<{ message: string }>("contact/", "POST", values);
          setMessage(result.message);
          reset();
        } catch (error) {
          setMessage(error instanceof Error ? error.message : "Please retry.");
        }
      })}
    >
      <div className="field">
        <label htmlFor="contact-name">Your name</label>
        <input
          id="contact-name"
          autoComplete="name"
          {...register("name")}
          aria-invalid={!!errors.name}
        />
        {errors.name && <p className="field-error">{errors.name.message}</p>}
      </div>
      <div className="field">
        <label htmlFor="contact-email">Email address</label>
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          {...register("email")}
          aria-invalid={!!errors.email}
        />
        {errors.email && <p className="field-error">{errors.email.message}</p>}
      </div>
      <div className="field">
        <label htmlFor="contact-message">What’s on your mind?</label>
        <textarea id="contact-message" {...register("message")} aria-invalid={!!errors.message} />
        {errors.message && <p className="field-error">{errors.message.message}</p>}
      </div>
      <button className="button" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send your message"}
        <ArrowRight size={17} />
      </button>
      <p role="status" className="form-status">
        {message}
      </p>
    </form>
  );
}
