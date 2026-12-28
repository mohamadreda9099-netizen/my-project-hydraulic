import { NextRequest, NextResponse } from "next/server";
import {
    getId,
    handleError,
    parseBody,
    readJson,
    type IdContext,
} from "@/lib/http";
import { UpdateLocationSchema } from "@/app/api/locations/types/put";
import { locationsPutService } from "@/app/api/locations/services/put";
import { withAuth } from "@/lib/with-auth";

// PUT /api/locations/{id}
async function putHandler(request: NextRequest, context: IdContext) {
    try {
        const id = await getId(context);
        const input = parseBody(UpdateLocationSchema, await readJson(request));
        return NextResponse.json(await locationsPutService.update({ id }, input));
    } catch (err) {
        return handleError(err);
    }
}

export const PUT = withAuth(putHandler, { roles: ["admin"] });
