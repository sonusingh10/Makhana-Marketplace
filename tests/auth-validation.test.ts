import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { registrationSchema, loginSchema, reviewSchema } from '../lib/auth/validation';

const validRegistration = {
  fullName: 'Test Farmer', mobile: '+919876543210', email: 'farmer@example.com', password: 'a-strong-password-123',
  role: 'FARMER', businessName: 'Green Fields', district: 'Supaul',
};

describe('registration validation', () => {
  it('requires email and accepts supported public roles', () => {
    assert.equal(registrationSchema.safeParse({ ...validRegistration, email: undefined }).success, false);
    assert.equal(registrationSchema.safeParse({ ...validRegistration, role: 'BUSINESS_BUYER' }).success, true);
  });
  it('rejects admin role, short passwords, and invalid mobile numbers', () => {
    assert.equal(registrationSchema.safeParse({ ...validRegistration, role: 'ADMIN' }).success, false);
    assert.equal(registrationSchema.safeParse({ ...validRegistration, password: 'short' }).success, false);
    assert.equal(registrationSchema.safeParse({ ...validRegistration, mobile: '123' }).success, false);
  });
  it('requires valid login credentials and review decisions', () => {
    assert.equal(loginSchema.safeParse({ identifier: 'x', password: 'y' }).success, true);
    assert.equal(reviewSchema.safeParse({ decision: 'approve' }).success, true);
    assert.equal(reviewSchema.safeParse({ decision: 'delete' }).success, false);
  });
});
