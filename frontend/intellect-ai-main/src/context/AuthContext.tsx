import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { authService } from "@/lib/api";
import { toast } from "sonner";

export interface User {
  id: number;
  full_name: string;
  email: string;
}

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    full_name: string,
    email: string,
    password: string
  ) => Promise<boolean>;
  logout: () => void;
  updateUser: (u: Partial<User>) => void;
}

const AuthContext = createContext<AuthCtx | undefined>(undefined);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("sg_user");

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error(error);
    }

    setLoading(false);
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      const res = await authService.login({
        email,
        password,
      });

      if (!res.data.success) {
        toast.error(
          res.data.message || "Login failed"
        );
        return false;
      }

      const user: User = res.data.user;

      localStorage.setItem(
        "sg_user",
        JSON.stringify(user)
      );

      setUser(user);

      toast.success("Login successful");

      return true;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Login failed"
      );
      return false;
    }
  };

  const register = async (
    full_name: string,
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      const res = await authService.register({
        full_name,
        email,
        password,
      });

      toast.success(
        res.data.message ||
          "Registration successful"
      );

      return await login(email, password);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Registration failed"
      );

      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("sg_user");

    setUser(null);

    toast.success("Logged out");
  };

  const updateUser = (
    updatedUser: Partial<User>
  ) => {
    setUser((prev) => {
      if (!prev) return prev;

      const nextUser = {
        ...prev,
        ...updatedUser,
      };

      localStorage.setItem(
        "sg_user",
        JSON.stringify(nextUser)
      );

      return nextUser;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}