import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createListingSchema, updateListingSchema } from '../lib/listings/validation';

const valid = { gradeId: 'grade_5_sutta', pricePerKg: '625.50', stockKg: '500', minimumOrderKg: '50', district: 'Supaul' };

describe('listing validation', () => {
  it('accepts a positive price, stock and minimum order within stock', () => {
    assert.equal(createListingSchema.safeParse(valid).success, true);
  });
  it('rejects zero or negative amounts and minimum order above stock', () => {
    assert.equal(createListingSchema.safeParse({ ...valid, pricePerKg: 0 }).success, false);
    assert.equal(createListingSchema.safeParse({ ...valid, stockKg: -1 }).success, false);
    assert.equal(createListingSchema.safeParse({ ...valid, minimumOrderKg: 501 }).success, false);
  });
  it('requires at least one valid update field', () => {
    assert.equal(updateListingSchema.safeParse({}).success, false);
    assert.equal(updateListingSchema.safeParse({ status: 'PAUSED' }).success, true);
  });
});
