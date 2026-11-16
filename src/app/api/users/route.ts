import UniqueException from "@/exeption/unique-expetion";
import { UserService } from "@/services/user-service";
import { UserValidationSchema } from "@/types/user";
import { NextRequest, NextResponse } from "next/server";

// POST /api/users router (controller) ==> handles req and resp validation, formatting, etc.
// service ==> business logic, data manipulation, etc.
// repository ==> data access layer, everything related to the database and prisma


export async function POST(request: NextRequest) {
    const body = await request.json();

    // validations
    const parsedData = UserValidationSchema.safeParse(body);

    if (!parsedData.success) {
        return NextResponse.json({
            error: parsedData.error.issues.map(i => ({
                path: i.path,
                message: i.message
            }))
        });
    }

    try {
        const user = await UserService.createUser(parsedData.data);
        return NextResponse.json({ user }, { status: 201 });
    } catch (err: any) {
        if (err instanceof UniqueException) {
            return NextResponse.json(
                { error: err.message },
                { status: 400 }
            );
        }
        console.error(err);
        return NextResponse.json(
            { error: " email is not unique" },
            { status: 500 }
        );
    }
}