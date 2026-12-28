import { z } from "zod";

// Reusable zod fields. The limits match the database columns:
// money = DECIMAL(12,2), quantity = DECIMAL(12,3)

export const idField = z.number().int().positive();

export const requiredText = z.string().trim().min(1);

export const money = z.number().min(0).max(9_999_999_999.99);

export const positiveMoney = z.number().positive().max(9_999_999_999.99);

export const quantity = z.number().positive().max(999_999_999.999);
