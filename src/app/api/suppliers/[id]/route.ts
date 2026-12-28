import { NextRequest, NextResponse } from "next/server";
import {
    getId,
    handleError,
    parseBody,
    readJson,
    type IdContext,
} from "@/lib/http";
import { UpdateSupplierSchema } from "@/app/api/suppliers/types/put";
import { suppliersGetService } from "@/app/api/suppliers/services/get";
import { suppliersPutService } from "@/app/api/suppliers/services/put";
import { suppliersDeleteService } from "@/app/api/suppliers/services/delete";
import { withAuth } from "@/lib/with-auth";

// GET /api/suppliers/{id}
async function getHandler(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        return NextResponse.json(await suppliersGetService.getById({ id }));
    } catch (err) {
        return handleError(err);
    }
}

// PUT /api/suppliers/{id}
async function putHandler(request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        const input = parseBody(UpdateSupplierSchema, await readJson(request));
        return NextResponse.json(await suppliersPutService.update({ id }, input));
    } catch (err) {
        return handleError(err);
    }
}

// DELETE /api/suppliers/{id}
async function deleteHandler(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        await suppliersDeleteService.delete({ id });
        return new NextResponse(null, { status: 204 });
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
export const PUT = withAuth(putHandler, { roles: ["admin"] });
export const DELETE = withAuth(deleteHandler, { roles: ["admin"] });
