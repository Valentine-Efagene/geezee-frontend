"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ensureFreshSession,
  getSession,
  signIn as authSignIn,
  signOut as authSignOut,
  signUp as authSignUp,
  subscribeSession,
  type AuthSession,
} from "@/lib/auth";

type AuthContextValue = {
  /** False until the client has read persisted auth (avoids redirect-on-reload races). */
  authReady: boolean;
  session: AuthSession | null;
  signIn: (email: string, password: string) => Promise<AuthSession>;
  signUp: typeof authSignUp;
  signOut: () => void;
  ensureFreshSession: typeof ensureFreshSession;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const session = useSyncExternalStore(
    subscribeSession,
    getSession,
    () => null,
  );
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    setAuthReady(true);
  }, []);

  const signIn = useCallback(authSignIn, []);
  const signUp = useCallback(authSignUp, []);
  const signOut = useCallback(authSignOut, []);

  const value = useMemo(
    () => ({
      authReady,
      session,
      signIn,
      signUp,
      signOut,
      ensureFreshSession,
    }),
    [authReady, session, signIn, signUp, signOut],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
