import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

const AuthContext = createContext(null);

const DEMO_ACCOUNTS = {
  candidate: {
    email: "candidate@hireflow.com",
    password: "Demo@1234",
    label: "Demo Candidate",
  },
  recruiter: {
    email: "recruiter@amazon.com",
    password: "Demo@1234",
    label: "Demo Recruiter (Amazon)",
  },
  admin: {
    email: "admin@hireflow.com",
    password: "Demo@1234",
    label: "Demo Admin",
  },
};

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const { data } = await api.get("/auth/me");
        if (active && data?.success) {
          setUser(data.data.user);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await api.post("/auth/login", { email, password });
      const loggedInUser = data.data.user;
      setUser(loggedInUser);
      toast.success(`Welcome back, ${loggedInUser.name}!`);
      return loggedInUser;
    } catch (error) {
      toast.error(getErrorMessage(error, "Invalid email or password"));
      return null;
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const { data } = await api.post("/auth/register", { name, email, password, role });
      const newUser = data.data.user;
      setUser(newUser);
      toast.success("Account created successfully!");
      return newUser;
    } catch (error) {
      toast.error(getErrorMessage(error, "Registration failed"));
      return null;
    }
  };

  const demoLogin = async (roleKey) => {
    const account = DEMO_ACCOUNTS[roleKey];
    if (!account) {
      toast.error("Unknown demo role");
      return null;
    }
    return login(account.email, account.password);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      toast.success("Logged out successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to log out"));
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, demoLogin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
