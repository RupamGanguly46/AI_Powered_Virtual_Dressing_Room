import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./IntroPage.css";

const LOCAL_BG_IMAGE = "/kyoto-sanctuary.jpg";
const FALLBACK_BG_IMAGE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuA3wdkAIujQRxb9-kVwvUNSS3TyAD3eTaFLyHn9YUb2RCMhX6zDXqoqxS37hHogmlCybDvBEvDqzKwh2t5ow1-iIZq4ejrQn-_YyrutakXg3PSaSstFkwa8_aqnlIllm0_55aR3gajeaGDOTq4KVqlF1kV7mIUoKpuJYuyLGTBwhKUCSsHd4CGn75XVeEwVpsPF_BXiFzbmhJV6qexBj_GDjQbePfTJYmpkUPQeXw";

const IntroPage = () => {
  const canvasRef = useRef(null);
  const cursorRef = useRef(null);
  const [soundMuted, setSoundMuted] = useState(false);

  // 1. Custom Blossom Cursor Tracker
  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    const isFineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (isFineHover) {
      document.body.classList.add("intro-cursor-enabled");
    }

    let mouseX = -100;
    let mouseY = -100;
    let currentX = -100;
    let currentY = -100;
    let isVisible = false;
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
        currentX += (mouseX - currentX) * 0.35;
        currentY += (mouseY - currentY) * 0.35;
        cursor.style.transform = `translate3d(${currentX - 16}px, ${currentY - 16}px, 0)`;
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
      document.body.classList.remove("intro-cursor-enabled");
    };
  }, []);

  // 2. Ethereal Falling & Interactive Sakura Petal Physics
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

    let lastMove = 0;
    const handlePointerMove = (e) => {
      const now = performance.now();
      if (now - lastMove > 50) {
        spawnInteractivePetals(e.clientX, e.clientY, 1);
        lastMove = now;
      }
    };
    const handlePointerDown = (e) => {
      spawnInteractivePetals(e.clientX, e.clientY, 4);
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
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <div className="sakura-intro-root intro-font-sans relative min-h-screen bg-[#fff8f7] text-[#240B0E] selection:bg-[#FFDADD] selection:text-[#240B0E] antialiased overflow-x-hidden">
      {/* Interactive Sakura Particles Canvas */}
      <canvas ref={canvasRef} id="sakura-canvas" />

      {/* Custom Exquisite Sakura Blossom Cursor */}
      <div ref={cursorRef} aria-hidden="true" data-purpose="custom-cursor" id="sakura-cursor">
        <svg
          className="w-8 h-8 filter drop-shadow-[0_2px_8px_rgba(217,93,121,0.65)] drop-shadow-[0_0_12px_rgba(255,255,255,0.9)]"
          fill="none"
          viewBox="0 0 100 100"
        >
          <defs>
            <linearGradient id="petalGrad" x1="0%" x2="100%" y1="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#FFDADD" />
              <stop offset="85%" stopColor="#FAA3AF" />
              <stop offset="100%" stopColor="#E87A8B" />
            </linearGradient>
            <radialGradient cx="50%" cy="50%" id="centerGlow" r="50%">
              <stop offset="0%" stopColor="#D95D79" />
              <stop offset="70%" stopColor="#FAA3AF" />
              <stop offset="100%" stopColor="#FAA3AF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g transform="translate(50, 50)">
            <path
              d="M0 0 C-14 -16 -24 -36 -10 -46 C-4 -42 0 -38 0 -38 C0 -38 4 -42 10 -46 C24 -36 14 -16 0 0 Z"
              fill="url(#petalGrad)"
              opacity="0.95"
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
            <path
              d="M0 0 C-14 -16 -24 -36 -10 -46 C-4 -42 0 -38 0 -38 C0 -38 4 -42 10 -46 C24 -36 14 -16 0 0 Z"
              fill="url(#petalGrad)"
              opacity="0.95"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              transform="rotate(72)"
            />
            <path
              d="M0 0 C-14 -16 -24 -36 -10 -46 C-4 -42 0 -38 0 -38 C0 -38 4 -42 10 -46 C24 -36 14 -16 0 0 Z"
              fill="url(#petalGrad)"
              opacity="0.95"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              transform="rotate(144)"
            />
            <path
              d="M0 0 C-14 -16 -24 -36 -10 -46 C-4 -42 0 -38 0 -38 C0 -38 4 -42 10 -46 C24 -36 14 -16 0 0 Z"
              fill="url(#petalGrad)"
              opacity="0.95"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              transform="rotate(216)"
            />
            <path
              d="M0 0 C-14 -16 -24 -36 -10 -46 C-4 -42 0 -38 0 -38 C0 -38 4 -42 10 -46 C24 -36 14 -16 0 0 Z"
              fill="url(#petalGrad)"
              opacity="0.95"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              transform="rotate(288)"
            />
            <circle cx="0" cy="0" fill="url(#centerGlow)" r="10" />
            <circle cx="0" cy="0" fill="#D95D79" r="4.5" />
            <circle cx="0" cy="0" fill="#FFF0F2" r="2" />
          </g>
        </svg>
      </div>

      {/* Fixed Scenic Sanctuary Background Layer */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" data-purpose="background-layer">
        <img
          alt="Ultra high resolution serene Kyoto sanctuary in spring with blooming cherry blossoms"
          className="w-full h-full object-cover object-center transform scale-100 animate-breathing-bg select-none pointer-events-none"
          src={LOCAL_BG_IMAGE}
          onError={(e) => {
            if (e.currentTarget.dataset.fallback) return;
            e.currentTarget.dataset.fallback = "1";
            e.currentTarget.src = FALLBACK_BG_IMAGE;
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(255, 248, 247, 0.52) 0%, rgba(255, 240, 240, 0.16) 35%, rgba(255, 222, 226, 0.58) 68%, rgba(255, 247, 248, 0.94) 93%, rgba(255, 247, 248, 0.99) 100%)",
          }}
        />
        <div className="absolute -top-24 right-[-10%] w-96 h-96 rounded-full bg-gradient-to-br from-[#FFDADD]/40 via-[#C9CCEC]/20 to-transparent blur-3xl pointer-events-none" />
      </div>

      {/* Main Page Shell */}
      <div className="relative z-10 flex flex-col justify-between min-h-screen px-5 pb-16 sm:px-8 max-w-lg mx-auto">
        {/* Top Bar Navigation */}
        <header className="pt-4 sm:pt-6" data-purpose="top-navigation">
          <div className="flex items-center justify-between backdrop-blur-md bg-white/45 border border-white/60 shadow-[0_4px_24px_rgba(127,77,94,0.06)] rounded-full px-4 py-2.5">
            {/* Left: Brand Emblem & Moniker */}
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-[#7F4D5E]/90 border border-[#FFDADD]/50 flex items-center justify-center shadow-inner">
                <span className="intro-font-serif text-sm font-semibold text-[#FFF0F2] leading-none">
                  鏡
                </span>
              </div>
              <div className="flex flex-col">
                <span className="intro-font-serif font-bold tracking-[0.22em] text-[#240B0E] text-xs leading-none uppercase">
                  KAGAMI
                </span>
                <span className="text-[9px] tracking-widest text-[#7F4D5E]/80 font-medium uppercase mt-0.5">
                  Bespoke AI Atelier
                </span>
              </div>
            </div>

            {/* Right: Kyoto Coordinates & Ambient Sound Indicator */}
            <button
              aria-label="Toggle Kyoto Soundscape"
              id="sound-toggle-btn"
              type="button"
              onClick={() => setSoundMuted((prev) => !prev)}
              className={`flex items-center space-x-2 bg-white/70 hover:bg-white/90 active:scale-95 transition-all text-[#240B0E] text-[11px] font-medium tracking-wide py-1.5 px-3 rounded-full border border-white/70 shadow-sm ${
                soundMuted ? "opacity-70 audio-paused" : ""
              }`}
            >
              <div aria-hidden="true" className="flex items-center gap-[2px] h-3.5 px-0.5">
                <span className="audio-bar w-[2px] bg-[#7F4D5E]/80 rounded-full inline-block" />
                <span className="audio-bar w-[2px] bg-[#7F4D5E]/80 rounded-full inline-block" />
                <span className="audio-bar w-[2px] bg-[#7F4D5E]/80 rounded-full inline-block" />
                <span className="audio-bar w-[2px] bg-[#7F4D5E]/80 rounded-full inline-block" />
              </div>
              <span className="intro-font-serif text-[10px] tracking-wider text-[#582F3E]/90">
                Kyoto · 35.01°N
              </span>
            </button>
          </div>
        </header>

        {/* Central Welcoming Presentation */}
        <main className="my-auto py-10 sm:py-14 text-center flex flex-col items-center" data-purpose="hero-content">
          {/* Season Pill Badge */}
          <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-white/75 backdrop-blur-md border border-[#FAA3AF]/40 shadow-sm mb-5 transform transition hover:scale-105">
            <span aria-label="Cherry blossom" className="text-xs" role="img">
              🌸
            </span>
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#7F4D5E]/90">
              Kyoto Sanctuary • Spring 2025
            </span>
          </div>

          {/* Main Display Typography */}
          <h1 className="intro-font-serif text-3xl sm:text-4xl text-[#240B0E] tracking-tight font-medium leading-[1.2] max-w-sm mx-auto">
            Step into the
            <br />
            <span className="italic font-normal bg-gradient-to-r from-[#240B0E] via-[#7F4D5E] to-[#240B0E] bg-clip-text text-transparent">
              Mirror of Sakura
            </span>
          </h1>

          {/* Atelier Sub-title */}
          <p className="intro-font-serif italic text-xs tracking-wider text-[#7F4D5E]/90 mt-2">
            Where Neural Couture Meets Kyoto Stillness
          </p>

          {/* Poetic Sanctuary Invitation */}
          <p className="text-[12.5px] leading-relaxed text-[#240B0E]/80 font-normal max-w-xs sm:max-w-sm mt-3.5 px-2">
            You have arrived at the threshold of bespoke AI fashion. Immerse your senses in
            centuries of Japanese textile poise, organic algorithmic drape, and pure reflective
            beauty.
          </p>
        </main>

        {/* Interactive Entrance Experience & Login / Sign Up CTAs */}
        <footer className="space-y-4 pb-4 pt-2" data-purpose="action-controls">
          <div className="flex flex-col gap-2.5 w-full">
            {/* Primary Entrance Button -> Login */}
            <Link
              to="/login"
              id="enter-btn"
              className="pulse-glow-btn group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#2B1015] via-[#482029] to-[#2B1015] p-[1px] transition-transform active:scale-[0.98] block"
            >
              <div className="relative flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#240B0E] to-[#36131A] py-3.5 px-6 transition duration-200 group-hover:bg-opacity-90">
                <svg className="w-4 h-4 text-[#FFDADD] animate-pulse" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                </svg>
                <span className="intro-font-serif text-sm tracking-[0.2em] font-medium text-white">
                  LOGIN TO KAGAMI <span className="font-normal text-[#FFDADD]">鏡</span>
                </span>
                <span className="text-[#FFDADD] text-xs ml-0.5 transition-transform group-hover:translate-x-1 duration-200">
                  →
                </span>
              </div>
            </Link>

            {/* Secondary Atelier Button -> Sign Up */}
            <Link
              to="/register"
              id="signup-btn"
              className="w-full flex items-center justify-center gap-1.5 py-3 px-5 rounded-2xl backdrop-blur-md bg-white/60 hover:bg-white/80 active:bg-white/90 border border-white/80 text-[#240B0E] hover:text-[#240B0E] text-xs font-medium tracking-wide shadow-sm transition-all"
            >
              <svg className="w-3.5 h-3.5 text-[#7F4D5E]/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8zm11-3v6m3-3h-6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span>Create Account — Sign Up ↗</span>
            </Link>
          </div>

          {/* Live Minimalist Sanctuary Ticker */}
          <div className="pt-1 flex items-center justify-center gap-2 text-[10px] tracking-wider text-[#7F4D5E]/80 font-medium select-none">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping mr-0.5" />
            <span>Neural Drape Active</span>
            <span className="opacity-40">•</span>
            <span>Archival Kyoto Silks</span>
            <span className="opacity-40">•</span>
            <span>Private Session</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default IntroPage;
