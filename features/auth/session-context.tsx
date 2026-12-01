import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { getMe } from "@/services/api/auth";
import { ApiError } from "@/services/api/api-error";
import {
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from "@/services/api/auth-token";
import { setUnauthorizedHandler } from "@/services/api/client";
import { PublicUser } from "@/types/user";

type SessionStatus = "loading" | "authenticated" | "unauthenticated";

interface SessionContextValue {
  status: SessionStatus;
  user: PublicUser | null;
  signIn: (token: string, user: PublicUser) => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [user, setUser] = useState<PublicUser | null>(null);

  useEffect(() => {
    async function endSession() {
      await clearAuthToken();
      setUser(null);
      setStatus("unauthenticated");
    }

    async function restoreSession() {
      const token = await getAuthToken();

      if (!token) {
        setStatus("unauthenticated");
        return;
      }

      try {
        const currentUser = await getMe();
        setUser(currentUser);
        setStatus("authenticated");
      } catch (error) {
        if (error instanceof ApiError && error.statusCode === 401) {
          await endSession();
          return;
        }

        // sem internet a sessão continua, o token ainda pode ser válido
        setStatus("authenticated");
      }
    }

    setUnauthorizedHandler(endSession);
    restoreSession();

    return () => setUnauthorizedHandler(null);
  }, []);

  async function signIn(token: string, loggedUser: PublicUser) {
    await setAuthToken(token);
    setUser(loggedUser);
    setStatus("authenticated");
  }

  async function signOut() {
    await clearAuthToken();
    setUser(null);
    setStatus("unauthenticated");
  }

  return (
    <SessionContext.Provider value={{ status, user, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const session = useContext(SessionContext);

  if (!session) {
    throw new Error("useSession deve ser usado dentro de SessionProvider");
  }

  return session;
}
