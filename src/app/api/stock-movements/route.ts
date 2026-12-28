import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, readJson } from "@/lib/http";
import { parseListStockMovementsQuery } from "@/app/api/stock-movements/types/get";
import { CreateStockMovementSchema } from "@/app/api/stock-movements/types/post";
import { stockMovementsGetService } from "@/app/api/stock-movements/services/get";
import { stockMovementsPostService } from "@/app/api/stock-movements/services/post";
import { withAuth, type AuthContext } from "@/lib/with-auth";

// GET /api/stock-movements?product_id=&type=&from_date=&to_date=&page=&limit=
async function getHandler(request: NextRequest) {
    try {
        const query = parseListStockMovementsQuery(request.nextUrl.searchParams);
        return NextResponse.json(await stockMovementsGetService.list(query));
    } catch (err) {
        return handleError(err);
    }
}

// POST /api/stock-movements
async function postHandler(request: NextRequest, _context: unknown, auth: AuthContext) {
    try {
        const input = parseBody(CreateStockMovementSchema, await readJson(request));
        const movement = await stockMovementsPostService.create(input, auth.userId);
        return NextResponse.json(movement, { status: 201 });
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
export const POST = withAuth(postHandler);
