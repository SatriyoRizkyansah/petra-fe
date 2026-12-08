import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth-types";
import { BACKEND_API_URL } from "@/lib/server-auth";

export async function POST(request: NextRequest) {
  let credentials: unknown;
  try {
    credentials = await request.json();
  } catch {
    return NextResponse.json({ detail: "Format permintaan tidak valid." }, { status: 400 });
  }

  try {
    const upstream = await fetch(BACKEND_API_URL + "/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
      cache: "no-store",
    });
    const payload = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(
        { detail: payload.detail ?? "Login gagal." },
        { status: upstream.status },
      );
    }

    const response = NextResponse.json({ user: payload.user });
    response.cookies.set(AUTH_COOKIE_NAME, payload.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: payload.expires_in,
    });
    return response;
  } catch {
    return NextResponse.json(
      { detail: "Backend tidak dapat dihubungi. Pastikan API Python sedang berjalan." },
      { status: 502 },
    );
  }
}
