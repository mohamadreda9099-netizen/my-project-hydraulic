import { UserRepository } from "../repository/user-repostory";
import { SafeUser, User } from "@/app/api/users/types/user";
import { hashPassword } from "@/lib/auth";

export class UserService {
    static async hasUsers(): Promise<boolean> {
        return (await UserRepository.count()) > 0;
    }

    static async createUser(data: User): Promise<SafeUser> {
        // the very first user becomes the admin, everyone after is staff
        const role = (await UserRepository.count()) === 0 ? "ADMIN" : "STAFF";
        // the body field "passwordHash" carries the plain password, we hash it here
        const user = await UserRepository.createUser(
            { ...data, passwordHash: hashPassword(data.passwordHash) },
            role,
        );
        return user;
    }

    static async getUsers(): Promise<SafeUser[]> {
        return UserRepository.getUsers();
    }
}
