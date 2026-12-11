"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  setAuthUser: (user: AuthUser | null) => void;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const STORAGE_KEY = "mahsr_auth_user";

const AuthContext = createContext<AuthContextValue | null>(null);

function toAuthUser(user: { id: string; name: string; email: string; role?: string | null }): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role ?? "passenger",
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on initial mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setUser(JSON.parse(raw) as AuthUser);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Sync with Better Auth session whenever it changes
  useEffect(() => {
    if (isPending) return;
    if (session?.user) {
      const nextUser = toAuthUser(session.user as { id: string; name: string; email: string; role?: string | null });
      setUser(nextUser);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      } catch {
        // ignore
      }
    } else if (hydrated) {
      // No server session: clear any stale local cache so protected pages don't think we're logged in
      setUser(null);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  }, [session, isPending, hydrated]);

  const setAuthUser = useCallback((nextUser: AuthUser | null) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshSession = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      setAuthUser(null);
      router.push("/login");
    }
  }, [router, setAuthUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: !hydrated || isPending,
        setAuthUser,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}