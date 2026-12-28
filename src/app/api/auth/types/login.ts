import { z } from "zod";

// POST /auth/login body
export const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export interface LoginResponse {
  token: string;
  expires_in: number; // seconds
  user: {
    id: number;
    name: string;
    email: string;
    role: "admin" | "staff";
    created_at: string;
  };
}
