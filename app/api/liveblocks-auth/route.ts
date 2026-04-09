import { Liveblocks } from "@liveblocks/node";
import { cookies } from "next/headers";

import { PROFILE_COOKIE_NAME, UserProfile } from "@/lib/user-profile";

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY!,
});

export async function POST(request: Request) {
  const { room } = await request.json();
  const cookie = cookies().get(PROFILE_COOKIE_NAME)?.value;

  if (!cookie) {
    return new Response("Profile not set", { status: 401 });
  }

  let profile: UserProfile | null = null;
  try {
    profile = JSON.parse(cookie) as UserProfile;
  } catch {
    return new Response("Invalid profile", { status: 401 });
  }

  if (!profile?.id || !profile?.name) {
    return new Response("Invalid profile", { status: 401 });
  }

  const userInfo = {
    name: profile.name,
    picture: "",
  };

  const session = liveblocks.prepareSession(
    profile.id,
    { userInfo }
  );

  if (room) {
    session.allow(room, session.FULL_ACCESS);
  }

  const { status, body } = await session.authorize();
  return new Response(body, { status });
};
