import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, readJson } from "@/lib/http";
import { CreateSupplierSchema } from "@/app/api/suppliers/types/post";
import { suppliersGetService } from "@/app/api/suppliers/services/get";
import { suppliersPostService } from "@/app/api/suppliers/services/post";
import { withAuth } from "@/lib/with-auth";

// GET /api/suppliers
async function getHandler() {
    try {
        return NextResponse.json(await suppliersGetService.list());
    } catch (err) {
        return handleError(err);
    }
}

// POST /api/suppliers
async function postHandler(request: NextRequest) {
    try {
        const input = parseBody(CreateSupplierSchema, await readJson(request));
        const supplier = await suppliersPostService.create(input);
        return NextResponse.json(supplier, { status: 201 });
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
export const POST = withAuth(postHandler, { roles: ["admin"] });
