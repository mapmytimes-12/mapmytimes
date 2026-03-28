"use client";

import type { FC, ReactNode } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getUserProfile, logoutUser } from "@/lib/api/authApi";

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  profileImageUrl?: string;
  isVerified: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = window.localStorage.getItem("mmt_access_token");
    const savedUser = window.localStorage.getItem("mmt_user");

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        setUser(null);
      }
      getUserProfile()
        .then((profile) => {
          setUser(profile);
          window.localStorage.setItem("mmt_user", JSON.stringify(profile));
        })
        .catch(() => {
          window.localStorage.removeItem("mmt_access_token");
          window.localStorage.removeItem("mmt_refresh_token");
          window.localStorage.removeItem("mmt_user");
          window.document.cookie = "mmt_access_token=; Max-Age=0; path=/; samesite=lax";
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const hasRole = useMemo(() => (role: string) => user?.roles?.includes(role) ?? false, [user?.roles]);

  const hasAnyRole = useMemo(
    () => (roles: string[]) => roles.some((role) => user?.roles?.includes(role)) ?? false,
    [user?.roles]
  );

  const refreshUser = async () => {
    const profile = await getUserProfile();
    setUser(profile);
    window.localStorage.setItem("mmt_user", JSON.stringify(profile));
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        hasRole,
        hasAnyRole,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};
