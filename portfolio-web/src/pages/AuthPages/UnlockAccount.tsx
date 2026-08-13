import { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import api from "../../services/api";

export default function UnlockAccount() {
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const passwordChecks = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };
  const isPasswordValid = Object.values(passwordChecks).every(Boolean);
  const passwordsMatch = password.length > 0 && password === passwordConfirmation;

  const RequirementItem = ({ met, label }: { met: boolean; label: string }) => (
    <div className="flex items-center gap-1.5">
      <span className={met ? "text-success-500" : "text-error-500"}>{met ? "✓" : "✗"}</span>
      <span className={met ? "text-success-600 dark:text-success-400" : "text-gray-500 dark:text-gray-400"}>
        {label}
      </span>
    </div>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Token tidak ditemukan.");
      return;
    }

    if (!isPasswordValid) {
      setError("Password does not meet the security requirements.");
      return;
    }

    if (!passwordsMatch) {
      setError("Password tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/unlock-account", {
        token,
        password,
        password_confirmation: passwordConfirmation,
      });

      setSuccess(res.data.message);
      setTimeout(() => navigate("/signin"), 2500);
    } catch (err: any) {
      setError(err.response?.data?.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto px-4">
        <div className="mb-5 sm:mb-8">
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
            Reactivate Your Account
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Set a new password to reactivate your account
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
              <Label>New Password <span className="text-error-500">*</span></Label>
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
              <Input
                type="password"
                placeholder="Confirm new password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
              />
              {passwordConfirmation.length > 0 && (
                <div className="mt-1.5">
                  <RequirementItem met={passwordsMatch} label="Passwords match" />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 text-sm font-medium text-white rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-60"
            >
              {loading ? "Reactivating..." : "Reactivate Account"}
            </button>
          </div>
        </form>

        <div className="mt-5 text-center">
          <Link to="/signin" className="text-sm text-brand-500 hover:text-brand-600">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}