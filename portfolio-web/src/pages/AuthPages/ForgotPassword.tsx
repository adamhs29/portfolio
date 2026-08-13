import { useState } from "react";
import { useNavigate, Link } from "react-router";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import api from "../../services/api";
import Turnstile from "../../components/auth/Turnstile";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [turnstileToken, setTurnstileToken] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!turnstileToken) {
      setError("Please complete the security verification.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/forgot-password", { email, turnstile_token: turnstileToken });
      setSuccess("Email reset password sudah dikirim. Cek inbox kamu!");
      setEmail("");
      setTimeout(() => navigate("/signin"), 3000);
    } catch (err: any) {
      if (err.response?.status === 422) {
        setError("Email tidak terdaftar atau verifikasi keamanan gagal.");
      } else {
        setError("Terjadi kesalahan. Coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Forgot Password?
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Masukkan email kamu untuk reset password
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg dark:bg-red-500/10 dark:text-red-400">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-3 text-sm text-green-600 bg-green-50 rounded-lg dark:bg-green-500/10 dark:text-green-400">
                  {success}
                </div>
              )}

              <div>
                <Label>Email <span className="text-error-500">*</span></Label>
                <Input
                  type="email"
                  placeholder="your-email@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <Turnstile onVerify={setTurnstileToken} />

              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-3 text-sm font-medium text-white rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </div>
          </form>

          <div className="mt-5">
            <Link to="/signin" className="text-sm text-brand-500 hover:text-brand-600">
              ← Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}