import { useState, useEffect, useRef } from "react";
import { useSearchParams, useNavigate, Link } from "react-router";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import api from "../../services/api";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const navigate = useNavigate();
  const hasValidated = useRef(false);

  const token = searchParams.get("token");

  // 👇 Password requirement checks (sama persis dengan SignUpForm)
  const passwordChecks = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  const isPasswordValid = Object.values(passwordChecks).every(Boolean);
  const passwordsMatch = password.length > 0 && password === passwordConfirmation;

  useEffect(() => {
    if (!token) {
      setError("Token tidak ditemukan");
      setValidating(false);
      return;
    }

    if (hasValidated.current) return;
    hasValidated.current = true;

    validateToken();
  }, [token]);

  const validateToken = async () => {
    try {
      await api.post("/auth/verify-reset-token", { token });
      setValidating(false);
    } catch (err) {
      setError("Link reset password tidak valid atau sudah expired");
      setValidating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!isPasswordValid) {
      setError("Password does not meet the security requirements.");
      return;
    }

    if (!passwordsMatch) {
      setError("Password tidak cocok");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/reset-password", {
        token,
        password,
        password_confirmation: passwordConfirmation,
      });

      setSuccess("Password berhasil direset! Redirect ke login...");
      setTimeout(() => navigate("/signin"), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  // 👇 Komponen kecil buat 1 baris requirement (sama seperti SignUpForm)
  const RequirementItem = ({ met, label }: { met: boolean; label: string }) => (
    <div className="flex items-center gap-1.5">
      {met ? (
        <svg className="w-4 h-4 text-success-500 flex-shrink-0" fill="none" viewBox="0 0 24 24">
          <path
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      ) : (
        <svg className="w-4 h-4 text-error-500 flex-shrink-0" fill="none" viewBox="0 0 24 24">
          <path
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      )}
      <span className={met ? "text-success-600 dark:text-success-400" : "text-gray-500 dark:text-gray-400"}>
        {label}
      </span>
    </div>
  );

  if (validating) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-6 w-6 text-brand-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <p className="text-sm text-gray-500 dark:text-gray-400">Memvalidasi link...</p>
        </div>
      </div>
    );
  }

  if (error && validating === false && !success) {
    // Kalau error muncul SEBELUM form ditampilkan (token invalid dari awal)
    const isTokenError = !token || error.includes("expired") || error.includes("tidak valid");

    if (isTokenError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4">
          <div className="max-w-md w-full text-center">
            <div className="mb-4 flex justify-center">
              <div className="w-12 h-12 rounded-full bg-error-50 dark:bg-error-500/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-error-500" fill="none" viewBox="0 0 24 24">
                  <path
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
            </div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
              Link Tidak Valid
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{error}</p>
            <Link
              to="/signin"
              className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
            >
              ← Back to Sign In
            </Link>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="flex flex-col flex-1">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto px-4">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Reset Password
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Masukkan password baru kamu
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-5">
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
                <Label>Password Baru <span className="text-error-500">*</span></Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                  >
                    {showPassword ? (
                      <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                    ) : (
                      <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                    )}
                  </span>
                </div>

                {/* 👇 Password requirement checklist */}
                {password.length > 0 && (
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs p-3 bg-gray-50 dark:bg-white/5 rounded-lg border border-gray-200 dark:border-gray-700">
                    <RequirementItem met={passwordChecks.minLength} label="Min. 8 characters" />
                    <RequirementItem met={passwordChecks.hasUppercase} label="1 uppercase letter" />
                    <RequirementItem met={passwordChecks.hasLowercase} label="1 lowercase letter" />
                    <RequirementItem met={passwordChecks.hasNumber} label="1 number" />
                    <RequirementItem met={passwordChecks.hasSymbol} label="1 symbol (!@#$...)" />
                  </div>
                )}
              </div>

              <div>
                <Label>Confirm Password <span className="text-error-500">*</span></Label>
                <div className="relative">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                  />
                  <span
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                  >
                    {showConfirmPassword ? (
                      <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                    ) : (
                      <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                    )}
                  </span>
                </div>

                {/* 👇 Indikator cocok/tidak cocok */}
                {passwordConfirmation.length > 0 && (
                  <div className="mt-1.5">
                    <RequirementItem met={passwordsMatch} label="Passwords match" />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-3 text-sm font-medium text-white rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-60 transition"
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </div>
          </form>

          <div className="mt-5 text-center">
            <Link to="/signin" className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400">
              ← Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}