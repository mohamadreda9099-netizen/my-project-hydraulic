import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, readJson } from "@/lib/http";
import { parseListSalesQuery } from "@/app/api/sales/types/get";
import { CreateSaleSchema } from "@/app/api/sales/types/post";
import { salesGetService } from "@/app/api/sales/services/get";
import { salesPostService } from "@/app/api/sales/services/post";

// GET /api/sales?customer_id=&unpaid=&from_date=&to_date=&page=&limit=
export async function GET(request: NextRequest) {
    try {
        const query = parseListSalesQuery(request.nextUrl.searchParams);
        return NextResponse.json(await salesGetService.list(query));
    } catch (err) {
        return handleError(err);
    }
}

// POST /api/sales
export async function POST(request: NextRequest) {
    try {
        const input = parseBody(CreateSaleSchema, await readJson(request));
        const sale = await salesPostService.create(input, input.user_id);
        return NextResponse.json(sale, { status: 201 });
    } catch (err) {
        return handleError(err);
    }
}
