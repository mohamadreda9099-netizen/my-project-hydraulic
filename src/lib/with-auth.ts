import type { NextRequest } from "next/server";
import { authenticate, type Authenticated } from "@/app/api/auth/services/authenticate";
import { ForbiddenError } from "@/lib/errors";
import { handleError } from "@/lib/http";
import { logger } from "@/lib/logger";
import type { ApiRole } from "@/lib/serialize";

export type AuthContext = Authenticated;

type Handler<C> = (
  request: NextRequest,
  context: C,
  auth: AuthContext,
) => Promise<Response> | Response;

export interface AuthOptions {
  // who may call this route. Not set = any logged-in user.
  roles?: ApiRole[];
}

// authorization: 403 when the user's role is not allowed
export function assertRole(auth: AuthContext, roles?: ApiRole[]) {
  if (roles && !roles.includes(auth.role)) {
    throw new ForbiddenError("You do not have permission to do this");
  }
}

function wrap<C>(handler: Handler<C>, requireAuth: boolean, options?: AuthOptions) {
  return async (request: NextRequest, context: C): Promise<Response> => {
    const startedAt = Date.now();
    let userId: number | undefined;
    let response: Response;

    try {
      if (requireAuth) {
        const auth = await authenticate(request);
        userId = auth.userId;
        assertRole(auth, options?.roles);
        response = await handler(request, context, auth);
      } else {
        response = await handler(request, context, undefined as unknown as AuthContext);
      }
    } catch (err) {
      response = handleError(err);
    }

    logger.info(
      `${request.method} ${request.nextUrl.pathname} -> ${response.status} (${Date.now() - startedAt}ms)`
      + (userId !== undefined ? ` user=${userId}` : ""),
    );
    return response;
  };
}

// route that needs a valid login token (401 without it).
// withAuth(handler, { roles: ["admin"] }) also needs that role (403 otherwise).
export function withAuth<C = unknown>(handler: Handler<C>, options?: AuthOptions) {
  return wrap(handler, true, options);
}

// public route (login, register): only logging
export function withLogging<C = unknown>(handler: Handler<C>) {
  return wrap(handler, false);
}
