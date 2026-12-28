import { NextRequest, NextResponse } from "next/server";
import {
    getId,
    handleError,
    parseBody,
    readJson,
    type IdContext,
} from "@/lib/http";
import { UpdateProductSchema } from "@/app/api/products/types/put";
import { productsGetService } from "@/app/api/products/services/get";
import { productsPutService } from "@/app/api/products/services/put";
import { productsDeleteService } from "@/app/api/products/services/delete";
import { withAuth } from "@/lib/with-auth";

// GET /api/products/{id}
async function getHandler(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        return NextResponse.json(await productsGetService.getById({ id }));
    } catch (err) {
        return handleError(err);
    }
}

// PUT /api/products/{id}
async function putHandler(request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        const input = parseBody(UpdateProductSchema, await readJson(request));
        return NextResponse.json(await productsPutService.update({ id }, input));
    } catch (err) {
        return handleError(err);
    }
}

// DELETE /api/products/{id}
async function deleteHandler(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        await productsDeleteService.delete({ id });
        return new NextResponse(null, { status: 204 });
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
export const PUT = withAuth(putHandler, { roles: ["admin"] });
export const DELETE = withAuth(deleteHandler, { roles: ["admin"] });
