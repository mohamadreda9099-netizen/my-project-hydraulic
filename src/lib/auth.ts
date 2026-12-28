import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import config from "@/config";
import type { TokenPayload } from "@/config/types";
import { UnauthorizedError } from "@/lib/errors";

// ---------------------------------------------------------------- tokens

// create token
export function createToken(userId: number): string {
  return jwt.sign({ userId }, config.auth.jwtSecret, {
    algorithm: "HS256",
    expiresIn: config.auth.tokenExpiresInSeconds,
    jwtid: randomUUID(),
  });
}

// verify token (signature + expiry). Throws 401 when it is not valid.
export function verifyToken(token: string): TokenPayload {
  let decoded: string | JwtPayload;
  try {
    decoded = jwt.verify(token, config.auth.jwtSecret, { algorithms: ["HS256"] });
  } catch (err) {
    if (err instanceof Error && err.message === "JWT_SECRET must be set in .env (16+ characters)") {
      throw err;
    }
    throw new UnauthorizedError("Invalid or expired token");
  }

  if (
    typeof decoded === "string"
    || typeof decoded.userId !== "number"
    || typeof decoded.jti !== "string"
    || typeof decoded.iat !== "number"
    || typeof decoded.exp !== "number"
  ) {
    throw new UnauthorizedError("Invalid or expired token");
  }

  return {
    userId: decoded.userId,
    jti: decoded.jti,
    iat: decoded.iat,
    exp: decoded.exp,
  };
}

// reads the token from the header:  Authorization: Bearer <token>
export function getBearerToken(request: Request): string {
  const header = request.headers.get("authorization");
  const match = header ? /^Bearer\s+(\S+)$/i.exec(header) : null;
  if (!match) throw new UnauthorizedError("Missing or invalid Authorization header");
  return match[1];
}

// ---------------------------------------------------------------- passwords

// stored as  scrypt$<salt>$<hash>
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
