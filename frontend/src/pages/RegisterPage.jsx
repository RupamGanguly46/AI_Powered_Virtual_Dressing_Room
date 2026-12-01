import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SakuraAuthShell, {
  AuthAlert,
  PasswordToggleButton,
} from "../components/SakuraAuthShell";

const RegisterPage = () => {
  const { register, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const flourishRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email!");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email!");
      return;
    }
    if (!password) {
      setError("Please enter your password!");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (!confirmPassword) {
      setError("Please confirm your password!");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      const result = await register(trimmedEmail, password);
      if (!result.success) {
        setError(result.message || "Registration failed");
      } else {
        const trimmedName = fullName.trim();
        if (trimmedName) {
          const [firstName, ...rest] = trimmedName.split(/\s+/);
          await updateProfile({
            first_name: firstName,
            last_name: rest.join(" "),
          });
        }
        setSuccessMsg("Welcome to Kagami! Preparing your personalized Kyoto virtual fitting atelier...");
        if (flourishRef.current) {
          flourishRef.current(window.innerWidth / 2, window.innerHeight / 2, 24);
        }
        navigate("/");
      }
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SakuraAuthShell
      badgeText="New Atelier Registration"
      headingLead="JOIN"
      headingAccent="Kagami"
      subtitle="Create your Smart Virtual Wardrobe account to enter your private Kyoto styling sanctuary."
      flourishRef={flourishRef}
    >
      <AuthAlert error={error} successMsg={successMsg} />

      <form className="space-y-4 relative z-10" id="kagami-register-form" onSubmit={handleSubmit} noValidate>
        {/* Full Name Input Field */}
        <div className="space-y-1.5 text-left">
          <label
            className="block text-xs font-semibold uppercase tracking-wider text-[#240B0E]"
            htmlFor="signup-name"
          >
            Full Name
          </label>
          <div className="kagami-input-wrapper">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7F4D5E]/70">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </span>
            <input
              autoComplete="name"
              className="kagami-input"
              id="signup-name"
              name="name"
              placeholder="Enter your full name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
        </div>

        {/* Email Input Field */}
        <div className="space-y-1.5 text-left">
          <label
            className="block text-xs font-semibold uppercase tracking-wider text-[#240B0E] flex items-center justify-between"
            htmlFor="signup-email"
          >
            <span>Email Address</span>
            <span className="text-[10px] text-[#7F4D5E]/80 font-normal">Kyoto ID</span>
          </label>
          <div className="kagami-input-wrapper">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7F4D5E]/70">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </span>
            <input
              autoComplete="email"
              className="kagami-input"
              id="signup-email"
              name="email"
              placeholder="Enter your email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        {/* Create Password Input Field */}
        <div className="space-y-1.5 text-left">
          <label
            className="block text-xs font-semibold uppercase tracking-wider text-[#240B0E]"
            htmlFor="signup-password"
          >
            Create Password
          </label>
          <div className="kagami-input-wrapper">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7F4D5E]/70">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </span>
            <input
              autoComplete="new-password"
              className="kagami-input kagami-input-password"
              id="signup-password"
              minLength={6}
              name="password"
              placeholder="Create a strong password (min 6 characters)"
              required
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <PasswordToggleButton
              visible={showPassword}
              onToggle={() => setShowPassword((prev) => !prev)}
            />
          </div>
        </div>

        {/* Confirm Password Input Field */}
        <div className="space-y-1.5 text-left">
          <label
            className="block text-xs font-semibold uppercase tracking-wider text-[#240B0E]"
            htmlFor="signup-confirm-password"
          >
            Confirm Password
          </label>
          <div className="kagami-input-wrapper">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7F4D5E]/70">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </span>
            <input
              autoComplete="new-password"
              className="kagami-input kagami-input-password"
              id="signup-confirm-password"
              minLength={6}
              name="confirm_password"
              placeholder="Confirm your password"
              required
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <PasswordToggleButton
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((prev) => !prev)}
              label="Toggle confirm password visibility"
            />
          </div>
        </div>

        {/* Submit Button with Spinner */}
        <div className="pt-2">
          <button
            className={`btn-kagami-primary w-full py-3.5 px-4 rounded-xl login-font-cinzel font-bold text-xs sm:text-sm tracking-[0.16em] uppercase flex items-center justify-center gap-2 group ${
              loading ? "opacity-90 cursor-wait" : ""
            }`}
            disabled={loading}
            id="submit-button"
            type="submit"
          >
            {loading ? (
              <span className="flex items-center gap-2" id="btn-spinner">
                <svg className="animate-spin h-4 w-4 text-[#FFDADD]" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    fill="currentColor"
                  />
                </svg>
                <span>Preparing Sanctuary...</span>
              </span>
            ) : (
              <span className="flex items-center gap-2" id="btn-text">
                <span>Create Kagami Wardrobe Account</span>
                <span className="login-font-serifjp text-[#FAA3AF]">鏡</span>
                <svg
                  className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </span>
            )}
          </button>
        </div>
      </form>

      {/* Elegant Divider with Sakura Blossom Center */}
      <div className="relative my-6 flex items-center justify-center">
        <div className="border-t border-[#FAA3AF]/40 w-full" />
        <div className="bg-white/90 px-3 py-0.5 text-[11px] login-font-sans text-[#7F4D5E]/80 flex items-center gap-1.5 shrink-0 rounded-full border border-[#FAA3AF]/30 shadow-sm">
          <span>🌸</span>
          <span>Already have an account?</span>
        </div>
        <div className="border-t border-[#FAA3AF]/40 w-full" />
      </div>

      {/* Sign In CTA Button */}
      <div className="text-center">
        <Link
          className="btn-kagami-secondary block w-full py-2.5 px-4 rounded-xl text-xs font-semibold tracking-wider transition-all text-center"
          to="/login"
        >
          Sign In to Existing Account
        </Link>
      </div>
    </SakuraAuthShell>
  );
};

export default RegisterPage;
