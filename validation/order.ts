import { z } from "zod";

export const createOrderSchema = z.object({
  shippingName: z
    .string()
    .trim()
    .min(2, "Enter the recipient's full name")
    .max(100, "Name is too long"),
  shippingPhone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s()-]/g, ""))
    .refine(
      (value) => /^\+?\d{7,15}$/.test(value),
      "Enter a valid phone number (7 to 15 digits)"
    ),
  shippingAddress: z
    .string()
    .trim()
    .min(5, "Enter your complete street address")
    .max(500, "Address is too long"),
  shippingCity: z
    .string()
    .trim()
    .min(2, "Enter your city")
    .max(100, "City name is too long"),
  shippingState: z
    .string()
    .trim()
    .min(2, "Enter your state or region")
    .max(100, "State name is too long"),
  shippingPincode: z
    .string()
    .trim()
    .min(3, "Enter a valid postal or PIN code")
    .max(20, "Postal code is too long")
    .refine(
      (value) => /^[a-zA-Z0-9\s-]+$/.test(value),
      "Postal code contains invalid characters"
    ),
  shippingCountry: z
    .string()
    .trim()
    .min(2, "Enter your country")
    .max(100, "Country name is too long"),
  paymentMethod: z.enum(["COD", "CARD", "UPI"]),
  saveAddress: z.boolean().optional().default(false),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const orderQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  filter: z.enum(["all", "active", "delivered", "cancelled"]).default("all"),
});

export const orderActionSchema = z.object({
  action: z.literal("cancel"),
});

export const orderIdSchema = z.string().trim().min(1).max(128);
