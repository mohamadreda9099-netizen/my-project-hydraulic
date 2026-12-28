import { NextRequest, NextResponse } from "next/server";
import { getId, handleError, type IdContext } from "@/lib/http";
import { customersGetService } from "@/app/api/customers/services/get";
import { withAuth } from "@/lib/with-auth";

// GET /api/customers/{id}/payments  (what this customer paid)
async function getHandler(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        return NextResponse.json(await customersGetService.listPayments({ id }));
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
