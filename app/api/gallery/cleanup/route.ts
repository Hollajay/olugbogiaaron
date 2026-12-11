import { createHash, timingSafeEqual } from "node:crypto";

import { cleanGallery } from "@/lib/server/gallery";
import { galleryErrorResponse } from "@/lib/server/gallery-auth";

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`))) {
    return new Response(null, { status: 401 });
  }

  try {
    const result = await cleanGallery();
    return Response.json(result, {
      status: result.failed ? 503 : 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return galleryErrorResponse(error);
  }
}
