import { NextResponse } from "next/server";
import { z } from "zod";
import { AppError, BadRequestError } from "@/lib/errors";
import { logger } from "@/lib/logger";

// Context of every route handler that lives in a [id] folder
export type IdContext = { params: Promise<{ id: string }> };

// ---------------------------------------------------------------- errors

export function prismaErrorCode(err: unknown): string | undefined {
  if (
    typeof err === "object"
    && err !== null
    && "code" in err
    && typeof err.code === "string"
  ) {
    return err.code;
  }
  return undefined;
}

// Turns anything thrown by a service into a JSON response: { message }
export function handleError(err: unknown) {
  if (err instanceof AppError) {
    return NextResponse.json({ message: err.message }, { status: err.status });
  }

  switch (prismaErrorCode(err)) {
    case "P2002":
      return NextResponse.json(
        { message: "A record with the same unique value already exists" },
        { status: 409 },
      );
    case "P2003":
      return NextResponse.json(
        { message: "A related record does not exist or is still in use" },
        { status: 409 },
      );
    case "P2025":
      return NextResponse.json({ message: "Record not found" }, { status: 404 });
  }

  logger.error("Unhandled error", err);
  return NextResponse.json({ message: "Internal server error" }, { status: 500 });
}

// ---------------------------------------------------------------- body

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new BadRequestError("Invalid JSON body");
  }
}

// Validates a body with a zod schema; throws 400 with a readable message
export function parseBody<T extends z.ZodType>(
  schema: T,
  body: unknown,
): z.infer<T> {
  const result = schema.safeParse(body);
  if (!result.success) {
    const message = result.error.issues
      .map((issue) => {
        const path = issue.path.map(String).join(".");
        return path ? `${path}: ${issue.message}` : issue.message;
      })
      .join("; ");
    throw new BadRequestError(message);
  }
  return result.data;
}

// ---------------------------------------------------------------- params

export function parsePositiveInt(value: string, name: string): number {
  if (!/^[1-9]\d*$/.test(value)) {
    throw new BadRequestError(`${name} must be a positive integer`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) {
    throw new BadRequestError(`${name} must be a positive integer`);
  }
  return parsed;
}

export async function getId({ params }: IdContext): Promise<number> {
  const { id } = await params;
  return parsePositiveInt(id, "id");
}

// ---------------------------------------------------------------- query string

export function optionalPositiveInt(
  params: URLSearchParams,
  name: string,
): number | undefined {
  const raw = params.get(name);
  if (raw === null || raw === "") return undefined;
  return parsePositiveInt(raw, name);
}

export function optionalBoolean(
  params: URLSearchParams,
  name: string,
): boolean | undefined {
  const raw = params.get(name);
  if (raw === null || raw === "") return undefined;
  if (raw === "true") return true;
  if (raw === "false") return false;
  throw new BadRequestError(`${name} must be true or false`);
}

export function optionalString(
  params: URLSearchParams,
  name: string,
): string | undefined {
  const raw = params.get(name)?.trim();
  return raw ? raw : undefined;
}

export interface Pagination {
  skip: number;
  take: number;
}

// ?page=1&limit=20  (limit max 100)
export function parsePagination(params: URLSearchParams): Pagination {
  const page = optionalPositiveInt(params, "page") ?? 1;
  const limit = optionalPositiveInt(params, "limit") ?? 20;
  if (limit > 100) throw new BadRequestError("limit must be 100 or less");
  return { skip: (page - 1) * limit, take: limit };
}

export interface DateRange {
  gte?: Date;
  lt?: Date;
}

function parseDay(raw: string, name: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    throw new BadRequestError(`${name} must be a date like 2026-12-31`);
  }
  const date = new Date(`${raw}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    throw new BadRequestError(`${name} must be a valid date`);
  }
  return date;
}

// ?from_date=2026-01-01&to_date=2026-01-31 (to_date is included)
export function optionalDateRange(params: URLSearchParams): DateRange | undefined {
  const from = params.get("from_date");
  const to = params.get("to_date");
  if (!from && !to) return undefined;

  const range: DateRange = {};
  if (from) range.gte = parseDay(from, "from_date");
  if (to) {
    const end = parseDay(to, "to_date");
    end.setUTCDate(end.getUTCDate() + 1);
    range.lt = end;
  }
  return range;
}
