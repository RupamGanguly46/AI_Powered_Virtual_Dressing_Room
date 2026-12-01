import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./LoginPage.css";

const SANCTUARY_BG_IMAGE = "/kyoto-sanctuary.jpg";

const BENEFITS = [
  {
    icon: "👗",
    title: "Virtual Try-On",
    subtitle: "Neural silk & drape physics",
  },
  {
    icon: "👕",
    title: "Digital Closet",
    subtitle: "Effortless capsule sorting",
  },
  {
    icon: "❤️",
    title: "Saved Favorites",
    subtitle: "Bespoke seasonal pairings",
  },
  {
    icon: "📈",
    title: "Style Analytics",
    subtitle: "Color & aesthetic progression",
  },
];

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const cursorRef = useRef(null);
  const flowerGroupRef = useRef(null);
  const canvasRef = useRef(null);
  const flourishRef = useRef(null);

  // 1. Custom Sakura Blossom Cursor Controller
  useEffect(() => {
    const cursor = cursorRef.current;
    const flowerGroup = flowerGroupRef.current;
    if (!cursor) return;

    const isFineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (isFineHover) {
      document.body.classList.add("login-cursor-enabled");
    }

    let mouseX = -100;
    let mouseY = -100;
    let currentX = -100;
    let currentY = -100;
    let isVisible = false;
    let currentAngle = 0;
    let animId = 0;

    const updatePosition = (x, y) => {
      mouseX = x;
      mouseY = y;
      if (!isVisible) {
        isVisible = true;
        cursor.style.opacity = "1";
        currentX = x;
        currentY = y;
      }
    };

    const onPointerMove = (e) => updatePosition(e.clientX, e.clientY);
    const onMouseMove = (e) => updatePosition(e.clientX, e.clientY);
    const onPointerDown = (e) => updatePosition(e.clientX, e.clientY);
    const onMouseLeave = () => {
      cursor.style.opacity = "0";
      isVisible = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    const renderCursor = () => {
      if (isVisible) {
        const dx = mouseX - currentX;
        const dy = mouseY - currentY;
        currentX += dx * 0.35;
        currentY += dy * 0.35;

        const targetAngle = Math.max(Math.min(dx * 0.45, 25), -25);
        currentAngle += (targetAngle - currentAngle) * 0.2;

        cursor.style.transform = `translate3d(${currentX - 16}px, ${currentY - 16}px, 0)`;
        if (flowerGroup) {
          flowerGroup.setAttribute("transform", `translate(50, 50) rotate(${currentAngle})`);
        }
      }
      animId = requestAnimationFrame(renderCursor);
    };
    animId = requestAnimationFrame(renderCursor);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.body.classList.remove("login-cursor-enabled");
    };
  }, []);

  // 2. Ethereal Falling & Interactive Sakura Petal Physics Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const petals = [];
    const MAX_AMBIENT_PETALS = 38;
    const flourishTimers = new Set();

    class SakuraPetal {
      constructor(isInteractive = false, spawnX = 0, spawnY = 0) {
        this.reset(isInteractive, spawnX, spawnY);
      }

      reset(isInteractive = false, spawnX = 0, spawnY = 0) {
        this.isInteractive = isInteractive;
        this.x = isInteractive ? spawnX : Math.random() * width;
        this.y = isInteractive ? spawnY : Math.random() * -100;
        this.size = isInteractive ? Math.random() * 6 + 6 : Math.random() * 8 + 8;
        this.speedY = isInteractive ? Math.random() * 2.2 + 0.8 : Math.random() * 1.2 + 0.8;
        this.speedX = isInteractive ? (Math.random() - 0.5) * 2.4 : (Math.random() - 0.3) * 1.5;
        this.angle = Math.random() * Math.PI * 2;
        this.spinSpeed = (Math.random() - 0.5) * (isInteractive ? 0.06 : 0.03);
        this.flip = Math.random() * Math.PI;
        this.flipSpeed = Math.random() * 0.05 + 0.02;
        this.opacity = isInteractive ? 0.95 : Math.random() * 0.5 + 0.45;
        this.fadeSpeed = isInteractive ? 0.016 : 0;
        this.huePink = Math.floor(Math.random() * 15 + 345);
      }

      update() {
        this.x += this.speedX + Math.sin(this.angle) * 0.6;
        this.y += this.speedY;
        this.angle += this.spinSpeed;
        this.flip += this.flipSpeed;

        if (this.isInteractive) {
          this.opacity -= this.fadeSpeed;
        }

        if (!this.isInteractive && (this.y > height + 20 || this.x > width + 40 || this.x < -40)) {
          this.reset(false);
        }
      }

      draw() {
        if (this.opacity <= 0) return;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.scale(Math.cos(this.flip), 1);
        ctx.beginPath();

        ctx.moveTo(0, -this.size);
        ctx.bezierCurveTo(
          this.size * 0.75,
          -this.size * 0.9,
          this.size * 0.9,
          this.size * 0.4,
          0,
          this.size
        );
        ctx.bezierCurveTo(
          -this.size * 0.9,
          this.size * 0.4,
          -this.size * 0.75,
          -this.size * 0.9,
          0,
          -this.size
        );

        const grad = ctx.createLinearGradient(0, -this.size, 0, this.size);
        grad.addColorStop(0, `hsla(${this.huePink}, 100%, 96%, ${this.opacity})`);
        grad.addColorStop(0.6, `hsla(${this.huePink}, 90%, 82%, ${this.opacity * 0.88})`);
        grad.addColorStop(1, `hsla(${this.huePink}, 75%, 72%, ${this.opacity * 0.7})`);

        ctx.fillStyle = grad;
        ctx.shadowColor = "rgba(250, 163, 175, 0.45)";
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.restore();
      }
    }

    for (let i = 0; i < MAX_AMBIENT_PETALS; i++) {
      const petal = new SakuraPetal();
      petal.y = Math.random() * height;
      petals.push(petal);
    }

    const spawnInteractivePetals = (x, y, count = 2) => {
      for (let i = 0; i < count; i++) {
        if (petals.length < 90) {
          petals.push(
            new SakuraPetal(
              true,
              x + (Math.random() - 0.5) * 16,
              y + (Math.random() - 0.5) * 16
            )
          );
        }
      }
    };

    flourishRef.current = (originX, originY, count = 18) => {
      for (let i = 0; i < count; i++) {
        const timerId = window.setTimeout(() => {
          const offsetX = (Math.random() - 0.5) * 90;
          const offsetY = (Math.random() - 0.5) * 90;
          spawnInteractivePetals(originX + offsetX, originY + offsetY, 2);
          flourishTimers.delete(timerId);
        }, i * 35);
        flourishTimers.add(timerId);
      }
    };

    let lastMove = 0;
    const handlePointerMove = (e) => {
      const now = performance.now();
      if (now - lastMove > 45) {
        spawnInteractivePetals(e.clientX, e.clientY, 1);
        lastMove = now;
      }
    };

    const handlePointerDown = (e) => {
      const count = Math.floor(Math.random() * 4) + 5;
      spawnInteractivePetals(e.clientX, e.clientY, count);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    let animId = 0;
    const renderLoop = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = petals.length - 1; i >= 0; i--) {
        const petal = petals[i];
        petal.update();
        petal.draw();

        if (petal.isInteractive && petal.opacity <= 0) {
          petals.splice(i, 1);
        }
      }

      animId = requestAnimationFrame(renderLoop);
    };
    animId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animId);
      flourishTimers.forEach((id) => clearTimeout(id));
      flourishRef.current = null;
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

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
      setError("Password must be at least 6 characters!");
      return;
    }

    setLoading(true);
    try {
      const result = await login(trimmedEmail, password);
      if (!result.success) {
        setError(result.message || "Invalid email or password. Please try again.");
      } else {
        setSuccessMsg("Welcome back to Kagami! Entering your personalized Kyoto virtual fitting atelier...");
        if (flourishRef.current) {
          flourishRef.current(window.innerWidth / 2, window.innerHeight / 2, 24);
        }
        navigate("/");
      }
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="kagami-login-root login-font-sans relative min-h-screen bg-[#240B0E] text-[#240B0E] antialiased overflow-x-hidden">
      {/* Fixed Scenic Sanctuary Background Layer */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" data-purpose="background-layer">
        <img
          alt="Ultra high resolution serene Kyoto sanctuary in spring with blooming cherry blossoms"
          className="w-full h-full object-cover object-center transform scale-100 animate-breathing-bg select-none pointer-events-none filter brightness-[0.94] contrast-[1.03]"
          src={SANCTUARY_BG_IMAGE}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 18%, rgba(255, 218, 221, 0.25) 0%, rgba(36, 11, 14, 0.72) 75%, rgba(24, 7, 9, 0.94) 100%), linear-gradient(to bottom, rgba(36, 11, 14, 0.42) 0%, rgba(36, 11, 14, 0.65) 50%, rgba(24, 7, 9, 0.92) 100%)",
          }}
        />
        <div className="absolute -top-24 right-[-10%] w-96 h-96 rounded-full bg-gradient-to-br from-[#FFDADD]/30 via-[#C9CCEC]/15 to-transparent blur-3xl pointer-events-none" />
      </div>

      {/* Interactive Falling & Interactive Sakura Petals Canvas */}
      <canvas ref={canvasRef} id="sakura-canvas" />

      {/* Custom Exquisite Sakura Blossom Cursor */}
      <div ref={cursorRef} aria-hidden="true" data-purpose="custom-cursor" id="sakura-cursor">
        <svg
          className="w-8 h-8 filter drop-shadow-[0_2px_8px_rgba(217,93,121,0.65)] drop-shadow-[0_0_12px_rgba(255,255,255,0.9)]"
          fill="none"
          viewBox="0 0 100 100"
        >
          <defs>
            <linearGradient id="loginPetalGrad" x1="0%" x2="100%" y1="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#FFDADD" />
              <stop offset="85%" stopColor="#FAA3AF" />
              <stop offset="100%" stopColor="#E87A8B" />
            </linearGradient>
            <radialGradient cx="50%" cy="50%" id="loginCenterGlow" r="50%">
              <stop offset="0%" stopColor="#D95D79" />
              <stop offset="70%" stopColor="#FAA3AF" />
              <stop offset="100%" stopColor="#FAA3AF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g ref={flowerGroupRef} id="cursor-flower-group" transform="translate(50, 50)">
            <path
              d="M0 0 C-14 -16 -24 -36 -10 -46 C-4 -42 0 -38 0 -38 C0 -38 4 -42 10 -46 C24 -36 14 -16 0 0 Z"
              fill="url(#loginPetalGrad)"
              opacity="0.95"
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
            <path
              d="M0 0 C-14 -16 -24 -36 -10 -46 C-4 -42 0 -38 0 -38 C0 -38 4 -42 10 -46 C24 -36 14 -16 0 0 Z"
              fill="url(#loginPetalGrad)"
              opacity="0.95"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              transform="rotate(72)"
            />
            <path
              d="M0 0 C-14 -16 -24 -36 -10 -46 C-4 -42 0 -38 0 -38 C0 -38 4 -42 10 -46 C24 -36 14 -16 0 0 Z"
              fill="url(#loginPetalGrad)"
              opacity="0.95"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              transform="rotate(144)"
            />
            <path
              d="M0 0 C-14 -16 -24 -36 -10 -46 C-4 -42 0 -38 0 -38 C0 -38 4 -42 10 -46 C24 -36 14 -16 0 0 Z"
              fill="url(#loginPetalGrad)"
              opacity="0.95"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              transform="rotate(216)"
            />
            <path
              d="M0 0 C-14 -16 -24 -36 -10 -46 C-4 -42 0 -38 0 -38 C0 -38 4 -42 10 -46 C24 -36 14 -16 0 0 Z"
              fill="url(#loginPetalGrad)"
              opacity="0.95"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              transform="rotate(288)"
            />
            <circle cx="0" cy="0" fill="url(#loginCenterGlow)" r="10" />
            <circle cx="0" cy="0" fill="#D95D79" r="4.5" />
            <circle cx="0" cy="0" fill="#FFF0F2" r="2" />
          </g>
        </svg>
      </div>

      {/* Screen Content Wrapper */}
      <main className="relative z-10 min-h-screen px-4 py-8 sm:px-6 flex flex-col justify-between max-w-md mx-auto">
        {/* Top Brand Header & Status Pill */}
        <header className="w-full flex items-center justify-between mb-6">
          <Link className="flex items-center gap-2.5 group" to="/intro">
            <div className="w-9 h-9 rounded-full bg-[#7F4D5E]/80 border border-[#FAA3AF]/60 flex items-center justify-center shadow-md backdrop-blur-md transition-transform group-hover:scale-105">
              <span className="login-font-serifjp text-[#FFDADD] text-sm font-semibold">鏡</span>
            </div>
            <div>
              <div className="login-font-cinzel text-xs font-bold tracking-[0.22em] text-[#FFF8F7] drop-shadow-sm">
                KAGAMI
              </div>
              <div className="text-[9px] login-font-sans tracking-[0.18em] uppercase text-[#FAA3AF] font-medium">
                Bespoke AI Atelier
              </div>
            </div>
          </Link>

          <div className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-[#FAA3AF]/40 text-[10px] login-font-cinzel text-[#FFDADD] tracking-wider shadow-sm flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Kyoto · 35.01°N</span>
          </div>
        </header>

        {/* Center Section: Title & Glassmorphic Login Form */}
        <div className="w-full my-auto">
          {/* Editorial Page Heading */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFDADD]/20 backdrop-blur-md border border-[#FAA3AF]/40 text-[11px] font-semibold text-[#FFDADD] tracking-wider uppercase mb-3 shadow-sm">
              <span>🌸</span>
              <span className="tracking-[0.16em]">Neural Atelier Portal</span>
            </div>
            <h1 className="text-3xl sm:text-4xl login-font-cinzel font-bold text-white tracking-wide leading-tight drop-shadow-md">
              Welcome{" "}
              <span className="italic login-font-serifjp text-[#FFDADD] border-b-2 border-[#FAA3AF] pb-0.5">
                Back
              </span>
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-[#FFDADD]/90 font-light max-w-xs mx-auto drop-shadow leading-relaxed">
              Sign in to your Smart Virtual Wardrobe account to enter your private Kyoto styling
              sanctuary.
            </p>
          </div>

          {/* Main Glass Card Container */}
          <section className="kagami-glass-card rounded-3xl p-6 sm:p-7 relative overflow-hidden">
            {/* Kanji Watermark Seal */}
            <div className="kanji-watermark">鏡</div>

            {/* Dynamic Feedback Alert */}
            {error && (
              <div
                id="auth-alert"
                role="alert"
                className="mb-4 p-3.5 rounded-xl text-xs flex items-start gap-2.5 transition-all duration-300 bg-rose-50 text-rose-950 border border-rose-300 relative z-10"
              >
                <svg
                  className="w-4 h-4 mt-0.5 shrink-0 text-rose-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="leading-snug">{error}</span>
              </div>
            )}

            {successMsg && !error && (
              <div
                id="auth-alert"
                role="status"
                className="mb-4 p-3.5 rounded-xl text-xs flex items-start gap-2.5 transition-all duration-300 bg-emerald-50 text-emerald-900 border border-emerald-300 relative z-10"
              >
                <svg
                  className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="leading-snug">{successMsg}</span>
              </div>
            )}

            {/* Login Form */}
            <form className="space-y-4 relative z-10" id="kagami-login-form" onSubmit={handleSubmit} noValidate>
              {/* Email Input Field */}
              <div className="space-y-1.5 text-left">
                <label
                  className="block text-xs font-semibold uppercase tracking-wider text-[#240B0E] flex items-center justify-between"
                  htmlFor="login-email"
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
                    id="login-email"
                    name="email"
                    placeholder="Enter your email"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Password Input Field */}
              <div className="space-y-1.5 text-left">
                <div className="flex items-center justify-between">
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider text-[#240B0E]"
                    htmlFor="login-password"
                  >
                    Password
                  </label>
                  <Link
                    to="/register"
                    className="text-[11px] font-medium text-[#D95D79] hover:text-[#240B0E] transition-colors underline-offset-2 hover:underline"
                  >
                    New here?
                  </Link>
                </div>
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
                    autoComplete="current-password"
                    className="kagami-input kagami-input-password"
                    id="login-password"
                    minLength={6}
                    name="password"
                    placeholder="Enter your password"
                    required
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    aria-label="Toggle password visibility"
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#7F4D5E]/70 hover:text-[#240B0E] transition-colors focus:outline-none bg-transparent border-0"
                    id="toggle-pwd-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    type="button"
                  >
                    {showPassword ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.8"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.8"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.8"
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    )}
                  </button>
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
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          fill="currentColor"
                        />
                      </svg>
                      <span>Entering Sanctuary...</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-2" id="btn-text">
                      <span>Sign In to Atelier</span>
                      <span className="login-font-serifjp text-[#FAA3AF]">鏡</span>
                      <svg
                        className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.2"
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                      </svg>
                    </span>
                  )}
                </button>
              </div>
            </form>

            {/* Divider with Sakura Blossom Center */}
            <div className="relative my-6 flex items-center justify-center">
              <div className="border-t border-[#FAA3AF]/40 w-full" />
              <div className="bg-white/90 px-3 py-0.5 text-[11px] login-font-sans text-[#7F4D5E]/80 flex items-center gap-1.5 shrink-0 rounded-full border border-[#FAA3AF]/30 shadow-sm">
                <span>🌸</span>
                <span>Don&apos;t have an account?</span>
              </div>
              <div className="border-t border-[#FAA3AF]/40 w-full" />
            </div>

            {/* Create Account CTA Button */}
            <div className="text-center">
              <Link
                className="btn-kagami-secondary block w-full py-2.5 px-4 rounded-xl text-xs font-semibold tracking-wider transition-all text-center"
                to="/register"
              >
                Create New Atelier Account
              </Link>
            </div>
          </section>

          {/* Why Use Smart Virtual Wardrobe Benefits Grid */}
          <section className="mt-8">
            <div className="text-center mb-4">
              <h2 className="text-xs login-font-cinzel font-bold tracking-[0.2em] uppercase text-[#FFDADD] drop-shadow">
                Why Use Smart Virtual Wardrobe?
              </h2>
              <div className="w-12 h-0.5 bg-[#FAA3AF] mx-auto mt-1.5 rounded-full opacity-80" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {BENEFITS.map((benefit) => (
                <div
                  key={benefit.title}
                  className="benefit-card rounded-2xl p-3 flex flex-col items-center text-center"
                >
                  <div className="w-8 h-8 rounded-full bg-[#FFDADD]/60 flex items-center justify-center text-base mb-1.5 shadow-sm">
                    {benefit.icon}
                  </div>
                  <span className="text-[11px] font-semibold text-[#240B0E] tracking-tight">
                    {benefit.title}
                  </span>
                  <span className="text-[9px] text-[#7F4D5E]/80 mt-0.5 leading-tight">
                    {benefit.subtitle}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Atelier Footer Disclaimer */}
        <footer className="mt-8 pt-4 border-t border-[#FAA3AF]/25 text-center text-[10px] text-[#FFDADD]/75 tracking-wider font-light">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span>鏡 KAGAMI KYOTO</span>
            <span>•</span>
            <span>AI FASHION ATELIER</span>
            <span>•</span>
            <span>SPRING 2025</span>
          </div>
          <p className="text-[9px] text-[#FAA3AF]/70">
            Protected by Neural Privacy Protocol • No biometric data stored
          </p>
        </footer>
      </main>
    </div>
  );
};

export default LoginPage;
