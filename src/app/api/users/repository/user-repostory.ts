import UniqueException from "@/exeption/unique-expetion";
import prisma from "@/lib/db";
import { SafeUser, User } from "@/app/api/users/types/user";
import type { UserRole } from "@/app/generated/prisma/enums";

export class UserRepository {
    static async count(): Promise<number> {
        return prisma.user.count();
    }

    static async createUser(data: User, role: UserRole = "STAFF"): Promise<SafeUser> {
        const { name, email, passwordHash } = data;

        try {
            const user = await prisma.user.create({
                data: {
                    name,
                    email,
                    passwordHash,
                    role,
                },
            });

            return {
                id: String(user.id),
                name: user.name,
                email: user.email,
            };
        } catch (err: unknown) {
            if (
                typeof err === "object"
                && err !== null
                && (
                    ("code" in err && err.code === "P2002")
                    || ("message" in err
                        && typeof err.message === "string"
                        && err.message.includes("Unique constraint failed"))
                )
            ) {
                throw new UniqueException("Email is already in use");
            }
            throw new Error("Failed to create user", { cause: err });
        }
    }

    static async getUsers(): Promise<SafeUser[]> {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                // ma t7ot passwordHash
            },
        });

        return users.map((user) => ({
            id: String(user.id),
            name: user.name,
            email: user.email,
        }));
    }
}