import z from "zod";

export const UserValidationSchema = z.object({
    name: z.string().min(3).max(10),
    email: z.email(),
    passwordHash: z.string().min(6).max(250),

})
 export type User = z.infer<typeof UserValidationSchema>;
 export type SafeUser = Omit<User, "passwordHash"> & { id: string };