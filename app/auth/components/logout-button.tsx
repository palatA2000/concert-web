"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { AUTH_ACCESS_TOKEN_STORAGE_KEY } from "@/app/auth/constants";
import { clearAccessTokenCookie } from "@/app/auth/utils/access-token-cookie";

type LogoutButtonProps = {
  className: string;
};

export function LogoutButton({ className }: LogoutButtonProps) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem(AUTH_ACCESS_TOKEN_STORAGE_KEY);
    clearAccessTokenCookie();
    router.replace("/auth");
  };

  return (
    <button type="button" className={className} onClick={handleLogout}>
      <LogOut className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      Logout
    </button>
  );
}
