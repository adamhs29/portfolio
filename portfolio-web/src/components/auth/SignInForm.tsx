import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../ui/button/Button";
import api from "../../services/api";
import Turnstile, { TurnstileRef } from "./Turnstile";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lockedUntil, setLockedUntil] = useState<Date | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [permanentlyLocked, setPermanentlyLocked] = useState(false);
  const navigate = useNavigate();
  const intervalRef = useRef<number | null>(null);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMsg, setResendMsg] = useState("");
  const [showResend, setShowResend] = useState(false);
  const [resendTurnstileToken, setResendTurnstileToken] = useState("");
  const resendTurnstileRef = useRef<TurnstileRef>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const resendCooldownRef = useRef<number | null>(null); 

  const handleResend = async () => {
    if (!resendTurnstileToken) {
      setResendMsg("Please complete the security verification first.");
      return;
    }

    setResendLoading(true);
    setResendMsg("");
    try {
      const res = await api.post("/auth/resend-verification", {
        email,
        turnstile_token: resendTurnstileToken,
      });
      setResendMsg(res.data.message);
      startResendCooldown(60); // 👈 mulai cooldown 60 detik setelah sukses
    } catch (err: any) {
      if (err.response?.status === 429) {
        setResendMsg("Too many requests. Please wait before trying again.");
        startResendCooldown(60); // 👈 mulai cooldown juga kalau kena rate limit
      } else {
        setResendMsg("Something went wrong. Please try again.");
      }
      setResendTurnstileToken("");
      resendTurnstileRef.current?.reset();
    } finally {
      setResendLoading(false);
    }
  };

  const startResendCooldown = (seconds: number) => {
    setResendCooldown(seconds);

    if (resendCooldownRef.current) clearInterval(resendCooldownRef.current);

    resendCooldownRef.current = window.setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          if (resendCooldownRef.current) clearInterval(resendCooldownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // 👇 Cleanup interval saat komponen unmount
  useEffect(() => {
    return () => {
      if (resendCooldownRef.current) clearInterval(resendCooldownRef.current);
    };
  }, []);

  // 👇 Countdown timer
  useEffect(() => {
    if (!lockedUntil) return;

    intervalRef.current = window.setInterval(() => {
      const diff = Math.max(0, Math.floor((lockedUntil.getTime() - Date.now()) / 1000));
      setRemainingSeconds(diff);

      if (diff <= 0) {
        setLockedUntil(null);
        setError("");
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [lockedUntil]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/dashboard");
    } catch (err: any) {
      const data = err.response?.data;

      if (err.response?.status === 423) {
        if (data?.permanently_locked) {
          setPermanentlyLocked(true);
          setError(data.message);
        } else if (data?.locked_until) {
          setLockedUntil(new Date(data.locked_until));
          setError(data.message);
        }
      } else if (err.response?.status === 422) {
        setError("Incorrect email or password");
      } else if (err.response?.status === 403) {
        setError(data?.message || "Email not yet verified.");
        setShowResend(true); // 👈 tambah ini
      } else {
        setError("Terjadi kesalahan. Coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  const isLocked = lockedUntil !== null && remainingSeconds > 0;

  return (
    <div className="flex flex-col flex-1">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Sign In
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your email and password to sign in!
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">

                {permanentlyLocked && ( 
                  <div className="p-4 bg-red-50 rounded-lg dark:bg-red-500/10 border border-red-200 dark:border-red-500/30">
                    <div className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                          d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                      </svg>
                      <div>
                        <p className="font-semibold text-red-700 dark:text-red-300 mb-1">
                          Your Account Has Been Suspended
                        </p>
                        <p className="text-sm text-red-600 dark:text-red-400 mb-2">
                          Due to too many failed login attempts, your account has been locked for security reasons.
                        </p>
                        <p className="text-sm text-red-600 dark:text-red-400">
                          Please check your email for a reactivation link, or contact the administrator for assistance.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {error && !permanentlyLocked && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg dark:bg-red-500/10 dark:text-red-400">
                    {error}
                    {isLocked && (
                      <div className="mt-2 font-semibold text-base">
                        ⏱ {formatTime(remainingSeconds)}
                      </div>
                    )}
                  </div>
                )}

                {showResend && (
                  <div className="text-sm space-y-2">
                    {resendMsg && (
                      <p className={resendCooldown > 0 ? "text-gray-500 dark:text-gray-400" : "text-green-600 dark:text-green-400"}>
                        {resendMsg}
                      </p>
                    )}

                    {resendCooldown > 0 ? (
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        You can request another email in <span className="font-semibold">{resendCooldown}s</span>
                      </p>
                    ) : (
                      <>
                        <Turnstile ref={resendTurnstileRef} onVerify={setResendTurnstileToken} />
                        <button
                          type="button"
                          onClick={handleResend}
                          disabled={resendLoading || !resendTurnstileToken}
                          className="text-brand-500 hover:text-brand-600 dark:text-brand-400 disabled:opacity-50"
                        >
                          {resendLoading ? "Sending..." : "Resend verification email"}
                        </button>
                      </>
                    )}
                  </div>
                )}

                <div>
                  <Label>Email <span className="text-error-500">*</span></Label>
                  <Input
                    placeholder="info@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLocked || permanentlyLocked}
                  />
                </div>
                <div>
                  <Label>Password <span className="text-error-500">*</span></Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLocked || permanentlyLocked}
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
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox checked={isChecked} onChange={setIsChecked} />
                    <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-400">
                      Keep me logged in
                    </span>
                  </div>
                  <Link
                    to="/forgot-password"
                    className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div>
                  <Button
                    className="w-full"
                    size="sm"
                    disabled={loading || isLocked || permanentlyLocked}
                  >
                    {loading ? "Signing in..." : isLocked ? "Account Locked" : "Sign in"}
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-5">
              <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                Don&apos;t have an account?{" "}
                <Link to="/signup" className="text-brand-500 hover:text-brand-600 dark:text-brand-400">
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}