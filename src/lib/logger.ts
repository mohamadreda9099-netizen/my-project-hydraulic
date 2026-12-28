import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import config from "@/config";

type Level = "info" | "warn" | "error";

function describe(meta: unknown): string {
  if (meta === undefined) return "";
  if (meta instanceof Error) {
    return " " + JSON.stringify({ name: meta.name, message: meta.message, stack: meta.stack });
  }
  return " " + JSON.stringify(meta);
}

async function writeToFile(line: string) {
  try {
    await mkdir(config.logDir, { recursive: true });
    await appendFile(path.join(config.logDir, "app.log"), line + "\n");
  } catch {
    // logging must never break a request
  }
}

function write(level: Level, message: string, meta?: unknown) {
  const line = `${new Date().toISOString()} ${level.toUpperCase()} ${message}${describe(meta)}`;
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
  void writeToFile(line);
}

export const logger = {
  info: (message: string, meta?: unknown) => write("info", message, meta),
  warn: (message: string, meta?: unknown) => write("warn", message, meta),
  error: (message: string, meta?: unknown) => write("error", message, meta),
};
