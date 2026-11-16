import UniqueException from "@/exeption/unique-expetion";
import prisma from "@/lib/db";
import { SafeUser, User } from "@/types/user";


export class UserRepository {
    static async createUser(data:User): Promise<SafeUser> {
        const { name, email, passwordHash } = data;
        const user = await prisma.user.create({
            data: {
              name: name,
              email: email,
              passwordHash: passwordHash,
            }
          });
        
          return  {
            id: String(user.id),
            name: user.name,
            email: user.email,
          }
    } catch (err:any) {
        if (err.message.includes("Unique constraint failed")) {
            throw new UniqueException(" email is not unique ");
        } 
        throw new Error("Failed to create user", err);
    }
}