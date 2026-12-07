import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, readJson } from "@/lib/http";
import { parseListStockMovementsQuery } from "@/app/api/stock-movements/types/get";
import { CreateStockMovementSchema } from "@/app/api/stock-movements/types/post";
import { stockMovementsGetService } from "@/app/api/stock-movements/services/get";
import { stockMovementsPostService } from "@/app/api/stock-movements/services/post";

// GET /api/stock-movements?product_id=&type=&from_date=&to_date=&page=&limit=
export async function GET(request: NextRequest) {
    try {
        const query = parseListStockMovementsQuery(request.nextUrl.searchParams);
        return NextResponse.json(await stockMovementsGetService.list(query));
    } catch (err) {
        return handleError(err);
    }
}

// POST /api/stock-movements
export async function POST(request: NextRequest) {
    try {
        const input = parseBody(CreateStockMovementSchema, await readJson(request));
        const movement = await stockMovementsPostService.create(input, input.user_id);
        return NextResponse.json(movement, { status: 201 });
    } catch (err) {
        return handleError(err);
    }
}
