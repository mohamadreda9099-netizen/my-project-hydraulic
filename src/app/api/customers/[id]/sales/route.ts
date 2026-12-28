import { NextRequest, NextResponse } from "next/server";
import { getId, handleError, type IdContext } from "@/lib/http";
import { customersGetService } from "@/app/api/customers/services/get";
import { withAuth } from "@/lib/with-auth";

// GET /api/customers/{id}/sales  (what this customer bought)
async function getHandler(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        return NextResponse.json(await customersGetService.listSales({ id }));
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
