import { NextResponse } from "next/server";
import { handleError } from "@/lib/http";
import { locationsGetService } from "@/app/api/locations/services/get";

// GET /api/locations
export async function GET() {
    try {
        return NextResponse.json(await locationsGetService.list());
    } catch (err) {
        return handleError(err);
    }
}
