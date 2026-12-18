import { UserError, ValidationError } from "@repo/core";
import { NextResponse } from "next/server";

export function toErrorResponse(error: unknown): NextResponse {
  if (error instanceof ValidationError) {
    return NextResponse.json({ error: error.message, details: error.payload }, { status: 400 });
  }
  if (error instanceof UserError) {
    return NextResponse.json({ error: error.message }, { status: error.status || 400 });
  }
  console.error(error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
