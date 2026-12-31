import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { db } from "./db";

export type AuthUser = {
  id: string;
  email: string;
  name?: string;
  role?: string;
};

type AuthValue = {
  user: AuthUser | null;
  loading: boolean;
  isAdmin: boolean;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthValue>({
  user: null,
  loading: true,
  isAdmin: false,
  logout: async () => {},
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => db.auth.user());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    db.auth
      .refresh()
      .then((u: AuthUser | null) => {
        if (alive) setUser(u);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });

    const off = db.auth.onChange((u: AuthUser | null) => {
      setUser(u);
      setLoading(false);
    });
    return () => {
      alive = false;
      off();
    };
  }, []);

  const logout = useCallback(async () => {
    await db.auth.logout();
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    const u = await db.auth.refresh();
    setUser(u);
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      loading,
      isAdmin: user?.role === "admin",
      logout,
      refresh,
    }),
    [user, loading, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
