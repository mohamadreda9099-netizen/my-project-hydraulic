import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, readJson } from "@/lib/http";
import { parseListPaymentsQuery } from "@/app/api/payments/types/get";
import { CreatePaymentSchema } from "@/app/api/payments/types/post";
import { paymentsGetService } from "@/app/api/payments/services/get";
import { paymentsPostService } from "@/app/api/payments/services/post";

// GET /api/payments?customer_id=&from_date=&to_date=&page=&limit=
export async function GET(request: NextRequest) {
    try {
        const query = parseListPaymentsQuery(request.nextUrl.searchParams);
        return NextResponse.json(await paymentsGetService.list(query));
    } catch (err) {
        return handleError(err);
    }
}

// POST /api/payments
export async function POST(request: NextRequest) {
    try {
        const input = parseBody(CreatePaymentSchema, await readJson(request));
        const payment = await paymentsPostService.create(input, input.user_id);
        return NextResponse.json(payment, { status: 201 });
    } catch (err) {
        return handleError(err);
    }
}
