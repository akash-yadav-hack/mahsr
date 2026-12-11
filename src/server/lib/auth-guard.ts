import { NextResponse } from "next/server";
import { auth } from "./auth";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export async function getAuthUser(request: Request): Promise<AuthUser | null> {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return null;
    const user = session.user as { id: string; email: string; name: string; role?: string | null };
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role ?? "passenger",
    };
  } catch {
    return null;
  }
}

export async function requireAuthUser(request: Request): Promise<AuthUser | NextResponse> {
  const user = await getAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return user;
}

export function isAuthError(value: AuthUser | NextResponse): value is NextResponse {
  return value instanceof NextResponse;
}