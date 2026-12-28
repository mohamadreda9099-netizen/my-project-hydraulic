import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, readJson } from "@/lib/http";
import { parseListProductsQuery } from "@/app/api/products/types/get";
import { CreateProductSchema } from "@/app/api/products/types/post";
import { productsGetService } from "@/app/api/products/services/get";
import { productsPostService } from "@/app/api/products/services/post";
import { withAuth } from "@/lib/with-auth";

// GET /api/products?category_id=&search=&page=&limit=
async function getHandler(request: NextRequest) {
    try {
        const query = parseListProductsQuery(request.nextUrl.searchParams);
        return NextResponse.json(await productsGetService.list(query));
    } catch (err) {
        return handleError(err);
    }
}

// POST /api/products
async function postHandler(request: NextRequest) {
    try {
        const input = parseBody(CreateProductSchema, await readJson(request));
        const product = await productsPostService.create(input);
        return NextResponse.json(product, { status: 201 });
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
export const POST = withAuth(postHandler, { roles: ["admin"] });
