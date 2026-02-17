"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getMe, type AuthUser } from "@/app/auth/services/auth.service";

type AuthUserContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  errorMessage: string | null;
  reload: () => Promise<void>;
};

const AuthUserContext = createContext<AuthUserContextValue | undefined>(
  undefined,
);

export function AuthUserProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadUser = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const nextUser = await getMe();
      setUser(nextUser);
    } catch (error) {
      setUser(null);
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load user data.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  const value = useMemo<AuthUserContextValue>(
    () => ({
      user,
      isLoading,
      errorMessage,
      reload: loadUser,
    }),
    [errorMessage, isLoading, loadUser, user],
  );

  return (
    <AuthUserContext.Provider value={value}>{children}</AuthUserContext.Provider>
  );
}

export function useAuthUser(): AuthUserContextValue {
  const context = useContext(AuthUserContext);

  if (!context) {
    throw new Error("useAuthUser must be used within AuthUserProvider.");
  }

  return context;
}
