import { cookies } from "next/headers";

import { PROFILE_COOKIE_NAME, buildProfileId, normalizeEmail } from "@/lib/user-profile";

export async function POST(request: Request) {
  const body = await request.json();
  const name = String(body?.name || "").trim();
  const email = normalizeEmail(String(body?.email || ""));

  if (!name || !email) {
    return new Response("Name and email are required", { status: 400 });
  }

  const profile = {
    id: buildProfileId(email),
    name,
    email,
  };

  cookies().set(PROFILE_COOKIE_NAME, JSON.stringify(profile), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  return Response.json({ ok: true });
}

