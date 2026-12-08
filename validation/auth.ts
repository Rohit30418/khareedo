
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100),

  email: z.string()
    .trim()
    .email("Invalid email address")
    .toLowerCase(),

  password: z.string()
    .min(8, "Minimum 8 characters required")
    .refine(
      value => new TextEncoder().encode(value).length <= 72,
      "Password is too long"
    ),

  phone: z.string()
    .trim()
    .transform(value => value.replace(/[\s()-]/g, ""))
    .refine(
      value => value === "" || /^\+?\d{7,15}$/.test(value),
      "Invalid phone number"
    )
    .optional(),

  gender: z.enum([
    "male",
    "female",
    "other",
    "prefer-not-to-say",
    ""
  ]).optional(),

  address: z.string().trim().max(500).optional(),

  city: z.string().trim().max(100).optional(),

  country: z.string().trim().max(100).optional(),

  consent: z.boolean().refine(
    value => value === true,
    "You must accept the terms"
  )

}).superRefine((data, ctx) => {

  const hasAddress = Boolean(
    data.address || data.city || data.country
  );

  if (hasAddress) {
    const fields = ["address", "city", "country"] as const;

    fields.forEach(field => {
      if (!data[field]) {
        ctx.addIssue({
          code: "custom",
          path: [field],
          message: `${field} is required`
        });
      }
    });
  }
});

export type RegisterInput = z.infer<typeof registerSchema>;



export const LoginSchema=z.object({
  email:z.string().trim().email("invalid email address").toLowerCase(),
  password:z.string().min(1,"Password is required").refine(
    value=>new TextEncoder().encode(value).length<=72,"Password is too long"
  )
})

export type LoginInput=z.infer<typeof LoginSchema>