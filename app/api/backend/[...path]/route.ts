import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth-types";
import { BACKEND_API_URL } from "@/lib/server-auth";

type RouteContext = { params: { path: string[] } };
type ForwardMethod = "GET" | "POST" | "PUT" | "PATCH";

async function forward(request: NextRequest, context: RouteContext, method: ForwardMethod) {
  const token = cookies().get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ detail: "Belum login." }, { status: 401 });

  const segments = context.params.path ?? [];
  if (
    segments.length === 0 ||
    segments.some((segment) => !/^[A-Za-z0-9_-]+$/.test(segment))
  ) {
    return NextResponse.json({ detail: "Path API tidak valid." }, { status: 400 });
  }

  const target = new URL(BACKEND_API_URL + "/api/v1/" + segments.join("/"));
  target.search = new URL(request.url).search;
  const headers = new Headers({
    Authorization: "Bearer " + token,
    Accept: "application/json",
  });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);

  try {
    const upstream = await fetch(target, {
      method,
      headers,
      body: method === "GET" ? undefined : await request.arrayBuffer(),
      cache: "no-store",
    });
    const responseHeaders = new Headers();
    const upstreamContentType = upstream.headers.get("content-type");
    if (upstreamContentType) responseHeaders.set("Content-Type", upstreamContentType);
    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      { detail: "Backend tidak dapat dihubungi." },
      { status: 502 },
    );
  }
}

export const GET = (request: NextRequest, context: RouteContext) =>
  forward(request, context, "GET");
export const POST = (request: NextRequest, context: RouteContext) =>
  forward(request, context, "POST");
export const PUT = (request: NextRequest, context: RouteContext) =>
  forward(request, context, "PUT");
export const PATCH = (request: NextRequest, context: RouteContext) =>
  forward(request, context, "PATCH");
