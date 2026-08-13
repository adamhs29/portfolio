import { useState } from "react";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import api from "../../services/api";

export default function ChangePasswordCard() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });

  const passwordChecks = {
    minLength: form.password.length >= 8,
    hasUppercase: /[A-Z]/.test(form.password),
    hasLowercase: /[a-z]/.test(form.password),
    hasNumber: /[0-9]/.test(form.password),
    hasSymbol: /[^A-Za-z0-9]/.test(form.password),
  };

  const isPasswordValid = Object.values(passwordChecks).every(Boolean);
  const passwordsMatch = form.password.length > 0 && form.password === form.password_confirmation;

  const RequirementItem = ({ met, label }: { met: boolean; label: string }) => (
    <div className="flex items-center gap-1.5">
      {met ? (
        <svg className="w-4 h-4 text-success-500 flex-shrink-0" fill="none" viewBox="0 0 24 24">
          <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-4 h-4 text-error-500 flex-shrink-0" fill="none" viewBox="0 0 24 24">
          <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      <span className={met ? "text-success-600 dark:text-success-400" : "text-gray-500 dark:text-gray-400"}>
        {label}
      </span>
    </div>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFieldErrors({});

    if (!isPasswordValid) {
      setError("New password does not meet the security requirements.");
      return;
    }

    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/change-password", form);
      setSuccess(res.data.message);
      setForm({ current_password: "", password: "", password_confirmation: "" });
    } catch (err: any) {
      if (err.response?.status === 422) {
        const errors = err.response.data.errors ?? {};
        const mapped: Record<string, string> = {};
        Object.keys(errors).forEach((key) => {
          mapped[key] = errors[key][0];
        });
        setFieldErrors(mapped);
        setError(err.response.data.message || "Validation failed.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-6">
        Change Password
      </h4>

      {success && (
        <div className="mb-4 p-3 text-sm text-green-600 bg-green-50 rounded-lg dark:bg-green-500/10 dark:text-green-400">
          {success}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 rounded-lg dark:bg-red-500/10 dark:text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="space-y-5">

          {/* Current Password */}
          <div>
            <Label>Current Password <span className="text-error-500">*</span></Label>
            <div className="relative">
              <Input
                type={showCurrent ? "text" : "password"}
                placeholder="Enter your current password"
                value={form.current_password}
                onChange={(e) => setForm({ ...form, current_password: e.target.value })}
              />
              <span
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
              >
                {showCurrent ? (
                  <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                ) : (
                  <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                )}
              </span>
            </div>
            {fieldErrors.current_password && (
              <p className="mt-1 text-xs text-red-500">{fieldErrors.current_password}</p>
            )}
          </div>

          {/* New Password */}
          <div>
            <Label>New Password <span className="text-error-500">*</span></Label>
            <div className="relative">
              <Input
                type={showNew ? "text" : "password"}
                placeholder="Enter new password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <span
                onClick={() => setShowNew(!showNew)}
                className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
              >
                {showNew ? (
                  <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                ) : (
                  <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                )}
              </span>
            </div>

            {form.password.length > 0 && (
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs p-3 bg-gray-50 dark:bg-white/5 rounded-lg border border-gray-200 dark:border-gray-700">
                <RequirementItem met={passwordChecks.minLength} label="Min. 8 characters" />
                <RequirementItem met={passwordChecks.hasUppercase} label="1 uppercase letter" />
                <RequirementItem met={passwordChecks.hasLowercase} label="1 lowercase letter" />
                <RequirementItem met={passwordChecks.hasNumber} label="1 number" />
                <RequirementItem met={passwordChecks.hasSymbol} label="1 symbol (!@#$...)" />
              </div>
            )}

            {fieldErrors.password && (
              <p className="mt-1 text-xs text-red-500">{fieldErrors.password}</p>
            )}
          </div>

          {/* Confirm New Password */}
          <div>
            <Label>Confirm New Password <span className="text-error-500">*</span></Label>
            <div className="relative">
              <Input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm new password"
                value={form.password_confirmation}
                onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
              />
              <span
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
              >
                {showConfirm ? (
                  <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                ) : (
                  <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                )}
              </span>
            </div>

            {form.password_confirmation.length > 0 && (
              <div className="mt-1.5">
                <RequirementItem met={passwordsMatch} label="Passwords match" />
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <Button size="sm" disabled={loading}>
              {loading ? "Saving..." : "Change Password"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}