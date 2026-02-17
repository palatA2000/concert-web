import {
  AUTH_ACCESS_TOKEN_COOKIE_KEY,
  AUTH_ACCESS_TOKEN_COOKIE_MAX_AGE_SECONDS,
} from "@/app/auth/constants";

function getSecureCookieSuffix() {
  if (typeof window === "undefined") {
    return "";
  }

  return window.location.protocol === "https:" ? "; Secure" : "";
}

export function setAccessTokenCookie(accessToken: string) {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${AUTH_ACCESS_TOKEN_COOKIE_KEY}=${encodeURIComponent(
    accessToken,
  )}; Path=/; Max-Age=${AUTH_ACCESS_TOKEN_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${getSecureCookieSuffix()}`;
}

export function clearAccessTokenCookie() {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${AUTH_ACCESS_TOKEN_COOKIE_KEY}=; Path=/; Max-Age=0; SameSite=Lax${getSecureCookieSuffix()}`;
}
