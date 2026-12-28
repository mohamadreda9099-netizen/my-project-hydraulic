import { NextRequest, NextResponse } from "next/server";
import { handleError } from "@/lib/http";
import { parseListStockQuery } from "@/app/api/stock/types/get";
import { stockGetService } from "@/app/api/stock/services/get";
import { withAuth } from "@/lib/with-auth";

// GET /api/stock?product_id=&location_id=
async function getHandler(request: NextRequest) {
    try {
        const query = parseListStockQuery(request.nextUrl.searchParams);
        return NextResponse.json(await stockGetService.list(query));
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
