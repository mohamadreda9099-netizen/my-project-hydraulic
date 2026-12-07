import UniqueException from "@/exeption/unique-expetion";
import { UserService } from "@/app/api/users/services/user-service";
import { UserValidationSchema } from "@/app/api/users/types/user";
import { NextRequest, NextResponse } from "next/server";

// GET /api/users
export async function GET() {
    try {
        const users = await UserService.getUsers();
        return NextResponse.json({ users }, { status: 200 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST /api/users
export async function POST(request: NextRequest) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "Invalid JSON body" },
            { status: 400 }
        );
    }

    // validations
    const parsedData = UserValidationSchema.safeParse(body);

    if (!parsedData.success) {
        return NextResponse.json(
            {
                error: parsedData.error.issues.map(i => ({
                    path: i.path,
                    message: i.message
                }))
            },
            { status: 400 }
        );
    }

    try {
        const user = await UserService.createUser(parsedData.data);
        return NextResponse.json({ user }, { status: 201 });
    } catch (err: unknown) {
        if (err instanceof UniqueException) {
            return NextResponse.json(
                { error: err.message },
                { status: 409 }
            );
        }
        console.error(err);
        return NextResponse.json(
            { error: "Failed to create user" },
            { status: 500 }
        );
    }
}