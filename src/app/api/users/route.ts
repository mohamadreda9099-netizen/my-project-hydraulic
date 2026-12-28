import UniqueException from "@/exeption/unique-expetion";
import { UserService } from "@/app/api/users/services/user-service";
import { UserValidationSchema } from "@/app/api/users/types/user";
import { NextRequest, NextResponse } from "next/server";
import { assertRole, withAuth, withLogging } from "@/lib/with-auth";
import { authenticate } from "@/app/api/auth/services/authenticate";

// GET /api/users
async function getHandler() {
    try {
        const users = await UserService.getUsers();
        return NextResponse.json({ users }, { status: 200 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST /api/users
// Open only for the very first user (it becomes the admin).
// After that only an admin can create users.
async function postHandler(request: NextRequest) {
    if (await UserService.hasUsers()) {
        assertRole(await authenticate(request), ["admin"]);
    }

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

export const GET = withAuth(getHandler, { roles: ["admin"] });
export const POST = withLogging(postHandler);
