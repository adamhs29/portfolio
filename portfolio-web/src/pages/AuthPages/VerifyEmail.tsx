import { useState, useEffect, useRef } from "react";
import { useSearchParams, Link } from "react-router";
import api from "../../services/api";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const hasVerified = useRef(false); // 👈 flag anti double-call

  const token = searchParams.get("token");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Token tidak ditemukan.");
      return;
    }

    if (hasVerified.current) return; // 👈 kalau sudah pernah jalan, skip
    hasVerified.current = true;

    verify();
  }, [token]);

  const verify = async () => {
    try {
      const res = await api.post("/auth/verify-email", { token });
      setStatus("success");
      setMessage(res.data.message);
    } catch (err: any) {
      setStatus("error");
      setMessage(err.response?.data?.message || "Verifikasi gagal.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="max-w-md text-center">
        {status === "loading" && <p>Verifying email... Please wait..</p>}

        {status === "success" && (
          <div className="p-4 text-sm text-green-600 bg-green-50 rounded-lg dark:bg-green-500/10 dark:text-green-400 mb-4">
            {message}
          </div>
        )}

        {status === "error" && (
          <div className="p-4 text-sm text-red-600 bg-red-50 rounded-lg dark:bg-red-500/10 dark:text-red-400 mb-4">
            {message}
          </div>
        )}

        <Link to="/signin" className="text-brand-500 hover:text-brand-600">
          ← Back to Sign In
        </Link>
      </div>
    </div>
  );
}