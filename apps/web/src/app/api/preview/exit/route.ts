import { draftMode } from "next/headers";
import { NextResponse } from "next/server";
export async function POST(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const publicOrigin = host ? `${protocol}://${host}` : url.origin;
  if (origin && origin !== publicOrigin) return new Response("Invalid origin", { status: 403 });
  (await draftMode()).disable();
  return new NextResponse(null, {
    status: 303,
    headers: { Location: "/", "Cache-Control": "no-store" },
  });
}
