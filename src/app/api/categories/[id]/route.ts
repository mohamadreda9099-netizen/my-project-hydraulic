import { NextRequest, NextResponse } from "next/server";
import { AppError, BadRequestError } from "@/lib/errors";
import { categoriesDeleteService } from "@/services/categories.delete.services";
import { categoriesGetService } from "@/app/api/categories/services/get";
import { categoriesPutService } from "@/services/categories.put.services";
import { withAuth } from "@/lib/with-auth";

type CategoryRouteContext = {
    params: Promise<{ id: string }>;
};

function handleError(err: unknown) {
    if (err instanceof AppError) {
        return NextResponse.json({ message: err.message }, { status: err.status });
    }

    if (typeof err === "object" && err !== null && "code" in err) {
        if (err.code === "P2002") {
            return NextResponse.json(
                { message: "Category name already exists" },
                { status: 409 }
            );
        }

        if (err.code === "P2003") {
            return NextResponse.json(
                { message: "Category is in use by products" },
                { status: 409 }
            );
        }

        if (err.code === "P2025") {
            return NextResponse.json(
                { message: "Category not found" },
                { status: 404 }
            );
        }
    }

    console.error(err);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
}

async function getCategoryId(params: CategoryRouteContext["params"]) {
    const { id } = await params;
    if (!/^[1-9]\d*$/.test(id)) {
        throw new BadRequestError("Category id must be a positive integer");
    }

    const categoryId = Number(id);
    if (!Number.isSafeInteger(categoryId)) {
        throw new BadRequestError("Category id must be a positive integer");
    }

    return categoryId;
}

function isUpdateCategoryBody(body: unknown): body is { name: string } {
    return typeof body === "object"
        && body !== null
        && !Array.isArray(body)
        && "name" in body
        && typeof body.name === "string";
}

// GET /api/categories/{id}
async function getHandler(
    _request: NextRequest,
    context: CategoryRouteContext,
) {
    try {
        const id = await getCategoryId(context.params);
        const category = await categoriesGetService.getById({ id });
        return NextResponse.json(category);
    } catch (err) {
        return handleError(err);
    }
}

// PUT /api/categories/{id}
async function putHandler(
    request: NextRequest,
    context: CategoryRouteContext,
) {
    try {
        const id = await getCategoryId(context.params);

        let body: unknown;
        try {
            body = await request.json();
        } catch {
            throw new BadRequestError("Invalid JSON body");
        }

        if (!isUpdateCategoryBody(body)) {
            throw new BadRequestError("Category name is required");
        }

        const category = await categoriesPutService.update(
            { id },
            { name: body.name },
        );
        return NextResponse.json(category);
    } catch (err) {
        return handleError(err);
    }
}

// DELETE /api/categories/{id}
async function deleteHandler(
    _request: NextRequest,
    context: CategoryRouteContext,
) {
    try {
        const id = await getCategoryId(context.params);
        await categoriesDeleteService.delete(id);
        return new NextResponse(null, { status: 204 });
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
export const PUT = withAuth(putHandler, { roles: ["admin"] });
export const DELETE = withAuth(deleteHandler, { roles: ["admin"] });
