import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";

const HERO_IMAGE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuA3wdkAIujQRxb9-kVwvUNSS3TyAD3eTaFLyHn9YUb2RCMhX6zDXqoqxS37hHogmlCybDvBEvDqzKwh2t5ow1-iIZq4ejrQn-_YyrutakXg3PSaSstFkwa8_aqnlIllm0_55aR3gajeaGDOTq4KVqlF1kV7mIUoKpuJYuyLGTBwhKUCSsHd4CGn75XVeEwVpsPF_BXiFzbmhJV6qexBj_GDjQbePfTJYmpkUPQeXw";

const STYLIST_IMAGE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCxcL3cU5OzSSi1rrkDn76tSfBOEj7dYSoT3fC4VFBruhVYPtTF9ykcTbAAc1u-rYS63A7DNB7uHLXmDoK5u471lw_HwF06579mjzGkHQZZ_OVBH8gjcj6GLF5_nf-cySAaEL9t_fiz4NiDORfJ06yMlt2IknXs3EQjHo5eNcMge1WXu08i5kEI45qNT4SxMPPFYLTnqoPCs68CP-GTLtNSm84zvHnztcFkHtYFVw";

const FEATURES = [
  {
    title: "Virtual Try-On",
    description: "Try clothes virtually with AI-powered image generation",
    path: "/tryon",
    icon: "styler",
    iconBg: "from-[#faa3af]/30 to-[#ffdadd]/70",
    iconColor: "text-[#8f4955]",
  },
  {
    title: "My Wardrobe",
    description: "Manage and organize your digital clothing collection",
    path: "/wardrobe",
    icon: "checkroom",
    iconBg: "from-[#c9ccec]/40 to-[#dee0ff]/60",
    iconColor: "text-[#595d78]",
  },
  {
    title: "Favorites",
    description: "Save and access your favorite try-on outfits and wardrobe styles",
    path: "/favorites",
    icon: "favorite",
    iconBg: "from-[#faa3af]/30 to-[#ffdadd]/70",
    iconColor: "text-[#8f4955]",
  },
  {
    title: "Tryon-History",
    description: "View your past try-ons and fashion experiments",
    path: "/history",
    icon: "history",
    iconBg: "from-[#ffdadd]/60 to-[#ffe1e2]/80",
    iconColor: "text-[#7f4d5e]",
  },
  {
    title: "Avatar Generator",
    description: "Creates 3D pro-avatar for checking fit and style",
    path: "/avatar",
    icon: "accessibility_new",
    iconBg: "from-[#c9ccec]/40 to-[#ffdadd]/60",
    iconColor: "text-[#8f4955]",
  },
  {
    title: "Style Feed",
    description: "Discover new styles and curated outfit ideas",
    path: "/style-feed",
    icon: "explore",
    iconBg: "from-[#faa3af]/30 to-[#c9ccec]/30",
    iconColor: "text-[#7f4d5e]",
  },
];

const HIGHLIGHTS = [
  {
    title: "AI-Powered",
    description: "Advanced AI technology for realistic virtual try-ons",
    icon: "auto_awesome",
    iconBg: "from-[#faa3af]/30 to-[#ffdadd]/70",
    iconColor: "text-[#8f4955]",
  },
  {
    title: "Fast & Easy",
    description: "Get results in seconds with our streamlined process",
    icon: "bolt",
    iconBg: "from-[#c9ccec]/40 to-[#dee0ff]/60",
    iconColor: "text-[#595d78]",
  },
  {
    title: "Personalized",
    description: "Tailored experience based on your style preferences",
    icon: "tune",
    iconBg: "from-[#ffdadd]/60 to-[#ffe1e2]/80",
    iconColor: "text-[#7f4d5e]",
  },
];

