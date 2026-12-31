import { z } from 'zod';

export const registrationSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  mobile: z.string().trim().regex(/^\+?[1-9]\d{9,14}$/),
  email: z.string().trim().email().max(254).optional().or(z.literal('')),
  password: z.string().min(12).max(128),
  role: z.enum(['FARMER', 'FPO', 'SUPPLIER', 'BUSINESS_BUYER']),
  businessName: z.string().trim().min(2).max(160),
  district: z.string().trim().min(2).max(100),
  city: z.string().trim().max(100).optional(),
  village: z.string().trim().max(100).optional(),
  address: z.string().trim().max(500).optional(),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(128),
});

export const reviewSchema = z.object({
  decision: z.enum(['approve', 'reject']),
  reason: z.string().trim().max(500).optional(),
});
