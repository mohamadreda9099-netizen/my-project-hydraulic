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

// GET /api/customers/{id}
export async function GET(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        return NextResponse.json(await customersGetService.getById({ id }));
    } catch (err) {
        return handleError(err);
    }
}

// PUT /api/customers/{id}
export async function PUT(request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        const input = parseBody(UpdateCustomerSchema, await readJson(request));
        return NextResponse.json(await customersPutService.update({ id }, input));
    } catch (err) {
        return handleError(err);
    }
}

// DELETE /api/customers/{id}
export async function DELETE(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        await customersDeleteService.delete({ id });
        return new NextResponse(null, { status: 204 });
    } catch (err) {
        return handleError(err);
    }
}
