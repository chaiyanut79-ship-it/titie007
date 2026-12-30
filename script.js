// ==================== ตั้งค่า QR Code ====================
const IMGBB_API_KEY = "3401b2e1eaf84c52b7d50f3f398778ef";

(function () {
  let maxPhotos = 6;
  let selectedLayout = "2x3";
  let currentFilter = "normal";
  let currentFrame = "tokyo-y2k";
  let capturedPhotos = [];
  let cameraStream = null;
  let facingMode = "user";
  let videoDevices = [];
  let currentDeviceIndex = 0;

  let stickers = [];
  let selectedStickerId = null;
  let draggingStickerId = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let stickerIdCounter = 1;

  // กรอบรูปทั้ง 20 แบบ (8 สไตล์ทั่วโลกแบบจัดเต็ม + 12 แบบเดิม)
  const FRAMES = [
    // --- 8 สไตล์ทั่วโลก (High-Craft Illustrated) ---
    {
      id: "tokyo-y2k",
      name: "Tokyo Y2K",
      premium: true,
      bg: "#1e1b4b",
      border: "#f472b6",
      borderWidth: 0,
      text: "#fdf2f8",
      label: "TOKYO Y2K ★ 渋谷",
      swatch: "linear-gradient(135deg, #f472b6, #a855f7, #38bdf8)",
      decor: "tokyo-y2k",
    },
    {
      id: "seoul-minimal",
      name: "Seoul Minimal",
      premium: true,
      bg: "#faf8f5",
      border: "#e5e0d8",
      borderWidth: 0,
      text: "#57534e",
      label: "SEOUL • 성수동 STUDIO",
      swatch: "linear-gradient(135deg, #faf8f5, #e7e5e4)",
      decor: "seoul-minimal",
    },
    {
      id: "paris-vintage",
      name: "Paris Vintage",
      premium: true,
      bg: "#f5e9d3",
      border: "#9c6f44",
      borderWidth: 0,
      text: "#5c3d2e",
      label: "PARIS • AMOUR 1998",
      swatch: "linear-gradient(135deg, #f7efe2, #c89f72)",
      decor: "paris-vintage",
    },
    {
      id: "ny-editorial",
      name: "NY Editorial",
      bg: "#111827",
      premium: true,
      border: "#f9fafb",
      borderWidth: 0,
      text: "#f9fafb",
      label: "NEW YORK TIMES",
      swatch: "linear-gradient(135deg, #111827, #374151)",
      decor: "ny-editorial",
    },
    {
      id: "london-retro",
      name: "London Retro",
      premium: true,
      bg: "#0f2557",
      border: "#dc2626",
      borderWidth: 0,
      text: "#f8fafc",
      label: "LONDON CALLING • UK",
      swatch: "linear-gradient(135deg, #1e3a8a, #dc2626)",
      decor: "london-retro",
    },
    {
      id: "bangkok-retro",
      name: "Bangkok Retro",
      premium: true,
      bg: "#fffbeb",
      border: "#047857",
      borderWidth: 0,
      text: "#92400e",
      label: "BANGKOK • กรุงเทพฯ",
      swatch: "linear-gradient(135deg, #fef08a, #10b981, #f97316)",
      decor: "bangkok-retro",
    },
    {
      id: "santorini-blue",
      name: "Santorini Blue",
      premium: true,
      bg: "#f0f9ff",
      border: "#0284c7",
      borderWidth: 0,
      text: "#0369a1",
      label: "SANTORINI • GREECE",
      swatch: "linear-gradient(135deg, #e0f2fe, #0284c7)",
      decor: "santorini-blue",
    },
    {
      id: "kyoto-matcha",
      name: "Kyoto Matcha",
      premium: true,
      bg: "#eef5ea",
      border: "#4d7c0f",
      borderWidth: 0,
      text: "#365314",
      label: "KYOTO • 京都 MATCHA",
      swatch: "linear-gradient(135deg, #ecfccb, #65a30d)",
      decor: "kyoto-matcha",
    },
    // --- 12 แบบเดิม ---
    {
      id: "soft-blue-day",
      name: "Soft Blue Day",
      bg: "#eff6ff",
      border: "#93c5fd",
      borderWidth: 10,
      text: "#1e40af",
      label: "SOFT BLUE DAY",
      swatch: "linear-gradient(135deg, #eff6ff, #93c5fd)",
      decor: "clouds",
    },
    {
      id: "milk-pink",
      name: "Milk Pink",
      bg: "#fff1f5",
      border: "#f9a8d4",
      borderWidth: 10,
      text: "#be185d",
      label: "MILK PINK ♡",
      swatch: "linear-gradient(135deg, #fff1f5, #f9a8d4)",
      decor: "hearts",
    },
    {
      id: "seoul-white",
      name: "Seoul White",
      bg: "#ffffff",
      border: "#e2e8f0",
      borderWidth: 6,
      text: "#334155",
      label: "SEOUL WHITE • STUDIO",
      swatch: "linear-gradient(135deg, #ffffff, #e2e8f0)",
      decor: "minimal",
    },
    {
      id: "cherry-pop",
      name: "Cherry pop",
      bg: "#fff5f5",
      border: "#ef4444",
      borderWidth: 10,
      text: "#b91c1c",
      label: "CHERRY POP 🍒",
      swatch: "linear-gradient(135deg, #fee2e2, #ef4444)",
      decor: "dots-red",
    },
    {
      id: "vintage-sepia",
      name: "Vintage Sepia",
      bg: "#f5ebd6",
      border: "#a68a64",
      borderWidth: 10,
      text: "#5c4033",
      label: "VINTAGE SEPIA",
      swatch: "linear-gradient(135deg, #f5ebd6, #a68a64)",
      decor: "corners",
    },
    {
      id: "film-negative",
      name: "Film Negative",
      bg: "#18181b",
      border: "#3f3f46",
      borderWidth: 8,
      text: "#f4f4f5",
      label: "FILM NEGATIVE • 400",
      swatch: "linear-gradient(135deg, #18181b, #52525b)",
      decor: "sprockets",
    },
    {
      id: "classic-booth",
      name: "Classic Booth",
      bg: "#0f172a",
      border: "#e2e8f0",
      borderWidth: 6,
      text: "#f8fafc",
      label: "CLASSIC BOOTH",
      swatch: "linear-gradient(135deg, #0f172a, #334155)",
      decor: "minimal",
    },
    {
      id: "retro70s",
      name: "Retro70s",
      bg: "#fef3c7",
      border: "#d97706",
      borderWidth: 12,
      text: "#9a3412",
      label: "RETRO 70s GROOVE",
      swatch: "linear-gradient(135deg, #fde68a, #ea580c)",
      decor: "retro-stripe",
    },
    {
      id: "chrome-crush",
      name: "Chrome Crush",
      bg: "#e2e8f0",
      border: "#94a3b8",
      borderWidth: 12,
      text: "#0f172a",
      label: "CHROME CRUSH ✦",
      swatch: "linear-gradient(135deg, #f8fafc, #94a3b8, #cbd5e1)",
      decor: "stars-silver",
    },
    {
      id: "digital-angel",
      name: "Digital Angel",
      bg: "#eef2ff",
      border: "#a5b4fc",
      borderWidth: 10,
      text: "#4338ca",
      label: "DIGITAL ANGEL ✧",
      swatch: "linear-gradient(135deg, #e0e7ff, #c4b5fd, #a5f3fc)",
      decor: "sparkles",
    },
    {
      id: "strawberry-cream",
      name: "Strawberry Cream",
      bg: "#fff7ed",
      border: "#fb7185",
      borderWidth: 10,
      text: "#e11d48",
      label: "STRAWBERRY CREAM 🍓",
      swatch: "linear-gradient(135deg, #fff7ed, #fda4af)",
      decor: "dots-pink",
    },
    {
      id: "cloud-bunny",
      name: "Cloud Bunny",
      bg: "#f0f9ff",
      border: "#bae6fd",
      borderWidth: 12,
      text: "#0369a1",
      label: "CLOUD BUNNY 🐰",
      swatch: "linear-gradient(135deg, #f0f9ff, #bae6fd)",
      decor: "clouds-bunny",
    },
  ];

  // สติ๊กเกอร์ 42 แบบ
  const STICKERS = [
    "💖", "💕", "✨", "⭐", "🌟", "🎀",
    "🐰", "🐱", "🐻", "🍓", "🍒", "☁️",
    "🫧", "🦋", "🌸", "🌼", "🍀", "💫",
    "👑", "😎", "🫶", "🐾", "🎵", "📸",
    "🗼", "🗽", "🏯", "🛵", "🍵", "🥐",
    "☕", "🎧", "💿", "🪩", "🧿", "💙",
    "🩷", "⚡", "🔥", "🎉", "💌", "🌈",
  ];

  // Helpers วาดรูปทรงเวกเตอร์
  function drawStar(c, cx, cy, outerR, innerR, color) {
    c.save();
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 4;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawPaperGrain(c, w, h, alpha = 0.04) {
    c.save();
    for (let i = 0; i < 1600; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      c.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      c.fillRect(x, y, 2, 2);
    }
    c.restore();
  }

  function drawSakuraPetal(c, x, y, r, angle, color) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-r, -r * 0.6, -r * 0.5, -r * 1.5, 0, -r * 1.2);
    c.bezierCurveTo(r * 0.5, -r * 1.5, r, -r * 0.6, 0, 0);
    c.fill();
    c.restore();
  }

  function roundRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  // วาดพื้นหลังกรอบแบบจัดเต็ม (ก่อนวางรูปถ่าย)
  function drawRichBackground(c, w, h, frame) {
    c.save();
    if (frame.decor === "tokyo-y2k") {
      const grad = c.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#fdf2f8");
      grad.addColorStop(0.35, "#f5d0fe");
      grad.addColorStop(0.7, "#c4b5fd");
      grad.addColorStop(1, "#bae6fd");
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);

      // ลายตาราง Y2K ด้านหลัง
      c.strokeStyle = "rgba(255, 255, 255, 0.45)";
      c.lineWidth = 1.5;
      for (let x = 0; x < w; x += 36) {
        c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
      }
      for (let y = 0; y < h; y += 36) {
        c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
      }
      // กรอบขอบ Chrome
      c.strokeStyle = "#f472b6";
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.strokeStyle = "#ffffff";
      c.lineWidth = 3;
      c.setLineDash([10, 6]);
      c.strokeRect(14, 14, w - 28, h - 28);
      c.setLineDash([]);
    } else if (frame.decor === "seoul-minimal") {
      c.fillStyle = "#faf8f5";
      c.fillRect(0, 0, w, h);
      drawPaperGrain(c, w, h, 0.035);
      // เทปกาว Washi Tape ด้านบน
      c.save();
      c.translate(w / 2, 16);
      c.rotate(-0.02);
      c.fillStyle = "rgba(214, 205, 192, 0.65)";
      c.fillRect(-75, -14, 150, 26);
      c.restore();
      c.strokeStyle = "#d6d3d1";
      c.lineWidth = 2;
      c.strokeRect(14, 14, w - 28, h - 28);
    } else if (frame.decor === "paris-vintage") {
      const grad = c.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, Math.max(w, h) * 0.7);
      grad.addColorStop(0, "#fdf6e7");
      grad.addColorStop(1, "#e8d5b7");
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      drawPaperGrain(c, w, h, 0.045);
      // กรอบเส้นคู่หรูสไตล์ปารีส
      c.strokeStyle = "#8c6239";
      c.lineWidth = 4;
      c.strokeRect(12, 12, w - 24, h - 24);
      c.lineWidth = 1.5;
      c.strokeRect(20, 20, w - 40, h - 40);
    } else if (frame.decor === "ny-editorial") {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#09090b");
      grad.addColorStop(1, "#1f2937");
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      // เส้นกรอบนิตยสาร
      c.strokeStyle = "rgba(255,255,255,0.85)";
      c.lineWidth = 2;
      c.strokeRect(14, 14, w - 28, h - 28);
      c.fillStyle = "rgba(255,255,255,0.9)";
      c.fillRect(28, 14, w - 56, 3);
    } else if (frame.decor === "london-retro") {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#172554");
      grad.addColorStop(1, "#1e3a8a");
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      // ลายเฉียง Union Jack บางๆ
      c.strokeStyle = "rgba(255,255,255,0.08)";
      c.lineWidth = 28;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke();
      // แถบแดง-ขาว
      c.fillStyle = "#dc2626";
      c.fillRect(0, 0, w, 12);
      c.fillRect(0, h - 88, w, 10);
      c.fillStyle = "#f8fafc";
      c.fillRect(0, h - 78, w, 4);
    } else if (frame.decor === "bangkok-retro") {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#fef9c3");
      grad.addColorStop(1, "#fde68a");
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      drawPaperGrain(c, w, h, 0.03);
      // กรอบเขียว-ส้มวินเทจไทย
      c.strokeStyle = "#047857";
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.strokeStyle = "#ea580c";
      c.lineWidth = 3;
      c.strokeRect(16, 16, w - 32, h - 32);
    } else if (frame.decor === "santorini-blue") {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.55, "#e0f2fe");
      grad.addColorStop(1, "#bae6fd");
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      // คลื่นทะเลด้านล่าง
      c.fillStyle = "rgba(2, 132, 199, 0.14)";
      c.beginPath();
      c.moveTo(0, h - 90);
      for (let x = 0; x <= w; x += 24) {
        c.lineTo(x, h - 90 + Math.sin(x * 0.05) * 10);
      }
      c.lineTo(w, h);
      c.lineTo(0, h);
      c.closePath();
      c.fill();
      // กรอบเส้นโค้งฟ้าขาว
      c.strokeStyle = "#0284c7";
      c.lineWidth = 8;
      c.strokeRect(4, 4, w - 8, h - 8);
      c.strokeStyle = "#38bdf8";
      c.lineWidth = 2;
      c.strokeRect(15, 15, w - 30, h - 30);
    } else if (frame.decor === "kyoto-matcha") {
      const grad = c.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#f4f9ef");
      grad.addColorStop(1, "#dbead0");
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      drawPaperGrain(c, w, h, 0.04);
      // กรอบไม้ไผ่สีมัทฉะ
      c.strokeStyle = "#4d7c0f";
      c.lineWidth = 8;
      c.strokeRect(4, 4, w - 8, h - 8);
      c.strokeStyle = "#84cc16";
      c.lineWidth = 2;
      c.strokeRect(15, 15, w - 30, h - 30);
      // กลีบซากุระโปรยบางๆ
      for (let i = 0; i < 8; i++) {
        drawSakuraPetal(
          c,
          28 + (i % 2) * (w - 56),
          45 + i * ((h - 140) / 8),
          9,
          i * 0.9,
          "rgba(249, 168, 212, 0.72)"
        );
      }
    } else {
      c.fillStyle = frame.bg;
      c.fillRect(0, 0, w, h);
      if (frame.borderWidth > 0) {
        c.strokeStyle = frame.border;
        c.lineWidth = frame.borderWidth;
        const halfB = frame.borderWidth / 2;
        c.strokeRect(halfB, halfB, w - frame.borderWidth, h - frame.borderWidth);
      }
    }
    c.restore();
  }

  // วาดลวดลายทับด้านหน้า (หลังวางรูปถ่าย)
  function drawFrameDecor(c, w, h, frame) {
    c.save();
    if (frame.decor === "tokyo-y2k") {
      drawStar(c, 32, 34, 18, 6, "#ffffff");
      drawStar(c, w - 32, 34, 16, 5, "#f472b6");
      drawStar(c, 34, h - 42, 16, 5, "#38bdf8");
      drawStar(c, w - 34, h - 42, 18, 6, "#ffffff");
      // แถบข้อความสไตล์ Y2K
      c.fillStyle = "rgba(236, 72, 153, 0.9)";
      roundRectPath(c, w / 2 - 145, h - 56, 290, 38, 19);
      c.fill();
      c.fillStyle = "#ffffff";
      c.font = "bold 20px 'Quicksand', sans-serif";
      c.textAlign = "center";
      c.fillText(`${frame.label} • ${new Date().toLocaleDateString("th-TH")}`, w / 2, h - 30);
    } else if (frame.decor === "seoul-minimal") {
      c.fillStyle = "#57534e";
      c.font = "600 18px 'Quicksand', sans-serif";
      c.textAlign = "center";
      c.fillText(`${frame.label}  —  ${new Date().toLocaleDateString("th-TH")}`, w / 2, h - 32);
      c.font = "16px sans-serif";
      c.fillText("♡", w - 34, 34);
    } else if (frame.decor === "paris-vintage") {
      // แสตมป์มุมขวาบน
      c.save();
      c.translate(w - 58, 52);
      c.rotate(0.18);
      c.strokeStyle = "rgba(140, 98, 57, 0.55)";
      c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.stroke();
      c.fillStyle = "rgba(140, 98, 57, 0.65)";
      c.font = "bold 9px sans-serif";
      c.textAlign = "center";
      c.fillText("PARIS", 0, -2);
      c.fillText("POST", 0, 10);
      c.restore();

      c.fillStyle = "#5c3d2e";
      c.font = "italic 600 22px 'Playfair Display', serif";
      c.textAlign = "center";
      c.fillText(`${frame.label}  •  ${new Date().toLocaleDateString("th-TH")}`, w / 2, h - 30);
    } else if (frame.decor === "ny-editorial") {
      c.fillStyle = "#f9fafb";
      c.font = "bold 24px 'Playfair Display', serif";
      c.textAlign = "center";
      c.fillText(frame.label, w / 2, h - 42);
      c.font = "500 13px 'Quicksand', sans-serif";
      c.fillStyle = "rgba(249, 250, 251, 0.72)";
      c.fillText(`EDITION ${new Date().getFullYear()}  •  ${new Date().toLocaleDateString("th-TH")}  •  STUDIO NO.01`, w / 2, h - 20);
    } else if (frame.decor === "london-retro") {
      c.fillStyle = "#f8fafc";
      c.font = "bold 20px 'Quicksand', sans-serif";
      c.textAlign = "center";
      c.fillText(`🇬🇧  ${frame.label}  •  ${new Date().toLocaleDateString("th-TH")}`, w / 2, h - 32);
      c.font = "22px sans-serif";
      c.fillText("👑", w - 36, 36);
    } else if (frame.decor === "bangkok-retro") {
      c.fillStyle = "#047857";
      roundRectPath(c, w / 2 - 160, h - 58, 320, 40, 20);
      c.fill();
      c.fillStyle = "#fef08a";
      c.font = "bold 19px 'Noto Sans Thai', 'Quicksand', sans-serif";
      c.textAlign = "center";
      c.fillText(`${frame.label} • ${new Date().toLocaleDateString("th-TH")}`, w / 2, h - 32);
    } else if (frame.decor === "santorini-blue") {
      c.fillStyle = "#0369a1";
      c.font = "bold 21px 'Playfair Display', 'Quicksand', serif";
      c.textAlign = "center";
      c.fillText(`${frame.label}  •  ${new Date().toLocaleDateString("th-TH")}`, w / 2, h - 30);
      c.font = "22px sans-serif";
      c.fillText("🧿", 34, h - 30);
      c.fillText("💙", w - 36, h - 30);
    } else if (frame.decor === "kyoto-matcha") {
      c.fillStyle = "#365314";
      c.font = "bold 20px 'Quicksand', sans-serif";
      c.textAlign = "center";
      c.fillText(`${frame.label}  •  ${new Date().toLocaleDateString("th-TH")}`, w / 2, h - 32);
      // ตราประทับสีแดงสไตล์ญี่ปุ่น (Hanko)
      c.fillStyle = "#b91c1c";
      c.fillRect(w - 58, h - 58, 34, 34);
      c.fillStyle = "#fff";
      c.font = "bold 16px sans-serif";
      c.fillText("京", w - 41, h - 35);
    } else {
      // ลวดลายของ 12 กรอบเดิม
      if (frame.decor === "sprockets") {
        c.fillStyle = "#f4f4f5";
        for (let y = 18; y < h - 55; y += 44) {
          c.fillRect(6, y, 10, 22);
          c.fillRect(w - 16, y, 10, 22);
        }
      } else if (frame.decor === "dots-red" || frame.decor === "dots-pink") {
        c.fillStyle = frame.decor === "dots-red" ? "rgba(239,68,68,0.22)" : "rgba(251,113,133,0.25)";
        for (let x = 20; x < w; x += 36) {
          c.beginPath(); c.arc(x, 12, 4, 0, Math.PI * 2); c.fill();
        }
      } else if (frame.decor === "retro-stripe") {
        c.fillStyle = "#f59e0b"; c.fillRect(0, h - 82, w, 6);
        c.fillStyle = "#ea580c"; c.fillRect(0, h - 76, w, 6);
      } else if (frame.decor === "hearts") {
        c.font = "18px sans-serif";
        c.fillStyle = "rgba(236,72,153,0.35)";
        c.fillText("♡", 20, 22); c.fillText("♡", w - 34, 22);
      } else if (frame.decor === "stars-silver" || frame.decor === "sparkles") {
        c.font = "20px sans-serif";
        c.fillStyle = frame.decor === "stars-silver" ? "#64748b" : "#6366f1";
        c.fillText("✦", 18, 22); c.fillText("✧", w - 34, 22);
      } else if (frame.decor === "clouds" || frame.decor === "clouds-bunny") {
        c.font = "20px sans-serif";
        c.fillText("☁️", 16, 22);
        c.fillText(frame.decor === "clouds-bunny" ? "🐰" : "☁️", w - 42, 22);
      } else if (frame.decor === "corners") {
        c.strokeStyle = "#8c6d46"; c.lineWidth = 3;
        c.strokeRect(14, 14, w - 28, h - 28);
      }

      c.fillStyle = frame.text;
      c.font = "bold 20px 'Quicksand', -apple-system, BlinkMacSystemFont, sans-serif";
      c.textAlign = "center";
      c.fillText(`${frame.label}  •  ${new Date().toLocaleDateString("th-TH")}`, w / 2, h - 26);
    }
    c.restore();
  }

  function init() {
    const screens = {
      template: document.getElementById("screen-template"),
      camera: document.getElementById("screen-camera"),
      filter: document.getElementById("screen-filter"),
      result: document.getElementById("screen-result"),
    };

    const video = document.getElementById("video");
    const cameraErrorEl = document.getElementById("camera-error");
    const countdownEl = document.getElementById("countdown");
    const poseMessageEl = document.getElementById("pose-message");
    const flashEl = document.getElementById("flash-effect");
    const btnStartShoot = document.getElementById("btn-start-shoot");
    const btnBackTemplate = document.getElementById("btn-back-template");
    const btnSwitchCamera = document.getElementById("btn-switch-camera");

    const canvas = document.getElementById("photo-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    const btnToResult = document.getElementById("btn-to-result");

    const stickerToolbar = document.getElementById("sticker-toolbar");
    const btnStickerSmaller = document.getElementById("btn-sticker-smaller");
    const btnStickerLarger = document.getElementById("btn-sticker-larger");
    const btnStickerDuplicate = document.getElementById("btn-sticker-duplicate");
    const btnStickerDelete = document.getElementById("btn-sticker-delete");

    const frameGrid = document.getElementById("frame-grid");
    const stickerGrid = document.getElementById("sticker-grid");

    const finalPhotoImg = document.getElementById("final-photo");
    const qrStatusEl = document.getElementById("qr-status");
    const qrContainer = document.getElementById("qrcode-container");
    const btnDownload = document.getElementById("btn-download");
    const btnRetake = document.getElementById("btn-retake");

    if (video) {
      video.setAttribute("autoplay", "");
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.muted = true;
      video.playsInline = true;
    }

    function showScreen(screenName) {
      Object.values(screens).forEach((el) => {
        if (el) el.classList.add("hidden");
      });
      if (screens[screenName]) screens[screenName].classList.remove("hidden");
      window.scrollTo(0, 0);
    }

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    function isInAppBrowser() {
      const ua = navigator.userAgent || navigator.vendor || "";
      return /Line|FBAN|FBAV|Instagram|Messenger|Twitter|MicroMessenger/i.test(ua);
    }

    if (frameGrid) {
      FRAMES.forEach((f) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "frame-btn" + (f.id === currentFrame ? " active" : "");
        btn.setAttribute("data-frame", f.id);
        const badge = f.premium ? `<span class="frame-badge">PRO</span>` : "";
        btn.innerHTML = `${badge}<span class="frame-swatch" style="background:${f.swatch};"></span><span class="frame-name">${f.name}</span>`;
        btn.addEventListener("click", () => {
          document.querySelectorAll(".frame-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          currentFrame = f.id;
          drawComposite(true);
        });
        frameGrid.appendChild(btn);
      });
    }

    if (stickerGrid) {
      STICKERS.forEach((emoji) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sticker-btn";
        btn.textContent = emoji;
        btn.addEventListener("click", () => {
          if (!canvas) return;
          const newSticker = {
            id: stickerIdCounter++,
            emoji: emoji,
            x: canvas.width / 2 + (Math.random() * 60 - 30),
            y: canvas.height / 2 + (Math.random() * 60 - 30),
            size: 68,
          };
          stickers.push(newSticker);
          selectedStickerId = newSticker.id;
          updateStickerToolbar();
          drawComposite(true);
        });
        stickerGrid.appendChild(btn);
      });
    }

    document.querySelectorAll(".tab-btn").forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-tab");
        document.querySelectorAll(".tab-btn").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        ["filter", "frame", "sticker"].forEach((name) => {
          const panel = document.getElementById(`panel-${name}`);
          if (panel) panel.classList.toggle("hidden", name !== target);
        });
      });
    });

    function updateStickerToolbar() {
      if (!stickerToolbar) return;
      stickerToolbar.classList.toggle("hidden", selectedStickerId === null);
    }

    if (btnStickerSmaller) {
      btnStickerSmaller.addEventListener("click", () => {
        const s = stickers.find((item) => item.id === selectedStickerId);
        if (!s) return;
        s.size = Math.max(28, s.size - 12);
        drawComposite(true);
      });
    }

    if (btnStickerLarger) {
      btnStickerLarger.addEventListener("click", () => {
        const s = stickers.find((item) => item.id === selectedStickerId);
        if (!s) return;
        s.size = Math.min(180, s.size + 12);
        drawComposite(true);
      });
    }

    if (btnStickerDuplicate) {
      btnStickerDuplicate.addEventListener("click", () => {
        const s = stickers.find((item) => item.id === selectedStickerId);
        if (!s) return;
        const copy = {
          id: stickerIdCounter++,
          emoji: s.emoji,
          x: Math.min(canvas.width - 30, s.x + 28),
          y: Math.min(canvas.height - 30, s.y + 28),
          size: s.size,
        };
        stickers.push(copy);
        selectedStickerId = copy.id;
        updateStickerToolbar();
        drawComposite(true);
      });
    }

    if (btnStickerDelete) {
      btnStickerDelete.addEventListener("click", () => {
        if (selectedStickerId === null) return;
        stickers = stickers.filter((item) => item.id !== selectedStickerId);
        selectedStickerId = null;
        updateStickerToolbar();
        drawComposite(true);
      });
    }

    function getCanvasPoint(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height),
      };
    }

    function findStickerAt(x, y) {
      for (let i = stickers.length - 1; i >= 0; i--) {
        const s = stickers[i];
        const half = s.size * 0.6;
        if (x >= s.x - half && x <= s.x + half && y >= s.y - half && y <= s.y + half) {
          return s;
        }
      }
      return null;
    }

    function onPointerDown(e) {
      if (!canvas) return;
      const pt = getCanvasPoint(e);
      const hit = findStickerAt(pt.x, pt.y);
      if (hit) {
        if (e.cancelable) e.preventDefault();
        selectedStickerId = hit.id;
        draggingStickerId = hit.id;
        dragOffsetX = pt.x - hit.x;
        dragOffsetY = pt.y - hit.y;
      } else {
        selectedStickerId = null;
        draggingStickerId = null;
      }
      updateStickerToolbar();
      drawComposite(true);
    }

    function onPointerMove(e) {
      if (draggingStickerId === null || !canvas) return;
      if (e.cancelable) e.preventDefault();
      const pt = getCanvasPoint(e);
      const s = stickers.find((item) => item.id === draggingStickerId);
      if (!s) return;
      s.x = Math.max(0, Math.min(canvas.width, pt.x - dragOffsetX));
      s.y = Math.max(0, Math.min(canvas.height, pt.y - dragOffsetY));
      drawComposite(true);
    }

    function onPointerUp() {
      draggingStickerId = null;
    }

    if (canvas) {
      canvas.addEventListener("mousedown", onPointerDown);
      window.addEventListener("mousemove", onPointerMove);
      window.addEventListener("mouseup", onPointerUp);
      canvas.addEventListener("touchstart", onPointerDown, { passive: false });
      window.addEventListener("touchmove", onPointerMove, { passive: false });
      window.addEventListener("touchend", onPointerUp);
    }

    document.querySelectorAll(".template-card").forEach((card) => {
      card.addEventListener("click", function (e) {
        e.preventDefault();
        try {
          maxPhotos = parseInt(card.getAttribute("data-count"), 10) || 6;
          selectedLayout = card.getAttribute("data-layout") || "2x3";
          capturedPhotos = [];
          stickers = [];
          selectedStickerId = null;
          updateStickerToolbar();
          currentFilter = "normal";

          document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
          const normalBtn = document.querySelector('.filter-btn[data-filter="normal"]');
          if (normalBtn) normalBtn.classList.add("active");

          if (poseMessageEl) poseMessageEl.textContent = `แบบ ${maxPhotos} รูป — กดปุ่มเริ่มถ่ายได้เลย!`;
          if (countdownEl) countdownEl.textContent = "";
          if (btnStartShoot) btnStartShoot.disabled = false;

          showScreen("camera");
          startCamera();
        } catch (err) {
          alert("เกิดข้อผิดพลาดในการเปลี่ยนหน้า: " + err.message);
        }
      });
    });

    async function updateVideoDevices() {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
        const devices = await navigator.mediaDevices.enumerateDevices();
        videoDevices = devices.filter((d) => d.kind === "videoinput");
      } catch (err) {
        console.warn("Cannot list video devices:", err);
      }
    }

    async function startCamera(deviceId) {
      stopCamera();
      if (cameraErrorEl) cameraErrorEl.classList.add("hidden");
      if (btnStartShoot) btnStartShoot.disabled = true;

      if (isInAppBrowser()) {
        if (cameraErrorEl) {
          cameraErrorEl.innerHTML =
            "⚠️ แอปที่เปิดอยู่ไม่รองรับการเปิดกล้อง<br><br>กรุณากดเมนู <b>⋮</b> หรือ <b>...</b> มุมขวาบน<br>แล้วเลือก <b>เปิดใน Safari / Chrome</b>";
          cameraErrorEl.classList.remove("hidden");
        }
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (cameraErrorEl) {
          cameraErrorEl.innerHTML =
            "เบราว์เซอร์นี้ไม่รองรับการเปิดกล้อง<br>กรุณาเปิดผ่าน <b>Safari</b> หรือ <b>Chrome</b> (ต้องเป็นลิงก์ https://)";
          cameraErrorEl.classList.remove("hidden");
        }
        return;
      }

      const constraintsList = [];
      if (deviceId) {
        constraintsList.push({ video: { deviceId: { exact: deviceId } }, audio: false });
      } else {
        constraintsList.push({ video: { facingMode: facingMode }, audio: false });
        constraintsList.push({ video: true, audio: false });
      }

      let stream = null;
      let lastError = null;
      for (const constraints of constraintsList) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          break;
        } catch (err) {
          lastError = err;
        }
      }

      if (!stream) {
        let reason = "ไม่สามารถเปิดกล้องได้";
        if (lastError) {
          if (lastError.name === "NotAllowedError") reason = "ไม่ได้รับอนุญาตให้ใช้กล้อง (กรุณากด อนุญาต / Allow)";
          else if (lastError.name === "NotFoundError") reason = "ไม่พบกล้องหรือเว็บแคมที่เชื่อมต่อ";
          else if (lastError.name === "NotReadableError") reason = "กล้องถูกใช้งานโดยแอปอื่นอยู่";
        }
        if (cameraErrorEl) {
          cameraErrorEl.innerHTML =
            `⚠️ ${reason}<br><br>1. กดอนุญาต (Allow) การใช้กล้องในเบราว์เซอร์<br>2. ปิดแอปอื่นที่เปิดกล้องค้างไว้<br><br><button type='button' id='btn-retry-cam' style='padding:10px 18px;border:none;border-radius:10px;background:#2563eb;color:#fff;font-weight:600;cursor:pointer;'>ลองเปิดกล้องอีกครั้ง</button>`;
          cameraErrorEl.classList.remove("hidden");
          const retryBtn = document.getElementById("btn-retry-cam");
          if (retryBtn) retryBtn.addEventListener("click", () => startCamera(deviceId));
        }
        return;
      }

      cameraStream = stream;
      video.srcObject = stream;
      video.classList.toggle("mirror", facingMode === "user");
      try { await video.play(); } catch (err) {}
      if (btnStartShoot) btnStartShoot.disabled = false;
      updateVideoDevices();
    }

    function stopCamera() {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
        cameraStream = null;
      }
    }

    if (btnSwitchCamera) {
      btnSwitchCamera.addEventListener("click", async () => {
        await updateVideoDevices();
        if (videoDevices.length > 1) {
          currentDeviceIndex = (currentDeviceIndex + 1) % videoDevices.length;
          const nextDevice = videoDevices[currentDeviceIndex];
          facingMode = facingMode === "user" ? "environment" : "user";
          await startCamera(nextDevice.deviceId);
          if (poseMessageEl && nextDevice.label) poseMessageEl.textContent = `กำลังใช้: ${nextDevice.label}`;
        } else {
          facingMode = facingMode === "user" ? "environment" : "user";
          await startCamera();
        }
      });
    }

    if (btnBackTemplate) {
      btnBackTemplate.addEventListener("click", () => {
        stopCamera();
        showScreen("template");
      });
    }

    if (btnStartShoot) {
      btnStartShoot.addEventListener("click", async () => {
        if (!video.videoWidth || !video.videoHeight) {
          alert("กำลังโหลดภาพจากกล้อง กรุณารอสักครู่แล้วกดใหม่ครับ");
          return;
        }
        btnStartShoot.disabled = true;
        if (btnBackTemplate) btnBackTemplate.disabled = true;
        if (btnSwitchCamera) btnSwitchCamera.disabled = true;
        capturedPhotos = [];

        for (let i = 1; i <= maxPhotos; i++) {
          if (poseMessageEl) poseMessageEl.textContent = `กำลังถ่ายรูปที่ ${i} / ${maxPhotos}`;
          for (let sec = 5; sec >= 1; sec--) {
            if (countdownEl) countdownEl.textContent = sec;
            await sleep(1000);
          }
          if (countdownEl) countdownEl.textContent = "";
          triggerFlash();
          captureFrame();
          if (i < maxPhotos) {
            if (poseMessageEl) poseMessageEl.textContent = "แชะ! เปลี่ยนท่าเลย!";
            await sleep(2000);
          }
        }

        if (poseMessageEl) poseMessageEl.textContent = "ถ่ายครบแล้ว! กำลังรวมรูป...";
        await sleep(500);
        stopCamera();
        if (btnBackTemplate) btnBackTemplate.disabled = false;
        if (btnSwitchCamera) btnSwitchCamera.disabled = false;
        drawComposite(true);
        showScreen("filter");
      });
    }

    function triggerFlash() {
      if (!flashEl) return;
      flashEl.style.opacity = "1";
      setTimeout(() => { flashEl.style.opacity = "0"; }, 200);
    }

    function captureFrame() {
      const targetW = 480, targetH = 360;
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = targetW;
      tempCanvas.height = targetH;
      const tCtx = tempCanvas.getContext("2d");

      const vw = video.videoWidth, vh = video.videoHeight;
      const videoRatio = vw / vh, targetRatio = targetW / targetH;
      let sx = 0, sy = 0, sw = vw, sh = vh;
      if (videoRatio > targetRatio) {
        sw = vh * targetRatio;
        sx = (vw - sw) / 2;
      } else {
        sh = vw / targetRatio;
        sy = (vh - sh) / 2;
      }

      if (facingMode === "user") {
        tCtx.translate(targetW, 0);
        tCtx.scale(-1, 1);
      }
      tCtx.drawImage(video, sx, sy, sw, sh, 0, 0, targetW, targetH);
      capturedPhotos.push(tempCanvas);
    }

    function applyPixelFilter(targetCtx, x, y, w, h, filterName) {
      if (filterName === "normal") return;
      const imgData = targetCtx.getImageData(x, y, w, h);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        if (filterName === "bw") {
          const avg = 0.299 * r + 0.587 * g + 0.114 * b;
          d[i] = d[i + 1] = d[i + 2] = avg;
        } else if (filterName === "vintage") {
          d[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
          d[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
          d[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
        } else if (filterName === "cool") {
          d[i] = Math.max(0, r * 0.92);
          d[i + 1] = Math.min(255, g * 1.02 + 5);
          d[i + 2] = Math.min(255, b * 1.15 + 18);
        } else if (filterName === "bright") {
          d[i] = Math.min(255, r * 1.12 + 12);
          d[i + 1] = Math.min(255, g * 1.12 + 12);
          d[i + 2] = Math.min(255, b * 1.12 + 12);
        }
      }
      targetCtx.putImageData(imgData, x, y);
    }

    function drawComposite(showSelection = true) {
      if (!canvas || !ctx) return;
      const frame = FRAMES.find((f) => f.id === currentFrame) || FRAMES[0];
      const padding = 34, gap = 18, footerHeight = 82, photoW = 480, photoH = 360;
      const cols = selectedLayout === "2x3" ? 2 : 1;
      const rows = 3;

      canvas.width = padding * 2 + cols * photoW + (cols - 1) * gap;
      canvas.height = padding * 2 + rows * photoH + (rows - 1) * gap + footerHeight;

      // 1. วาดพื้นหลังแบบจัดเต็ม
      drawRichBackground(ctx, canvas.width, canvas.height, frame);

      // 2. วาดรูปถ่ายแต่ละช่องพร้อมเงาและมุมโค้งมน
      const cornerR = frame.premium ? 10 : 4;
      capturedPhotos.forEach((photoCanvas, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = padding + col * (photoW + gap);
        const y = padding + row * (photoH + gap);

        ctx.save();
        if (frame.premium) {
          ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
          ctx.shadowBlur = 12;
          ctx.shadowOffsetY = 4;
          ctx.fillStyle = "#ffffff";
          roundRectPath(ctx, x - 3, y - 3, photoW + 6, photoH + 6, cornerR + 2);
          ctx.fill();
        }
        ctx.restore();

        ctx.save();
        roundRectPath(ctx, x, y, photoW, photoH, cornerR);
        ctx.clip();
        ctx.drawImage(photoCanvas, x, y, photoW, photoH);
        applyPixelFilter(ctx, x, y, photoW, photoH, currentFilter);
        ctx.restore();
      });

      // 3. วาดของตกแต่งเวกเตอร์และข้อความด้านล่าง
      drawFrameDecor(ctx, canvas.width, canvas.height, frame);

      // 4. วาดสติ๊กเกอร์ที่ผู้ใช้ลากวาง
      stickers.forEach((s) => {
        ctx.save();
        ctx.font = `${s.size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(s.emoji, s.x, s.y);

        if (showSelection && s.id === selectedStickerId) {
          const half = s.size * 0.58;
          ctx.strokeStyle = "#3b82f6";
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(s.x - half, s.y - half, half * 2, half * 2);
        }
        ctx.restore();
      });
    }

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.getAttribute("data-filter") || "normal";
        drawComposite(true);
      });
    });

    if (btnToResult) {
      btnToResult.addEventListener("click", async () => {
        if (!canvas) return;
        drawComposite(false);
        const dataUrl = canvas.toDataURL("image/png");
        if (finalPhotoImg) finalPhotoImg.src = dataUrl;
        showScreen("result");
        await generateQRCode();
      });
    }

    async function generateQRCode() {
      if (!qrContainer || !qrStatusEl) return;
      qrContainer.innerHTML = "";
      if (!IMGBB_API_KEY) {
        qrStatusEl.textContent = "กดค้างที่รูปภาพเพื่อบันทึก หรือกดปุ่มดาวน์โหลดด้านล่างได้เลย";
        return;
      }
      qrStatusEl.textContent = "กำลังอัปโหลดรูปเพื่อสร้าง QR Code...";
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      try {
        const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.85);
        const base64Image = jpegDataUrl.split(",")[1];
        const formData = new FormData();
        formData.append("image", base64Image);
        const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
          method: "POST",
          body: formData,
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        const json = await res.json();
        if (json.success && json.data && json.data.url) {
          qrStatusEl.textContent = "สแกน QR Code เพื่อเปิดและบันทึกรูปได้เลย!";
          new QRCode(qrContainer, {
            text: json.data.url,
            width: 180,
            height: 180,
            colorDark: "#1e3a8a",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.M,
          });
        } else {
          const msg = json.error && json.error.message ? json.error.message : "ไม่ทราบสาเหตุ";
          qrStatusEl.textContent = `อัปโหลดไม่สำเร็จ (${msg}) กดดาวน์โหลดด้านล่างแทนได้เลยครับ`;
        }
      } catch (err) {
        clearTimeout(timeoutId);
        qrStatusEl.textContent = err.name === "AbortError"
          ? "อัปโหลดใช้เวลานานเกินไป กดดาวน์โหลดแทนได้เลยครับ"
          : `เกิดข้อผิดพลาด: ${err.message} กดดาวน์โหลดแทนได้เลยครับ`;
      }
    }

    if (btnDownload) {
      btnDownload.addEventListener("click", () => {
        if (!canvas) return;
        const dataUrl = canvas.toDataURL("image/png");
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        if (isIOS) {
          const win = window.open();
          if (win) {
            win.document.write(
              `<title>บันทึกรูป</title><body style="margin:0;background:#0f172a;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;color:#fff;font-family:sans-serif;text-align:center;padding:16px;"><p>กดค้างที่รูปภาพแล้วเลือก "บันทึกลงแอปรูปภาพ"</p><img src="${dataUrl}" style="max-width:100%;border-radius:12px;"/></body>`
            );
            return;
          }
        }
        canvas.toBlob((blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `photobooth-${Date.now()}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }, "image/png");
      });
    }

    if (btnRetake) {
      btnRetake.addEventListener("click", () => {
        capturedPhotos = [];
        stickers = [];
        selectedStickerId = null;
        updateStickerToolbar();
        if (qrContainer) qrContainer.innerHTML = "";
        showScreen("template");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
