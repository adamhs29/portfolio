import { useState, useEffect } from "react";
import { Navigate } from "react-router";
import api from "../../services/api";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      setIsValid(false);
      return;
    }

    const checkToken = async () => {
      try {
        await api.get("/auth/me");
        setIsValid(true);
      } catch (err) {
        setIsValid(false);
      }
    };

    checkToken();
  }, [token]);

  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  if (isValid === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!isValid) {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
}