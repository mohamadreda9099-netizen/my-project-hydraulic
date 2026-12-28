import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, readJson } from "@/lib/http";
import { parseListCustomersQuery } from "@/app/api/customers/types/get";
import { CreateCustomerSchema } from "@/app/api/customers/types/post";
import { customersGetService } from "@/app/api/customers/services/get";
import { customersPostService } from "@/app/api/customers/services/post";
import { withAuth } from "@/lib/with-auth";

// GET /api/customers?has_debt=&search=&page=&limit=
async function getHandler(request: NextRequest) {
    try {
        const query = parseListCustomersQuery(request.nextUrl.searchParams);
        return NextResponse.json(await customersGetService.list(query));
    } catch (err) {
        return handleError(err);
    }
}

// POST /api/customers
async function postHandler(request: NextRequest) {
    try {
        const input = parseBody(CreateCustomerSchema, await readJson(request));
        const customer = await customersPostService.create(input);
        return NextResponse.json(customer, { status: 201 });
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
export const POST = withAuth(postHandler);
