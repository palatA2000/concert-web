import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { AUTH_ACCESS_TOKEN_COOKIE_KEY } from "@/app/auth/constants";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "";

type AuthMeResponse = {
  role: string;
};

function isProtectedConcertRoute(pathname: string) {
  return pathname === "/concerts" || pathname.startsWith("/concerts/");
}

function isAuthRoute(pathname: string) {
  return pathname === "/auth";
}

function getAuthMeUrl(request: NextRequest) {
  if (API_BASE_URL) {
    return `${API_BASE_URL}/auth/me`;
  }

  return new URL("/auth/me", request.url).toString();
}

async function getCurrentUser(
  request: NextRequest,
): Promise<AuthMeResponse | null> {
  const accessTokenFromCookie = request.cookies.get(
    AUTH_ACCESS_TOKEN_COOKIE_KEY,
  )?.value;
  if (!accessTokenFromCookie) {
    return null;
  }

  let accessToken = accessTokenFromCookie;
  try {
    accessToken = decodeURIComponent(accessTokenFromCookie);
  } catch {
    return null;
  }

  try {
    const response = await fetch(getAuthMeUrl(request), {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as Partial<AuthMeResponse>;
    if (typeof data.role !== "string") {
      return null;
    }

    return { role: data.role };
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const user = await getCurrentUser(request);
  const isAuthenticated = Boolean(user);

  if (!isAuthenticated && isProtectedConcertRoute(pathname)) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  if (isAuthenticated && isAuthRoute(pathname)) {
    const redirectPath = user?.role === "admin" ? "/concerts" : "/";
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/concerts/:path*", "/auth"],
};
