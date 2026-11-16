import { UserRepository } from "../repository/user-repostory";
import { SafeUser, User } from "@/types/user";


export class UserService {
    static async createUser(data: User): Promise<SafeUser> {
        const user = await UserRepository.createUser(data);
        return user;
    }
}