import { NextRequest, NextResponse } from "next/server";
import { AppError } from "@/lib/errors";
import { categoriesGetService } from "@/app/api/categories/services/get";
import { categoriesPostService } from "@/app/api/categories/services/post";
import { withAuth } from "@/lib/with-auth";

function handleError(err: unknown) {
    if (err instanceof AppError) {
        return NextResponse.json({ message: err.message }, { status: err.status });
    }

    if (
        typeof err === "object"
        && err !== null
        && "code" in err
        && err.code === "P2002"
    ) {
        return NextResponse.json(
            { message: "Category name already exists" },
            { status: 409 }
        );
    }

    console.error(err);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
}

function isCreateCategoryBody(body: unknown): body is { name: string } {
    return typeof body === "object"
        && body !== null
        && !Array.isArray(body)
        && "name" in body
        && typeof body.name === "string";
}

// GET /api/categories
async function getHandler() {
    try {
        return NextResponse.json(await categoriesGetService.list());
    } catch (err) {
        return handleError(err);
    }
}

// POST /api/categories
async function postHandler(request: NextRequest) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { message: "Invalid JSON body" },
            { status: 400 }
        );
    }

    if (!isCreateCategoryBody(body)) {
        return NextResponse.json(
            { message: "Category name is required" },
            { status: 400 }
        );
    }

    try {
        const category = await categoriesPostService.create({ name: body.name });
        return NextResponse.json(category, { status: 201 });
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
export const POST = withAuth(postHandler, { roles: ["admin"] });
