(function () {
  "use strict";
  const KEY = "anantha_demo_v1";
  const clone = x => JSON.parse(JSON.stringify(x));
  const seed = () => clone(window.ANANTHA_SEED);
  const coreKeys = ["services", "gallery", "packages", "testimonials", "offers", "enquiries", "bookings"];
  const valid = s => s && s.version === 1 && coreKeys.every(k => Array.isArray(s[k])) && s.settings && typeof s.settings === "object";
  const photos = ["wedding", "bridal", "engagement", "events", "portrait", "studio", "frames", "lamination", "flex", "gifts"];
  const isImage = s => typeof s === "string" && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= 900000;
  const safeURL = s => {
    try {
      const u = new URL(String(s || "").trim());
      return u.protocol === "https:" ? u.href : "";
    } catch {
      return "";
    }
  };
  function driveId(u) {
    if (!/(^|\.)drive\.google\.com$/i.test(u.hostname)) return "";
    const byPath = u.pathname.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
    if (byPath) return byPath[1];
    return u.searchParams.get("id") || "";
  }
  function normalizeImageUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (isImage(s)) return s;
    const href = safeURL(s);
    if (!href) return "";
    const u = new URL(href);
    const id = driveId(u);
    return id ? "https://lh3.googleusercontent.com/d/" + encodeURIComponent(id) : href;
  }
  function parseVideoUrl(raw) {
    const href = safeURL(raw);
    if (!href) return null;
    const u = new URL(href);
    const host = u.hostname.toLowerCase();
    if (host === "youtu.be" || /(^|\.)youtube\.com$/.test(host) || /(^|\.)youtube-nocookie\.com$/.test(host)) {
      let id = "";
      if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
      else if (u.pathname.startsWith("/shorts/") || u.pathname.startsWith("/embed/")) id = u.pathname.split("/")[2] || "";
      else id = u.searchParams.get("v") || "";
      if (/^[A-Za-z0-9_-]{6,20}$/.test(id)) {
        return {
          kind: "iframe",
          embedUrl: "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id),
          thumbUrl: "https://i.ytimg.com/vi/" + encodeURIComponent(id) + "/hqdefault.jpg",
          openUrl: href
        };
      }
    }
    if (/(^|\.)vimeo\.com$/.test(host)) {
      const m = u.pathname.match(/\/(?:video\/)?(\d+)/);
      if (m) {
        return {
          kind: "iframe",
          embedUrl: "https://player.vimeo.com/video/" + m[1],
          thumbUrl: "",
          openUrl: href
        };
      }
    }
    const gId = driveId(u);
    if (gId) {
      return {
        kind: "iframe",
        embedUrl: "https://drive.google.com/file/d/" + encodeURIComponent(gId) + "/preview",
        thumbUrl: "https://lh3.googleusercontent.com/d/" + encodeURIComponent(gId),
        openUrl: href
      };
    }
    if (/\.(mp4|webm|ogg)$/i.test(u.pathname)) {
      return { kind: "video", src: href, thumbUrl: "", openUrl: href };
    }
    return { kind: "external", embedUrl: "", thumbUrl: "", openUrl: href };
  }
  function normalize(x) {
    const base = seed();
    const out = clone(x);
    if (!Array.isArray(out.products)) out.products = base.products;
    out.services = out.services.map(s => ({ ...s, imageUrl: s.imageUrl || (isImage(s.image) ? s.image : "") }));
    out.products = out.products.map(p => ({ ...p, imageUrl: p.imageUrl || (isImage(p.image) ? p.image : "") }));
    out.gallery = out.gallery.map(g => ({
      ...g,
      mediaType: g.mediaType === "video" ? "video" : "photo",
      imageUrl: g.imageUrl || (isImage(g.image) ? g.image : ""),
      videoUrl: g.videoUrl || ""
    }));
    return out;
  }
  let memory = normalize(seed()), persistent = true;
  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const x = JSON.parse(raw);
        if (valid(x)) memory = normalize(x);
      }
    } catch {
      persistent = false;
    }
    return clone(memory);
  }
  function write(next) {
    if (!valid(next)) throw new Error("Invalid demo data");
    const normalized = normalize(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(normalized));
      persistent = true;
    } catch (e) {
      persistent = false;
      throw new Error("Browser storage is unavailable or full. Changes were not saved.");
    }
    memory = clone(normalized);
    return clone(memory);
  }
  function reset() { return write(seed()); }
  function createId(prefix) { return prefix + "-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase(); }
  function today() { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  const price = n => "₹" + Number(n || 0).toLocaleString("en-IN");
  window.AnanthaStore = {
    read, write, reset, createId, today, photos, isImage, safeURL,
    normalizeImageUrl, parseVideoUrl, price, key: KEY, persistent: () => persistent
  };
})();
