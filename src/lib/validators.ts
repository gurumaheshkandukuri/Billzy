import { z } from 'zod';

const phoneSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!/^[\d\s()+-]+$/.test(val)) {
        return false;
      }
      const digits = val.replace(/[\s()-]/g, '').replace(/^\+/, '');
      return /^\d{10,15}$/.test(digits);
    },
    { message: 'Enter a valid 10–15 digit phone number' }
  );

// ----------------------------------------------------------------------------
// 1. Auth Schemas
// ----------------------------------------------------------------------------

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z
      .string()
      .min(6, 'Confirm password must be at least 6 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ----------------------------------------------------------------------------
// 2. Business Profile Schema
// ----------------------------------------------------------------------------

export const businessProfileSchema = z.object({
  business_name: z
    .string()
    .trim()
    .min(2, 'Business name must be at least 2 characters')
    .max(100, 'Business name must be at most 100 characters'),
  phone: phoneSchema,
  address: z
    .string()
    .trim()
    .max(250, 'Address must be at most 250 characters')
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

// ----------------------------------------------------------------------------
// 3. Product Schema
// ----------------------------------------------------------------------------

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Product name is required')
    .max(120, 'Product name must be at most 120 characters'),
  price: z.coerce
    .number()
    .finite('Price must be a valid number')
    .min(0, 'Price cannot be negative')
    .max(9999999.99, 'Price exceeds maximum allowed value'),
});

// ----------------------------------------------------------------------------
// 4. Customer Schema
// ----------------------------------------------------------------------------

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Customer name is required')
    .max(100, 'Customer name must be at most 100 characters'),
  phone: phoneSchema,
});

// ----------------------------------------------------------------------------
// 5. Billing Schemas
// ----------------------------------------------------------------------------

export const billItemInputSchema = z.object({
  product_id: z.string().uuid('Invalid product ID').nullable(),
  product_name_snapshot: z
    .string()
    .trim()
    .min(1, 'Product name is required')
    .max(120, 'Product name must be at most 120 characters'),
  quantity: z.coerce
    .number()
    .finite('Quantity must be a valid number')
    .gt(0, 'Quantity must be greater than 0')
    .max(9999999.99, 'Quantity exceeds maximum allowed value'),
  unit_price: z.coerce
    .number()
    .finite('Unit price must be a valid number')
    .min(0, 'Unit price cannot be negative')
    .max(9999999.99, 'Unit price exceeds maximum allowed value'),
});

export const createBillSchema = z.object({
  customer_id: z.string().uuid('Invalid customer ID').nullable(),
  customer_name_snapshot: z
    .string()
    .trim()
    .min(1, 'Customer name is required')
    .max(100, 'Customer name must be at most 100 characters'),
  customer_phone_snapshot: phoneSchema,
  items: z
    .array(billItemInputSchema)
    .min(1, 'At least one item is required'),
});

// ----------------------------------------------------------------------------
// Inferred TypeScript Types
// ----------------------------------------------------------------------------

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type BusinessProfileInput = z.infer<typeof businessProfileSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type BillItemInput = z.infer<typeof billItemInputSchema>;
export type CreateBillInput = z.infer<typeof createBillSchema>;
