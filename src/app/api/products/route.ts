import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, readJson } from "@/lib/http";
import { parseListProductsQuery } from "@/app/api/products/types/get";
import { CreateProductSchema } from "@/app/api/products/types/post";
import { productsGetService } from "@/app/api/products/services/get";
import { productsPostService } from "@/app/api/products/services/post";

// GET /api/products?category_id=&search=&page=&limit=
export async function GET(request: NextRequest) {
    try {
        const query = parseListProductsQuery(request.nextUrl.searchParams);
        return NextResponse.json(await productsGetService.list(query));
    } catch (err) {
        return handleError(err);
    }
}

// POST /api/products
export async function POST(request: NextRequest) {
    try {
        const input = parseBody(CreateProductSchema, await readJson(request));
        const product = await productsPostService.create(input);
        return NextResponse.json(product, { status: 201 });
    } catch (err) {
        return handleError(err);
    }
}
