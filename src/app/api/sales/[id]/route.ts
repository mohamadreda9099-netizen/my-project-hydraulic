import { NextRequest, NextResponse } from "next/server";
import { getId, handleError, type IdContext } from "@/lib/http";
import { salesGetService } from "@/app/api/sales/services/get";
import { withAuth } from "@/lib/with-auth";

// GET /api/sales/{id}
async function getHandler(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        return NextResponse.json(await salesGetService.getById({ id }));
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
