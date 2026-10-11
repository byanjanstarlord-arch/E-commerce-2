"use client";
import type { UseFormRegister, FieldErrors } from "react-hook-form";
import type { z } from "zod";
import { addressSchema, states } from "@/lib/address-schema";
export type AddressValues = z.infer<typeof addressSchema>;
export function AddressFields({
  register,
  errors,
}: {
  register: UseFormRegister<AddressValues>;
  errors: FieldErrors<AddressValues>;
}) {
  const fields = [
    { key: "name", label: "Full name", autocomplete: "name", wide: true },
    { key: "phone", label: "Mobile number", autocomplete: "tel-national", wide: true },
    { key: "line1", label: "Street & building address", autocomplete: "address-line1", wide: true },
    {
      key: "line2",
      label: "Apartment, landmark (optional)",
      autocomplete: "address-line2",
      wide: true,
    },
    { key: "city", label: "City", autocomplete: "address-level2" },
    { key: "pincode", label: "PIN code", autocomplete: "postal-code" },
  ] as const;
  return (
    <div className="form-grid">
      {fields.map((field) => (
        <div key={field.key} className={`field ${"wide" in field ? "wide" : ""}`}>
          <label htmlFor={`address-${field.key}`}>{field.label}</label>
          <input
            id={`address-${field.key}`}
            autoComplete={field.autocomplete}
            inputMode={field.key === "phone" || field.key === "pincode" ? "numeric" : "text"}
            {...register(field.key)}
            aria-invalid={!!errors[field.key]}
            aria-describedby={errors[field.key] ? `error-${field.key}` : undefined}
          />
          {errors[field.key] && (
            <p id={`error-${field.key}`} className="field-error">
              {errors[field.key]?.message}
            </p>
          )}
        </div>
      ))}
      <div className="field wide">
        <label htmlFor="address-state">State / union territory</label>
        <select
          id="address-state"
          {...register("state")}
          aria-invalid={!!errors.state}
          aria-describedby={errors.state ? "error-state" : undefined}
        >
          <option value="">Select a state</option>
          {states.map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>
        {errors.state && (
          <p className="field-error" id="error-state">
            {errors.state.message}
          </p>
        )}
      </div>
      <input type="hidden" {...register("country")} value="IN" />
    </div>
  );
}
