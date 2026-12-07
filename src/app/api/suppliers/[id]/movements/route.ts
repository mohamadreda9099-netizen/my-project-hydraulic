import { NextRequest, NextResponse } from "next/server";
import { getId, handleError, type IdContext } from "@/lib/http";
import { suppliersGetService } from "@/app/api/suppliers/services/get";

// GET /api/suppliers/{id}/movements  (goods received from this supplier)
export async function GET(_request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        return NextResponse.json(await suppliersGetService.listMovements({ id }));
    } catch (err) {
        return handleError(err);
    }
}
