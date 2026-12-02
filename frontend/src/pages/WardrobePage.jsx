import React, { useState, useEffect, useRef } from "react";
import { Form, Spin } from "antd";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { wardrobeService, apiUtils, favoritesService } from "../services/api";
import "./WardrobePage.css";

const KYOTO_GARDEN_IMAGE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAeg6I7rRqCglyfQqfDl7nvleN75fLAnUvxbQoFSXpL26atQbIyJQcAkB6xwY6wG13drVEkLvNyT1ci3o2-8E8sj3QFdfFFJB9MDPhYeMEg8j1r6UTvayfTCYjGw3cdz1D4QFH5lhvz9oKaClx-JZU3y0ji4Q4zIcSZBmkRgyIQUIHiK6tl3Be8S21QY0Fg7haJ0hf7QLl56XQdKcmlUKF4syoj7tmyvwh0vD6BgA";

const SakuraInput = ({ value, onChange, className = "", ...props }) => (
  <input
    value={value ?? ""}
    onChange={onChange}
    className={className}
    {...props}
  />
);

const SakuraSelect = ({ value, onChange, children, className = "", ...props }) => (
  <select
    value={value ?? ""}
    onChange={(e) => onChange?.(e.target.value)}
    className={className}
    {...props}
  >
    {children}
  </select>
);

