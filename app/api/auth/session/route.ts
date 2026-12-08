import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth-types";
import { BACKEND_API_URL } from "@/lib/server-auth";

export async function GET() {
  const token = cookies().get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ detail: "Belum login." }, { status: 401 });

  try {
    const upstream = await fetch(BACKEND_API_URL + "/api/v1/auth/me", {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
    });
    if (!upstream.ok) {
      const response = NextResponse.json({ detail: "Sesi berakhir." }, { status: 401 });
      response.cookies.delete(AUTH_COOKIE_NAME);
      return response;
    }
    return NextResponse.json(await upstream.json());
  } catch {
    return NextResponse.json(
      { detail: "Backend tidak dapat dihubungi." },
      { status: 502 },
    );
  }
}
