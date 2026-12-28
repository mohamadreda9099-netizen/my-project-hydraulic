import { NextRequest, NextResponse } from "next/server";
import { withAuth, type AuthContext } from "@/lib/with-auth";
import { authLogoutService } from "@/app/api/auth/services/logout";

// POST /api/auth/logout  (header: Authorization: Bearer <token>)
async function postHandler(_request: NextRequest, _context: unknown, auth: AuthContext) {
    return NextResponse.json(await authLogoutService.logout(auth));
}

export const POST = withAuth(postHandler);
