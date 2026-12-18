import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import db from "@repo/db";
import { indexedTable, normalizeUrl } from "@repo/db/schema/rag";
import { validateApiRequest } from "../../utils";
import { jobs } from "@/app/(rag)/dashboard/indexing/jobs";
import { and, eq, isNull } from "@repo/db/drizzle";
import { UserError } from "@repo/core";
import { toErrorResponse } from "@/lib/api-error";

export const indexSchema = z.object({
  url: z.string().url().optional(),
});

async function runProcessing(parsedInput: z.infer<typeof indexSchema>, organizationId: number) {
  const { url } = parsedInput;
  let normalizedUrl;
  let ids: number[] = [];

  // Mark for processing a single url or origin:
  if (url) {
    normalizedUrl = normalizeUrl(url);
    const indexed = await db
      .select({ id: indexedTable.id })
      .from(indexedTable)
      .where(and(eq(indexedTable.organizationId, organizationId), eq(indexedTable.normalizedUrl, normalizedUrl)));
    const id = indexed[0]?.id;
    if (!id) {
      const error = new UserError("Index not found");
      error.status = 404;
      throw error;
    }
    ids = [id];
  } else {
    // Mark for processing all with origin and single index:
    const indexed = await db
      .select({ id: indexedTable.id })
      .from(indexedTable)
      .where(and(eq(indexedTable.organizationId, organizationId), isNull(indexedTable.foundFromIndexId)));
    ids = indexed.map((i) => i.id);
  }
  await jobs.triggerProcessing(ids, organizationId);
  return { success: true, processingIds: ids };
}

export async function POST(req: NextRequest) {
  try {
    const validated = await validateApiRequest(req, indexSchema);

    const result = await runProcessing(validated.data, validated.organizationId);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
