import {
  createContext,
  useContext,
  type ReactNode,
} from "react";

export type UserRole = "CUSTOMER" | "ORGANIZER" | "ADMIN";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};

// Use your existing AuthProvider in App.tsx.
// It must provide user, loading and logout through AuthContext.
export function AuthProviderPlaceholder({
  children,
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}