import { NextRequest, NextResponse } from "next/server";
import { parseBody, readJson } from "@/lib/http";
import { withLogging } from "@/lib/with-auth";
import { LoginSchema } from "@/app/api/auth/types/login";
import { authLoginService } from "@/app/api/auth/services/login";

// POST /api/auth/login  { email, password } -> { token, expires_in, user }
async function postHandler(request: NextRequest) {
    const input = parseBody(LoginSchema, await readJson(request));
    return NextResponse.json(await authLoginService.login(input));
}

export const POST = withLogging(postHandler);
