import { NextRequest, NextResponse } from "next/server";
import {
    getId,
    handleError,
    parseBody,
    readJson,
    type IdContext,
} from "@/lib/http";
import { UpdateCustomerSchema } from "@/app/api/customers/types/put";
import { customersGetService } from "@/app/api/customers/services/get";
import { customersPutService } from "@/app/api/customers/services/put";
import { customersDeleteService } from "@/app/api/customers/services/delete";
import { withAuth } from "@/lib/with-auth";

// GET /api/customers/{id}
async function getHandler(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        return NextResponse.json(await customersGetService.getById({ id }));
    } catch (err) {
        return handleError(err);
    }
}

// PUT /api/customers/{id}
async function putHandler(request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        const input = parseBody(UpdateCustomerSchema, await readJson(request));
        return NextResponse.json(await customersPutService.update({ id }, input));
    } catch (err) {
        return handleError(err);
    }
}

// DELETE /api/customers/{id}
async function deleteHandler(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        await customersDeleteService.delete({ id });
        return new NextResponse(null, { status: 204 });
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
export const PUT = withAuth(putHandler, { roles: ["admin"] });
export const DELETE = withAuth(deleteHandler, { roles: ["admin"] });
