import { NextResponse } from "next/server";
import { handleError } from "@/lib/http";
import { locationsGetService } from "@/app/api/locations/services/get";
import { withAuth } from "@/lib/with-auth";

// GET /api/locations
async function getHandler() {
    try {
        return NextResponse.json(await locationsGetService.list());
    } catch (err) {
        return handleError(err);
    }
}

export const GET = withAuth(getHandler);