const WardrobePage = ({ isDarkMode }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState(null);
  const [tmModelUrl] = useState("https://teachablemachine.withgoogle.com/models/5oUxByMWW/");
  const [tmModel, setTmModel] = useState(null);
  const [tmResults, setTmResults] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [wardrobe, setWardrobe] = useState([]);
  const [form] = Form.useForm();
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [wardrobeFavorites, setWardrobeFavorites] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);
  const cursorRef = useRef(null);

  // Load wardrobe items and favorites from database
  useEffect(() => {
    loadWardrobeItems();
    loadWardrobeFavorites();
  }, []);

  // Custom Sakura Blossom Cursor & Interactive Flutter Trail
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const cursor = cursorRef.current;

    if (isFinePointer) {
      document.body.classList.add("wardrobe-cursor-enabled");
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
      const dx = (Math.random() - 0.5) * 44;
      const dy = Math.random() * 40 + 18;
      const rot = (Math.random() - 0.5) * 160;
      const duration = Number((Math.random() * 0.4 + 1.05).toFixed(2));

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
      if (!prefersReducedMotion && now - lastTrailTime > 60) {
        spawnBlossomPetal(e.clientX, e.clientY);
        lastTrailTime = now;
      }
    };

    const handleMouseOver = (e) => {
      if (e.target.closest('button, a, input, select, [role="button"]')) {
        document.body.classList.add("wardrobe-cursor-active");
      } else {
        document.body.classList.remove("wardrobe-cursor-active");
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
      document.body.classList.remove("wardrobe-cursor-enabled", "wardrobe-cursor-active");
      activeTimeouts.forEach((id) => clearTimeout(id));
      spawnedPetals.forEach((petal) => {
        if (petal.parentNode) petal.parentNode.removeChild(petal);
      });
    };
  }, []);

  const loadWardrobeItems = async () => {
    try {
      setLoading(true);
      const items = await wardrobeService.getItems();
      setWardrobe(items);
    } catch (error) {
      const errorInfo = apiUtils.handleError(error);
      toast.error(errorInfo.message);
    } finally {
      setLoading(false);
    }
  };

  const loadWardrobeFavorites = async () => {
    try {
      const favs = await favoritesService.list("wardrobe");
      setWardrobeFavorites(favs);
    } catch (err) {
      console.error("failed to load wardrobe favorites", err);
    }
  };

  const handleImageChange = (file) => {
    setSelectedFile(file);
    setResults(null);
    setImageUrl(null);
    setTmResults(null);
    setTmModel(null);

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const validateAndSelectFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("You can only upload image files!");
      return;
    }
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      toast.error("Image must be smaller than 10MB!");
      return;
    }
    handleImageChange(file);
  };

  const loadTmModel = async () => {
    if (!tmModelUrl) {
      toast.error("Please enter a Teachable Machine model URL.");
      return null;
    }
    try {
      const modelURL = tmModelUrl + "model.json";
      const metadataURL = tmModelUrl + "metadata.json";
      const model = await window.tmImage.load(modelURL, metadataURL);
      setTmModel(model);
      return model;
    } catch {
      toast.error("Failed to load Teachable Machine model.");
      return null;
    }
  };

  const runTeachablePredict = async (file) => {
    if (!file) {
      throw new Error("No file provided for Teachable prediction");
    }

    let model = tmModel;
    if (!model) {
      model = await loadTmModel();
      if (!model) throw new Error("Failed to load Teachable model");
    }

    // Create an Image element from the file
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();

    const prediction = await model.predict(img);
    return prediction.map((p) => ({
      class: p.className,
      confidence: `${(p.probability * 100).toFixed(0)}%`,
    }));
  };

  const mapPredictionToType = (label) => {
    if (!label) return null;
    const l = label.toLowerCase();
    if (l.includes("skirt")) return "skirt";
    if (l.includes("dress")) return "dress";
    if (l.includes("t-shirt") || l.includes("tshirt")) return "tshirt";
    if (l.includes("shirt") && !l.includes("t-shirt") && !l.includes("tshirt")) return "shirt";
    if (l.includes("jacket")) return "jacket";
    if (l.includes("coat")) return "coat";
    if (l.includes("saree")) return "saree";
    if (l.includes("churidar")) return "churidar";
    if (
      l.includes("pant") ||
      l.includes("trouser") ||
      l.includes("jean") ||
      l.includes("jeans") ||
      l.includes("shorts")
    ) {
      return "pants";
    }
    return "other";
  };

  const handleClassify = async () => {
    if (!selectedFile) {
      toast.error("Please select an image to classify.");
      return;
    }
    setUploading(true);
    try {
      // Run both backend classification (uploads image and returns results) and client-side Teachable prediction in parallel
      const backendPromise = wardrobeService.classifyImage(selectedFile);
      const tmPromise = runTeachablePredict(selectedFile);

      const [backendResp, tmResp] = await Promise.all([backendPromise, tmPromise]);

      // Set both results and the uploaded image URL
      setResults(backendResp.results);
      setImageUrl(backendResp.image_url);
      setTmResults(tmResp);

      // Auto-fill Type: pick highest-confidence label from backend results, fallback to Teachable results
      const pickHighest = (arr) => {
        if (!arr || !arr.length) return null;
        return arr.reduce((best, cur) => {
          const parseConf = (it) => {
            if (!it) return 0;
            if (typeof it.confidence === "string") return parseInt(it.confidence.replace("%", "") || 0, 10);
            if (typeof it.probability === "number") return Math.round(it.probability * 100);
            return 0;
          };
          return parseConf(cur) > parseConf(best) ? cur : best;
        }, arr[0]);
      };

      const bestBackend = pickHighest(backendResp.results || []);
      const bestTm = pickHighest(tmResp || []);
      const best = bestBackend || bestTm || null;
      const predictedLabel = best?.class || best?.className || null;
      const mappedType = mapPredictionToType(predictedLabel);
      if (mappedType) {
        form.setFieldsValue({ type: mappedType });
      }

      toast.success("Image classified by both models!");
    } catch (error) {
      if (error.response) {
        const errorInfo = apiUtils.handleError(error);
        toast.error(errorInfo.message);
      } else {
        toast.error(error.message || "Classification failed");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleUpload = async (values) => {
    if (!selectedFile) {
      toast.error("Please select an image to upload.");
      return;
    }
    if (!results && !tmResults) {
      toast.error("Please classify the image (backend or Teachable) before uploading.");
      return;
    }

    try {
      let resolvedImageUrl = imageUrl;
      let resolvedResults = results;

      // Ensure we have an uploaded image URL. If not, upload via classify endpoint (it uploads to Cloudinary).
      if (!resolvedImageUrl) {
        const uploadResp = await wardrobeService.classifyImage(selectedFile);
        resolvedImageUrl = uploadResp.image_url;
        setImageUrl(uploadResp.image_url);
        if (!resolvedResults && uploadResp.results) {
          resolvedResults = uploadResp.results;
          setResults(uploadResp.results);
        }
      }

      const itemData = {
        name: values.name,
        garment_type: values.type?.toLowerCase(),
        size: values.size || null,
        season: values.season || null,
        style: values.style || null,
        color: values.color || null,
        brand: values.brand || null,
        image_url: resolvedImageUrl,
        classification_results: resolvedResults || null,
        teachable_results: tmResults || null,
      };

      const newItem = await wardrobeService.createItem(itemData);
      setWardrobe([newItem, ...wardrobe]);
      form.resetFields();
      setSelectedFile(null);
      setPreviewUrl(null);
      setResults(null);
      setImageUrl(null);
      setTmResults(null);
      setTmModel(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setModalOpen(false);
      toast.success("Item uploaded to wardrobe!");
    } catch (error) {
      const errorInfo = apiUtils.handleError(error);
      toast.error(errorInfo.message);
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      await wardrobeService.deleteItem(itemId);
      setWardrobe(wardrobe.filter((item) => item.id !== itemId));
      toast.success("Item deleted from wardrobe!");
    } catch (error) {
      const errorInfo = apiUtils.handleError(error);
      toast.error(errorInfo.message);
    }
  };

  const openModal = () => {
    setModalOpen(true);
    setSelectedFile(null);
    setPreviewUrl(null);
    setResults(null);
    setImageUrl(null);
    setTmModel(null);
    setTmResults(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    form.resetFields();
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedFile(null);
    setPreviewUrl(null);
    setResults(null);
    setImageUrl(null);
    setTmModel(null);
    setTmResults(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    form.resetFields();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadWardrobeItems();
    setRefreshing(false);
  };

  // Theme tokens aligned with Kagami Sakura palette + dark mode support
  const surfaceBg = isDarkMode ? "bg-[#1a0d11]" : "bg-[#fff8f7]";
  const textPrimary = isDarkMode ? "text-[#ffeced]" : "text-[#240b0e]";
  const textVariant = isDarkMode ? "text-[#e8b8c4]" : "text-[#7f4d5e]";
  const accentPrimary = isDarkMode ? "text-[#ffb2bc]" : "text-[#8f4955]";
  const tileClass = isDarkMode ? "sakura-wardrobe-tile-dark" : "sakura-wardrobe-tile";
  const subSurface = isDarkMode
    ? "bg-[#240f15]/90 border-[#faa3af]/20 text-[#ffeced]"
    : "bg-[#fff0f0]/90 border-[#ffdadd]/70 text-[#240b0e]";
  const inputClasses = isDarkMode
    ? "w-full px-3.5 py-2.5 rounded-xl bg-[#2c141b] text-[#ffeced] placeholder-[#e8b8c4]/50 border border-[#faa3af]/25 text-sm focus:outline-none focus:border-[#faa3af] shadow-sm transition-colors"
    : "w-full px-3.5 py-2.5 rounded-xl bg-white text-[#240b0e] placeholder-[#7f4d5e]/50 border border-[#ffdadd] text-sm focus:outline-none focus:border-[#8f4955] shadow-sm transition-colors";

  function WardrobeGrid({ wardrobe: items }) {
    const isFavorite = (item) => {
      return wardrobeFavorites.some((f) => f.item.id === item.id);
    };

    const toggleFavorite = async (item) => {
      try {
        if (isFavorite(item)) {
          const record = wardrobeFavorites.find((f) => f.item.id === item.id);
          if (record) {
            await favoritesService.delete(record.id);
            setWardrobeFavorites((prev) => prev.filter((f) => f.id !== record.id));
          }
        } else {
          const favObj = { ...item };
          const created = await favoritesService.create("wardrobe", favObj);
          setWardrobeFavorites((prev) => [created, ...prev]);
        }
        setWardrobe((w) => [...w]);
      } catch (err) {
        console.error("toggle favorite error", err);
      }
    };

    return (
      <div
        id="wardrobe-grid"
        className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 transition-opacity duration-300 ${
          refreshing ? "opacity-40" : "opacity-100"
        }`}
      >
        {items.map((item) => {
          const fav = isFavorite(item);
          return (
            <article
              key={item.id}
              className={`wardrobe-card ${tileClass} flex flex-col rounded-2xl overflow-hidden relative group`}
            >
              {/* Top Floating Actions (Delete & Heart Favorite) */}
              <div className="absolute top-2.5 right-2.5 z-20 flex flex-col gap-1.5">
                <button
                  type="button"
                  aria-label="Delete item"
                  title="Delete item"
                  onClick={() => handleDeleteItem(item.id)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-90 ${
                    isDarkMode
                      ? "bg-[#240f15]/90 text-[#ffb4ab] hover:bg-[#93000a]/40"
                      : "bg-white/90 text-[#ba1a1a] hover:bg-[#ffdad6]"
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">close</span>
                </button>
                <button
                  type="button"
                  aria-label={fav ? "Remove from favorites" : "Add to favorites"}
                  title={fav ? "Remove from favorites" : "Add to favorites"}
                  onClick={() => toggleFavorite(item)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform active:scale-90 ${
                    isDarkMode ? "bg-[#240f15]/90" : "bg-white/90"
                  } ${fav ? "text-[#F59E0B]" : textVariant}`}
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    style={fav ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    favorite
                  </span>
                </button>
              </div>

              {/* Garment Image Preview */}
              <div
                className={`relative h-44 sm:h-52 w-full overflow-hidden ${
                  isDarkMode ? "bg-[#2c141b]" : "bg-[#ffe1e2]/70"
                }`}
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                {item.garment_type && (
                  <span
                    className={`absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full backdrop-blur-sm text-[11px] font-medium capitalize shadow-sm ${
                      isDarkMode
                        ? "bg-[#1a0d11]/85 text-[#ffeced]"
                        : "bg-white/85 text-[#240b0e]"
                    }`}
                  >
                    {item.garment_type}
                  </span>
                )}
              </div>

              {/* Garment Detail Metadata */}
              <div className="p-3 sm:p-3.5 flex flex-col space-y-1.5 flex-1 justify-between">
                <div>
                  <h3
                    className={`text-sm font-semibold truncate ${textPrimary}`}
                    title={item.name}
                  >
                    {item.name}
                  </h3>

                  {(item.size || item.season) && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {item.size && (
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded ${
                            isDarkMode
                              ? "bg-[#351922] text-[#e8b8c4]"
                              : "bg-[#ffe9e9] text-[#7f4d5e]"
                          }`}
                        >
                          Size {item.size}
                        </span>
                      )}
                      {item.season && (
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded capitalize ${
                            isDarkMode
                              ? "bg-[#351922] text-[#e8b8c4]"
                              : "bg-[#ffe9e9] text-[#7f4d5e]"
                          }`}
                        >
                          {item.season}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {(item.color || item.brand) && (
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#ffdadd]/40 text-xs">
                    <span className={`truncate ${textVariant}`}>
                      {item.color || ""}
                    </span>
                    <span className={`font-medium truncate ml-2 ${accentPrimary}`}>
                      {item.brand || ""}
                    </span>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`sakura-wardrobe-root font-noto-sans ${surfaceBg} ${textPrimary} antialiased min-h-screen relative flex flex-col selection:bg-[#faa3af] selection:text-[#240b0e] overflow-x-hidden`}
    >
      <ToastContainer theme={isDarkMode ? "dark" : "light"} />

      {/* Interactive Custom Sakura Cursor */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        id="wardrobe-sakura-cursor"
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
      <main className={`flex-1 flex flex-col relative w-full pb-16 ${surfaceBg}`}>
        {/* Ambient Atmospheric Misty Kyoto Backdrop Glows */}
        <div className="absolute -top-12 -left-12 w-72 h-72 rounded-full bg-[#ffb2bc]/30 blur-3xl pointer-events-none" />
        <div className="absolute top-96 -right-16 w-80 h-80 rounded-full bg-[#dee0ff]/35 blur-3xl pointer-events-none" />
        <div className="absolute bottom-24 left-6 w-80 h-80 rounded-full bg-[#f5b5c9]/25 blur-3xl pointer-events-none" />

        <div className="w-full max-w-5xl mx-auto px-5 sm:px-8 pt-6 sm:pt-10 space-y-7 relative z-10">
          {/* Sanctuary Wardrobe Hero Banner */}
          <section className="flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`font-shippori text-lg sm:text-xl font-bold ${accentPrimary}`}>
                  鏡の衣桁
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#faa3af]" />
                <span className={`text-[11px] uppercase tracking-widest font-semibold ${textVariant}`}>
                  Sanctuary Archive
                </span>
              </div>
              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
                  isDarkMode
                    ? "bg-[#351922]/80 text-[#e8b8c4]"
                    : "bg-[#ffe1e2]/80 text-[#7f4d5e]"
                }`}
              >
                <span className={`material-symbols-outlined text-[15px] ${accentPrimary}`}>
                  spa
                </span>
                <span>
                  {wardrobe.length} {wardrobe.length === 1 ? "Couture Silhouette" : "Couture Silhouettes"}
                </span>
              </div>
            </div>

            <div className="mt-3 relative">
              <h1
                className={`font-noto-serif text-3xl sm:text-4xl tracking-tight font-normal ${textPrimary}`}
              >
                My Digital Wardrobe
              </h1>
              <p className={`text-sm sm:text-base mt-1.5 max-w-2xl ${textVariant}`}>
                Upload clothing images and AI-extracted details to curate your bespoke digital wardrobe.
              </p>
            </div>

            {/* Action Ribbon (Primary CTA & Quick Utilities) */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-6">
              {/* Main Open Modal Trigger */}
              <button
                type="button"
                id="open-upload-modal-btn"
                onClick={openModal}
                className="w-full sm:w-auto sm:flex-1 sm:max-w-md flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#faa3af] hover:bg-[#ffb2bc] text-[#240b0e] text-sm font-semibold shadow-md transition-all duration-300 cta-bloom-glow active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-[20px]">add_photo_alternate</span>
                <span>Click to upload image with details</span>
              </button>

              {/* Secondary Utility Buttons Grid */}
              <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-2.5">
                <button
                  type="button"
                  id="refresh-wardrobe-btn"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border text-xs sm:text-sm font-medium transition-colors shadow-sm active:scale-95 ${subSurface} ${
                    isDarkMode ? "hover:bg-[#351922]" : "hover:bg-[#ffe1e2]"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[17px] ${textVariant} ${
                      refreshing ? "animate-spin" : ""
                    }`}
                  >
                    autorenew
                  </span>
                  <span>Refresh</span>
                </button>

                <Link
                  to="/style-feed"
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border text-xs sm:text-sm font-medium transition-colors shadow-sm active:scale-95 text-center ${subSurface} ${
                    isDarkMode ? "hover:bg-[#351922] text-[#ffeced]" : "hover:bg-[#ffe1e2] text-[#240b0e]"
                  }`}
                >
                  <span className={`material-symbols-outlined text-[17px] ${accentPrimary}`}>
                    filter_vintage
                  </span>
                  <span>Style Feed</span>
                </Link>

                <Link
                  to="/outfit-advisor"
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border text-xs sm:text-sm font-medium transition-colors shadow-sm active:scale-95 text-center ${subSurface} ${
                    isDarkMode ? "hover:bg-[#351922] text-[#ffeced]" : "hover:bg-[#ffe1e2] text-[#240b0e]"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[17px] ${
                      isDarkMode ? "text-[#c1c4e4]" : "text-[#595d78]"
                    }`}
                  >
                    psychology_alt
                  </span>
                  <span>Outfit Advisor</span>
                </Link>
              </div>
            </div>
          </section>

          {/* Kyoto Garden Ambient Mood Strip */}
          <div
            className={`relative w-full rounded-2xl overflow-hidden shadow-sm ${
              isDarkMode ? "bg-[#240f15]" : "bg-[#ffe9e9]"
            }`}
          >
            <div className="h-28 sm:h-32 w-full relative overflow-hidden">
              <img
                src={KYOTO_GARDEN_IMAGE}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/kyoto-sanctuary.jpg";
                }}
                alt="Serene Kyoto minimalist pavilion beside morning water with sakura blossoms"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#240b0e]/75 via-[#240b0e]/35 to-transparent flex items-center px-5 sm:px-7">
                <div className="text-[#fff8f7] flex flex-col">
                  <span className="text-[11px] uppercase tracking-widest text-[#ffb2bc] font-semibold">
                    Spring Season • Kagami Atelier
                  </span>
                  <span className="font-noto-serif text-lg sm:text-xl text-[#fff8f7] font-medium mt-0.5">
                    Bespoke Silk &amp; Weaves
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Wardrobe Grid Header & Content */}
          <section className="flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`material-symbols-outlined text-[21px] ${accentPrimary}`}
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  styler
                </span>
                <h2 className={`font-noto-serif text-lg sm:text-xl font-medium ${textPrimary}`}>
                  My Wardrobe Items
                </h2>
                <span
                  id="item-count-badge"
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    isDarkMode
                      ? "bg-[#3f1e29] text-[#ffeced]"
                      : "bg-[#ffdadb] text-[#240b0e]"
                  }`}
                >
                  {wardrobe.length}
                </span>
              </div>

              <div className={`flex items-center gap-1.5 text-xs font-medium ${textVariant}`}>
                <span className="material-symbols-outlined text-[18px]">tune</span>
                <span>Kyoto Order</span>
              </div>
            </div>

            {loading ? (
              <div
                className={`flex flex-col items-center justify-center py-16 rounded-2xl border ${
                  isDarkMode
                    ? "bg-[#240f15]/70 border-[#faa3af]/20"
                    : "bg-[#fff0f0]/70 border-[#ffdadd]/60"
                }`}
              >
                <Spin size="large" />
                <span className={`mt-3 text-xs tracking-widest uppercase ${textVariant}`}>
                  Curating Wardrobe Archive...
                </span>
              </div>
            ) : wardrobe.length === 0 ? (
              <div
                id="wardrobe-empty-state"
                className={`flex flex-col items-center justify-center py-14 px-6 text-center rounded-2xl border ${
                  isDarkMode
                    ? "bg-[#240f15]/70 border-[#faa3af]/20"
                    : "bg-[#fff0f0]/75 border-[#ffdadd]/70"
                }`}
              >
                <span className="font-shippori text-4xl text-[#faa3af] mb-2">鏡</span>
                <h3 className={`font-noto-serif text-lg font-medium ${textPrimary}`}>
                  No wardrobe items yet.
                </h3>
                <p className={`text-sm max-w-sm mt-1 ${textVariant}`}>
                  Upload apparel portraits to allow Kagami&apos;s neural model to classify and organize your wardrobe.
                </p>
              </div>
            ) : (
              <WardrobeGrid wardrobe={wardrobe} />
            )}
          </section>

          {/* Atelier AI Fabric Advice Note */}
          <div
            className={`p-4 sm:p-5 rounded-2xl backdrop-blur-sm flex items-start gap-3.5 shadow-sm border ${
              isDarkMode
                ? "bg-[#2c141b]/70 border-[#c9ccec]/20"
                : "bg-[#c9ccec]/35 border-[#c9ccec]/40"
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-[#595d78] text-white flex items-center justify-center shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-[19px]">
                temp_preferences_custom
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  isDarkMode ? "text-[#dee0ff]" : "text-[#161a32]"
                }`}
              >
                Kagami Styling Engine
              </span>
              <span
                className={`text-xs sm:text-sm mt-0.5 leading-relaxed ${
                  isDarkMode ? "text-[#c1c4e4]" : "text-[#5d617c]"
                }`}
              >
                Dual neural validation ready. When you classify items, visual patterns are cross-checked by both our backend vision model and Teachable Machine.
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Interactive Slide-Up Drawer / Modal ("Upload Clothing Item") */}
      {modalOpen && (
        <div
          id="upload-clothing-drawer"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-[1001] flex flex-col justify-end sm:justify-center sm:items-center bg-[#240b0e]/45 backdrop-blur-sm p-0 sm:p-4 transition-opacity duration-300"
        >
          <div
            id="upload-drawer-panel"
            className={`w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col space-y-5 border ${
              isDarkMode
                ? "bg-[#1a0d11] border-[#faa3af]/25 text-[#ffeced]"
                : "bg-[#fff8f7] border-[#ffdadd] text-[#240b0e]"
            }`}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2">
                <span className={`font-shippori text-lg font-bold ${accentPrimary}`}>着物</span>
                <h2 className={`font-noto-serif text-lg sm:text-xl font-medium ${textPrimary}`}>
                  Upload Clothing Item
                </h2>
              </div>
              <button
                type="button"
                id="close-drawer-btn"
                aria-label="Close modal"
                onClick={closeModal}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors active:scale-95 ${
                  isDarkMode
                    ? "bg-[#351922] text-[#ffeced] hover:bg-[#3f1e29]"
                    : "bg-[#ffe1e2] text-[#240b0e] hover:bg-[#ffdadb]"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* 1. Image Upload Drop Zone */}
            <div className="flex flex-col space-y-2">
              <label className={`text-xs font-semibold uppercase tracking-wider ${textVariant}`}>
                Upload a clothing image
              </label>
              <div
                id="drop-zone"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  validateAndSelectFile(file);
                }}
                className={`w-full h-44 rounded-2xl border border-dashed flex flex-col items-center justify-center p-4 text-center transition-colors cursor-pointer relative group overflow-hidden ${
                  isDragging
                    ? "border-[#8f4955] bg-[#ffe1e2]/60"
                    : isDarkMode
                      ? "bg-[#240f15] border-[#faa3af]/30 hover:border-[#faa3af]/60"
                      : "bg-[#fff0f0] border-[#faa3af]/60 hover:bg-[#ffe9e9]/70"
                }`}
              >
                {previewUrl ? (
                  <>
                    <img
                      id="image-preview"
                      src={previewUrl}
                      alt="Garment preview"
                      className="w-full h-full object-contain rounded-xl"
                    />
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleImageChange(null);
                      }}
                      className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 text-[#ba1a1a] hover:bg-[#ffdad6] flex items-center justify-center shadow-md transition-transform active:scale-90"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </>
                ) : (
                  <div id="drop-zone-placeholder" className="flex flex-col items-center">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 group-hover:scale-105 transition-transform ${
                        isDarkMode
                          ? "bg-[#351922] text-[#ffb2bc]"
                          : "bg-[#ffe1e2] text-[#8f4955]"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[24px]">cloud_upload</span>
                    </div>
                    <span className={`text-sm font-medium ${textPrimary}`}>
                      Click or drag an image here to upload
                    </span>
                    <span className={`text-xs mt-0.5 ${textVariant}`}>
                      Image only • Max size: 10MB
                    </span>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  id="clothing-file-input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => validateAndSelectFile(e.target.files?.[0])}
                />
              </div>
            </div>

            {/* 2. AI Classify Button */}
            <div className="flex items-center">
              <button
                type="button"
                id="classify-btn"
                onClick={handleClassify}
                disabled={!selectedFile || uploading}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-5 rounded-full text-sm font-semibold shadow-sm transition-all active:scale-[0.98] ${
                  !selectedFile || uploading
                    ? "bg-[#dee0ff]/60 text-[#161a32]/50 cursor-not-allowed"
                    : "bg-[#dee0ff] hover:bg-[#c1c4e4] text-[#161a32]"
                } ${uploading ? "animate-pulse" : ""}`}
              >
                <span className="material-symbols-outlined text-[19px] text-[#595d78]">
                  psychology
                </span>
                <span id="classify-btn-text">
                  {uploading ? "Classifying..." : "Classify"}
                </span>
              </button>
            </div>

            {/* 3. Dual AI Classification Results Card (Backend Model & Teachable Machine) */}
            {results && tmResults && (
              <div
                id="ai-results-panel"
                className={`flex flex-col p-4 rounded-2xl shadow-sm space-y-3 border ${
                  isDarkMode
                    ? "bg-[#240f15]/90 border-[#faa3af]/25"
                    : "bg-white/90 border-[#ffdadd]/80"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className={`material-symbols-outlined text-[17px] ${accentPrimary}`}>
                      auto_awesome
                    </span>
                    <span className={`text-sm font-semibold ${textPrimary}`}>
                      Classification Results
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      isDarkMode
                        ? "bg-[#3f1e29] text-[#ffb2bc]"
                        : "bg-[#ffdadd] text-[#72323e]"
                    }`}
                  >
                    Dual AI Engine
                  </span>
                </div>

                {/* Backend Vision Model Results */}
                <div className="space-y-2">
                  {results.map((item, idx) => {
                    const percent = Math.min(
                      100,
                      Math.max(0, parseInt(String(item.confidence).replace("%", ""), 10) || 0)
                    );
                    return (
                      <div key={`backend-${idx}`} className="flex flex-col space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className={textPrimary}>{item.class}</span>
                          <span className={`font-semibold ${accentPrimary}`}>{item.confidence}</span>
                        </div>
                        <div
                          className={`w-full h-2 rounded-full overflow-hidden ${
                            isDarkMode ? "bg-[#351922]" : "bg-[#ffe1e2]"
                          }`}
                        >
                          <div
                            className="h-full bg-[#faa3af] rounded-full transition-all duration-700"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  {/* Teachable Machine Results */}
                  {tmResults.map((item, idx) => {
                    const percent = Math.min(
                      100,
                      Math.max(0, parseInt(String(item.confidence).replace("%", ""), 10) || 0)
                    );
                    return (
                      <div key={`tm-${idx}`} className="flex flex-col space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className={textPrimary}>{item.class}</span>
                          <span
                            className={`font-semibold ${
                              isDarkMode ? "text-[#c1c4e4]" : "text-[#595d78]"
                            }`}
                          >
                            {item.confidence}
                          </span>
                        </div>
                        <div
                          className={`w-full h-2 rounded-full overflow-hidden ${
                            isDarkMode ? "bg-[#351922]" : "bg-[#ffe1e2]"
                          }`}
                        >
                          <div
                            className="h-full bg-[#c9ccec] rounded-full transition-all duration-700"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. Detailed Metadata Form (Ant Design Form preserving exact field names & validation) */}
            <Form
              form={form}
              layout="vertical"
              onFinish={handleUpload}
              className="sakura-wardrobe-form flex flex-col"
            >
              <Form.Item
                label={<span className={`text-xs font-semibold ${textPrimary}`}>Name</span>}
                name="name"
                rules={[{ required: true, message: "Please enter a name for this item" }]}
              >
                <SakuraInput
                  id="garment-name"
                  placeholder="e.g. Blue Denim Jacket"
                  className={inputClasses}
                />
              </Form.Item>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                <Form.Item
                  label={<span className={`text-xs font-semibold ${textPrimary}`}>Type</span>}
                  name="type"
                  rules={[{ required: true, message: "Please select a type" }]}
                >
                  <SakuraSelect id="garment-type" className={inputClasses}>
                    <option value="" disabled>
                      Select type
                    </option>
                    <option value="shirt">Shirt</option>
                    <option value="tshirt">T-Shirt</option>
                    <option value="jacket">Jacket</option>
                    <option value="dress">Dress</option>
                    <option value="pants">Pants</option>
                    <option value="skirt">Skirt</option>
                    <option value="coat">Coat</option>
                    <option value="saree">Saree</option>
                    <option value="churidar">Churidar</option>
                    <option value="other">Other</option>
                  </SakuraSelect>
                </Form.Item>

                <Form.Item
                  label={<span className={`text-xs font-semibold ${textPrimary}`}>Size</span>}
                  name="size"
                >
                  <SakuraSelect id="garment-size" className={inputClasses}>
                    <option value="">Select size</option>
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                    <option value="XXL">XXL</option>
                  </SakuraSelect>
                </Form.Item>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                <Form.Item
                  label={<span className={`text-xs font-semibold ${textPrimary}`}>Season</span>}
                  name="season"
                >
                  <SakuraSelect id="garment-season" className={inputClasses}>
                    <option value="">Select season</option>
                    <option value="summer">Summer</option>
                    <option value="winter">Winter</option>
                    <option value="rainy">Rainy</option>
                    <option value="all">All</option>
                  </SakuraSelect>
                </Form.Item>

                <Form.Item
                  label={<span className={`text-xs font-semibold ${textPrimary}`}>Style</span>}
                  name="style"
                >
                  <SakuraSelect id="garment-style" className={inputClasses}>
                    <option value="">Select style</option>
                    <option value="casual">Casual</option>
                    <option value="ethnic">Ethnic</option>
                    <option value="formal">Formal</option>
                    <option value="party">Party</option>
                  </SakuraSelect>
                </Form.Item>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                <Form.Item
                  label={<span className={`text-xs font-semibold ${textPrimary}`}>Color</span>}
                  name="color"
                >
                  <SakuraInput
                    id="garment-color"
                    placeholder="e.g. Blue, Red, Black"
                    className={inputClasses}
                  />
                </Form.Item>

                <Form.Item
                  label={<span className={`text-xs font-semibold ${textPrimary}`}>Brand</span>}
                  name="brand"
                >
                  <SakuraInput
                    id="garment-brand"
                    placeholder="e.g. Levi's, Nike"
                    className={inputClasses}
                  />
                </Form.Item>
              </div>

              <button
                type="submit"
                disabled={!(results && tmResults)}
                className={`w-full mt-2 py-3 rounded-full text-sm font-semibold shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
                  !(results && tmResults)
                    ? "bg-[#8f4955]/45 text-white/75 cursor-not-allowed shadow-none"
                    : "bg-[#8f4955] hover:bg-[#72323e] text-white"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>Upload to Wardrobe</span>
              </button>
            </Form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WardrobePage;
