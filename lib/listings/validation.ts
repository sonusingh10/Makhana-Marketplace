import { z } from 'zod';

const positiveMoney = z.coerce.number().finite().positive().max(99999999.99);
const positiveKg = z.coerce.number().finite().positive().max(999999999.999);
const optionalText = (max: number) => z.string().trim().max(max).optional().nullable();

export const createListingSchema = z.object({
  gradeId: z.string().min(1),
  productName: z.string().trim().min(2).max(120).default('Makhana'),
  description: z.string().trim().max(3000).default(''),
  qualityDescription: optionalText(1000),
  packagingType: optionalText(160),
  pricePerKg: positiveMoney,
  stockKg: positiveKg,
  minimumOrderKg: positiveKg,
  district: z.string().trim().min(2).max(100),
  city: optionalText(100),
  village: optionalText(100),
}).refine((value) => value.minimumOrderKg <= value.stockKg, {
  message: 'Minimum order cannot exceed available stock.', path: ['minimumOrderKg'],
});

export const updateListingSchema = z.object({
  gradeId: z.string().min(1).optional(),
  productName: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(3000).optional(),
  qualityDescription: optionalText(1000),
  packagingType: optionalText(160),
  pricePerKg: positiveMoney.optional(),
  stockKg: positiveKg.optional(),
  minimumOrderKg: positiveKg.optional(),
  district: z.string().trim().min(2).max(100).optional(),
  city: optionalText(100),
  village: optionalText(100),
  status: z.enum(['ACTIVE', 'PAUSED', 'ARCHIVED']).optional(),
}).refine((value) => Object.keys(value).length > 0, 'At least one field is required.');