const HomePage = ({ isDarkMode }) => {
  const rootRef = useRef(null);
  const cursorRef = useRef(null);
  const ambientCanvasRef = useRef(null);

  // 1. Custom Sakura Blossom Cursor & Interactive Flutter Trail
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const cursor = cursorRef.current;

    if (isFinePointer) {
      document.body.classList.add("sakura-cursor-enabled");
    }

    let mouseX = -100;
    let mouseY = -100;
    let currentX = -100;
    let currentY = -100;
    let lastTrailTime = 0;
    let animId = 0;
    const activeTimeouts = new Set();
    const spawnedPetals = new Set();

    const spawnBlossomPetal = (x, y) => {
      const petal = document.createElement("div");
      petal.className = "sakura-trail-petal";

      const size = Math.random() * 7 + 7;
      const dx = (Math.random() - 0.5) * 50;
      const dy = Math.random() * 40 + 20;
      const rot = (Math.random() - 0.5) * 140;
      const duration = Number((Math.random() * 0.5 + 0.9).toFixed(2));

      petal.style.width = `${size}px`;
      petal.style.height = `${size * 1.3}px`;
      petal.style.left = `${x - size / 2}px`;
      petal.style.top = `${y - size / 2}px`;
      petal.style.setProperty("--dx", `${dx}px`);
      petal.style.setProperty("--dy", `${dy}px`);
      petal.style.setProperty("--rot", `${rot}deg`);
      petal.style.setProperty("--duration", `${duration}s`);

      document.body.appendChild(petal);
      spawnedPetals.add(petal);

      const timeoutId = window.setTimeout(() => {
        if (petal.parentNode) {
          petal.parentNode.removeChild(petal);
        }
        spawnedPetals.delete(petal);
        activeTimeouts.delete(timeoutId);
      }, duration * 1000);

      activeTimeouts.add(timeoutId);
    };

    const handlePointerMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (cursor) {
        cursor.style.opacity = "1";
      }

      const now = performance.now();
      if (!prefersReducedMotion && now - lastTrailTime > 50) {
        spawnBlossomPetal(e.clientX, e.clientY);
        lastTrailTime = now;
      }
    };

    const handleMouseOver = (e) => {
      if (e.target.closest('button, a, input, [role="button"]')) {
        document.body.classList.add("cursor-active");
      } else {
        document.body.classList.remove("cursor-active");
      }
    };

    const renderCursor = () => {
      currentX += (mouseX - currentX) * 0.22;
      currentY += (mouseY - currentY) * 0.22;

      if (cursor && currentX > -50) {
        cursor.style.transform = `translate3d(${currentX - 14}px, ${currentY - 14}px, 0)`;
      }
      animId = requestAnimationFrame(renderCursor);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    animId = requestAnimationFrame(renderCursor);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseover", handleMouseOver);
      document.body.classList.remove("sakura-cursor-enabled", "cursor-active");
      activeTimeouts.forEach((id) => clearTimeout(id));
      spawnedPetals.forEach((petal) => {
        if (petal.parentNode) petal.parentNode.removeChild(petal);
      });
    };
  }, []);

  // 2. Ambient Floating Sakura Blossoms
  useEffect(() => {
    const container = ambientCanvasRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const PETAL_COUNT = 12;
    const petals = [];

    for (let i = 0; i < PETAL_COUNT; i++) {
      const petal = document.createElement("div");
      petal.className = "absolute pointer-events-none";
      const size = Math.random() * 8 + 7;
      petal.style.width = `${size}px`;
      petal.style.height = `${size * 1.3}px`;
      petal.style.borderRadius = "80% 12% 80% 18%";
      petal.style.background =
        "radial-gradient(circle at 40% 40%, rgba(255,255,255,0.9), rgba(250, 163, 175, 0.65) 60%, rgba(201, 204, 236, 0.45))";
      petal.style.filter = "blur(0.2px)";
      petal.style.boxShadow = "0 0 5px rgba(255, 178, 188, 0.35)";
      petal.style.opacity = (Math.random() * 0.35 + 0.3).toFixed(2);

      const pObj = {
        el: petal,
        x: Math.random() * (container.clientWidth || window.innerWidth),
        y: Math.random() * -250,
        speedY: Math.random() * 0.6 + 0.4,
        speedX: Math.random() * 0.4 + 0.2,
        rot: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 1.0,
        swing: Math.random() * 5,
        swingSpeed: Math.random() * 0.02 + 0.015,
      };

      container.appendChild(petal);
      petals.push(pObj);
    }

    let animId = 0;
    const render = () => {
      const h = container.clientHeight || 550;
      const w = container.clientWidth || window.innerWidth;

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.speedY;
        p.swing += p.swingSpeed;
        p.x += Math.sin(p.swing) * p.speedX;
        p.rot += p.rotSpeed;

        if (p.y > h + 24) {
          p.y = -24;
          p.x = Math.random() * w;
        }

        p.el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.rot}deg)`;
      }
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      petals.forEach((p) => {
        if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
      });
    };
  }, []);

  const surfaceBg = isDarkMode ? "bg-[#1a0d11]" : "bg-[#fff8f7]";
  const textPrimary = isDarkMode ? "text-[#ffeced]" : "text-[#240b0e]";
  const textVariant = isDarkMode ? "text-[#e8b8c4]" : "text-[#7f4d5e]";
  const accentPrimary = isDarkMode ? "text-[#ffb2bc]" : "text-[#8f4955]";
  const tileClass = isDarkMode ? "sakura-pill-tile-dark" : "sakura-pill-tile";

  return (
    <div
      ref={rootRef}
      className={`sakura-home-root font-noto-sans ${surfaceBg} ${textPrimary} antialiased min-h-screen relative flex flex-col selection:bg-[#faa3af] selection:text-[#240b0e] overflow-x-hidden`}
    >
      {/* Interactive Custom Sakura Cursor */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        id="custom-sakura-cursor"
        className="hidden md:block w-7 h-7 pointer-events-none drop-shadow-sm opacity-0"
      >
        <svg
          className="w-full h-full animate-[spin_20s_linear_infinite]"
          fill="none"
          viewBox="0 0 32 32"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M16 16C15.2 11.5 11.5 8 16 3C20.5 8 16.8 11.5 16 16Z" fill="#FFA3AF" opacity="0.95" />
          <path d="M16 16C19.8 13.8 24.2 14.8 27.5 11C25.5 16.8 21.2 16.2 16 16Z" fill="#FFDADD" opacity="0.9" />
          <path d="M16 16C18.2 19.8 21.2 23.5 19.5 28C16 24 16.5 19.8 16 16Z" fill="#F8A0B2" opacity="0.92" />
          <path d="M16 16C13.8 19.8 10.8 23.5 12.5 28C16 24 15.5 19.8 16 16Z" fill="#C9CCEC" opacity="0.9" />
          <path d="M16 16C12.2 13.8 7.8 14.8 4.5 11C6.5 16.8 10.8 16.2 16 16Z" fill="#FFA3AF" opacity="0.95" />
          <circle cx="16" cy="16" fill="#7F4D5E" r="2.2" />
          <circle cx="16" cy="16" fill="#FFF8F7" r="1.1" />
        </svg>
      </div>

      {/* Main Content Flow */}
      <main className={`flex-1 flex flex-col relative w-full pb-14 ${surfaceBg}`}>
        <div className="flex flex-col w-full relative overflow-hidden">
          {/* Ambient Floating Petals Overlay */}
          <div
            ref={ambientCanvasRef}
            aria-hidden="true"
            id="sakura-ambient-canvas"
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
          />

          {/* Hero Section: Ultra-Clean Serene Dreamscape */}
          <section className="relative w-full overflow-hidden px-5 sm:px-8 pt-12 pb-10 flex flex-col justify-end min-h-[520px]">
            {/* Serene Wallpaper Background */}
            <div className="absolute inset-0 z-0">
              <img
                alt="Ultra-clean serene Japanese Kyoto architecture with lake and sakura blossoms"
                className="w-full h-full object-cover object-center transition-transform duration-1000 ease-out"
                src={HERO_IMAGE}
              />
              {/* Atmospheric Luminous Gradients */}
              <div
                className={`absolute inset-0 bg-gradient-to-t ${
                  isDarkMode
                    ? "from-[#1a0d11] via-[#1a0d11]/65 to-transparent"
                    : "from-[#fff8f7] via-[#fff8f7]/60 to-transparent"
                }`}
              />
              <div
                className={`absolute inset-0 bg-gradient-to-b ${
                  isDarkMode
                    ? "from-[#1a0d11]/55 via-transparent to-[#1a0d11]/90"
                    : "from-[#fff8f7]/40 via-transparent to-[#fff8f7]/90"
                }`}
              />
              <div className="absolute -top-10 -right-10 w-72 h-72 rounded-full bg-[#ffdadd]/30 blur-3xl pointer-events-none" />
              <div className="absolute bottom-16 -left-10 w-64 h-64 rounded-full bg-[#c9ccec]/25 blur-3xl pointer-events-none" />
            </div>

            {/* Subtle Watermark Monogram */}
            <div className="pointer-events-none absolute top-6 right-8 font-shippori text-5xl sm:text-6xl text-[#7f4d5e]/15 select-none leading-none z-10">
              鏡
            </div>

            {/* Poetic Minimalist Hero Editorial */}
            <div className="relative z-10 w-full max-w-5xl mx-auto mt-auto">
              <div className="flex flex-col max-w-xl">
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full backdrop-blur-md w-fit mb-3 border shadow-sm ${
                    isDarkMode
                      ? "bg-[#240f15]/80 border-[#faa3af]/30"
                      : "bg-white/80 border-[#ffdadd]/80"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8f4955] animate-pulse" />
                  <span
                    className={`text-[10px] tracking-[0.24em] uppercase font-semibold ${textVariant}`}
                  >
                    AI-POWERED DIGITAL CLOSET
                  </span>
                </div>

                <h1
                  className={`font-noto-serif text-[34px] sm:text-[46px] ${textPrimary} tracking-tight mb-3 leading-[1.16] font-normal`}
                >
                  Smart Virtual
                  <br />
                  <span className={`italic font-normal ${accentPrimary}`}>Wardrobe</span>
                </h1>

                <p className={`text-sm sm:text-base ${textVariant} mb-6 leading-relaxed`}>
                  Your AI-powered digital closet. Try on clothes virtually, manage your wardrobe,
                  and discover your perfect style with ease!
                </p>

                {/* Minimalist Pill Buttons */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <Link
                    to="/tryon"
                    className="cta-bloom-glow relative group flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#faa3af] to-[#ffdadd] text-[#240b0e] hover:text-[#240b0e] text-xs font-semibold tracking-wider active:scale-[0.98] transition-all"
                  >
                    <span className="material-symbols-outlined text-[17px]">magic_button</span>
                    <span>Virtual Try-On</span>
                    <span className="font-shippori text-xs opacity-70 font-normal ml-0.5">鏡</span>
                  </Link>

                  <Link
                    to="/wardrobe"
                    className={`flex items-center justify-center gap-2 h-11 px-5 rounded-full backdrop-blur-md border text-xs tracking-wider transition-colors active:scale-[0.98] ${
                      isDarkMode
                        ? "bg-[#240f15]/80 text-[#ffeced] border-[#faa3af]/35 hover:bg-[#2f141c]"
                        : "bg-white/80 text-[#7f4d5e] hover:text-[#240b0e] border-[#ffdadd]/80 hover:bg-[#fff0f0]"
                    }`}
                  >
                    <span>My Wardrobe</span>
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Delicate 3-Item Minimalist Ticker */}
          <section className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-3 relative z-10">
            <div
              className={`flex flex-wrap items-center justify-center gap-2.5 py-2.5 px-4 rounded-full backdrop-blur-md border text-[11px] tracking-widest uppercase ${
                isDarkMode
                  ? "bg-[#240f15]/60 border-[#faa3af]/25 text-[#e8b8c4]"
                  : "bg-white/60 border-[#ffdadd]/60 text-[#7f4d5e]"
              }`}
            >
              <span>AI-Powered</span>
              <span className="text-[#8f4955]/40">•</span>
              <span>Fast &amp; Easy</span>
              <span className="text-[#8f4955]/40">•</span>
              <span>Personalized</span>
            </div>
          </section>

          {/* Minimalist 2x3 / 3x2 Core Modules Grid */}
          <section className="w-full max-w-5xl mx-auto px-5 sm:px-8 my-6 relative z-10">
            <div className="flex items-baseline justify-between mb-3.5 px-0.5">
              <span className={`text-[10px] uppercase tracking-[0.2em] font-semibold ${textVariant}`}>
                Wardrobe Suite
              </span>
              <span className={`font-shippori text-xs opacity-75 ${textVariant}`}>6 篇</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {FEATURES.map((feature) => (
                <Link
                  key={feature.path}
                  to={feature.path}
                  className={`${tileClass} rounded-2xl p-5 flex flex-col justify-between group active:scale-[0.98]`}
                >
                  <div>
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${feature.iconBg} flex items-center justify-center ${
                        isDarkMode ? "text-[#ffb2bc]" : feature.iconColor
                      } mb-3.5 shadow-sm`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{feature.icon}</span>
                    </div>

                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`font-noto-serif text-[15px] font-medium ${textPrimary} group-hover:text-[#8f4955] transition-colors`}
                      >
                        {feature.title}
                      </span>
                      <span
                        className={`material-symbols-outlined text-[15px] opacity-60 group-hover:translate-x-0.5 transition-transform ${textVariant}`}
                      >
                        arrow_forward
                      </span>
                    </div>

                    <p className={`text-xs leading-relaxed mb-4 ${textVariant}`}>
                      {feature.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-[#ffdadd]/40">
                    <span
                      className={`text-[11px] font-semibold tracking-wider uppercase ${accentPrimary}`}
                    >
                      Get Started
                    </span>
                    <span
                      className={`material-symbols-outlined text-[14px] group-hover:translate-x-1 transition-transform ${accentPrimary}`}
                    >
                      trending_flat
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Why Choose Smart Virtual Wardrobe? Section */}
          <section className="w-full max-w-5xl mx-auto px-5 sm:px-8 my-6 relative z-10">
            <div className="flex items-baseline justify-between mb-3.5 px-0.5">
              <span className={`text-[10px] uppercase tracking-[0.2em] font-semibold ${textVariant}`}>
                Why Choose Smart Virtual Wardrobe?
              </span>
              <span className={`font-shippori text-xs opacity-75 ${textVariant}`}>特長</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className={`${tileClass} rounded-2xl p-5 flex flex-col justify-between`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${item.iconBg} flex items-center justify-center ${
                      isDarkMode ? "text-[#ffb2bc]" : item.iconColor
                    } mb-3.5 shadow-sm`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  </div>
                  <h3 className={`font-noto-serif text-[15px] font-medium mb-1.5 ${textPrimary}`}>
                    {item.title}
                  </h3>
                  <p className={`text-xs leading-relaxed ${textVariant}`}>{item.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Subtle Atelier Fitting Preview Highlight */}
          <section className="w-full max-w-5xl mx-auto px-5 sm:px-8 my-4 mb-6 relative z-10">
            <div
              className={`relative overflow-hidden rounded-2xl p-4 sm:p-5 backdrop-blur-xl border flex items-center justify-between gap-4 shadow-sm ${
                isDarkMode
                  ? "bg-gradient-to-r from-[#240f15]/85 via-[#2c141b]/65 to-[#240f15]/80 border-[#faa3af]/25"
                  : "bg-gradient-to-r from-white/80 via-[#ffe9e9]/40 to-[#fff0f0]/70 border-[#ffdadd]/60"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 shrink-0 rounded-full p-0.5 bg-gradient-to-tr from-[#faa3af] to-[#c9ccec] flex items-center justify-center shadow-sm">
                  <img
                    alt="AI Stylist preview portrait"
                    className="w-full h-full object-cover rounded-full"
                    src={STYLIST_IMAGE}
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className={`font-noto-serif text-xs sm:text-sm font-semibold ${textPrimary}`}>
                      Atelier Fitting Preview
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <p className={`text-[11px] sm:text-xs italic ${textVariant}`}>
                    &ldquo;Try on outfits virtually and discover your perfect style in seconds.&rdquo;
                  </p>
                </div>
              </div>

              <Link
                to="/tryon"
                className={`shrink-0 px-4 py-1.5 rounded-full border text-[11px] font-semibold tracking-wider transition-colors ${
                  isDarkMode
                    ? "bg-[#2f141c] border-[#faa3af]/40 text-[#ffeced] hover:bg-[#3c1a24]"
                    : "bg-white/90 border-[#ffdadd]/80 text-[#240b0e] hover:bg-[#fff8f7]"
                }`}
              >
                View
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default HomePage;
