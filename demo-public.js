(function () {
  "use strict";
  const store = window.AnanthaStore, data = store.read(), settings = data.settings;
  const q = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (en, te, tag = "span", attr = "") => "<" + tag + (attr ? " " + attr : "") + ' data-te="' + esc(te || en) + '">' + esc(en) + "</" + tag + ">";
  const cleanPhoto = p => store.photos.includes(p) ? p : "studio";
  const photo = (key, alt, imageUrl = "") => {
    const resolved = store.normalizeImageUrl(imageUrl);
    return '<div class="photo ' + cleanPhoto(key) + (resolved ? " custom uploaded-photo" : "") + '" role="img" aria-label="' + esc(alt) + '">'
      + (resolved ? '<img src="' + esc(resolved) + '" alt="" loading="lazy" decoding="async">' : "") + "</div>";
  };
  const link = (key, en, te, cls, extraQuery = "") => '<a class="' + cls + '" href="contact.html?service=' + encodeURIComponent(key) + extraQuery + '" data-te="' + esc(te) + '">' + esc(en) + "</a>";
  const visible = arr => (arr || []).filter(x => x.active);
  const page = location.pathname.split("/").pop() || "index.html";
  window.STUDIO_CONFIG = { ...window.STUDIO_CONFIG, whatsappNumber: settings.whatsapp || "", instagram: store.safeURL(settings.instagram), studioLocation: settings.location, studioName: settings.studioName };

  all(".service-grid").forEach(el => {
    let rows = visible(data.services);
    if (page === "index.html") rows = rows.slice(0, 3);
    el.innerHTML = rows.length ? rows.map(s =>
      '<article class="service-card"><div class="image-shell">' + photo(s.photo, s.name + " sample photograph", s.imageUrl || s.image)
      + '</div><div class="service-body">' + t(s.name, s.nameTe, "h3") + t(s.description, s.descriptionTe, "p")
      + link(s.key, "Enquire now", "విచారణ చేయండి", "text-link arrow") + "</div></article>"
    ).join("") : t("No services currently listed.", "ప్రస్తుతం సేవలు లేవు.", "p");
  });

  const productCats = {
    frames: ["Photo frames", "ఫోటో ఫ్రేమ్స్"],
    lamination: ["Laminations", "లామినేషన్లు"],
    flex: ["Flex banners", "ఫ్లెక్స్ బ్యానర్లు"],
    albums: ["Albums", "ఆల్బమ్స్"],
    gifts: ["Gifts", "గిఫ్ట్స్"]
  };
  const productServiceKey = cat => cat === "flex" ? "Flex banners" : cat === "frames" ? "Photo frames" : cat === "lamination" ? "Photo lamination" : "Albums";
  all(".product-grid").forEach(el => {
    let rows = visible(data.products);
    if (page === "index.html") {
      const picks = ["frames", "lamination", "flex"].map(c => rows.find(r => r.category === c)).filter(Boolean);
      for (const r of rows) if (picks.length < 3 && !picks.includes(r)) picks.push(r);
      rows = picks.slice(0, 3);
    }
    el.innerHTML = rows.length ? rows.map(p => {
      const catPair = productCats[p.category] || ["Products", "ఉత్పత్తులు"];
      const priceText = store.price(p.price);
      const extraQuery = "&product=" + encodeURIComponent(p.name);
      return '<article class="product-card" data-category="' + esc(p.category || "frames") + '"><div class="image-shell">'
        + photo(p.photo, p.name + " sample photograph", p.imageUrl || p.image)
        + '</div><div class="product-body"><div class="product-top">'
        + t(catPair[0], catPair[1], "span", 'class="tag"')
        + '<span class="product-price" data-te="' + esc(priceText + " నుండి") + '">From ' + esc(priceText) + "</span></div>"
        + t(p.name, p.nameTe, "h3")
        + (p.sizes ? t(p.sizes, p.sizesTe || p.sizes, "div", 'class="product-meta"') : "")
        + t(p.description, p.descriptionTe, "p")
        + link(productServiceKey(p.category), "Enquire now", "విచారణ చేయండి", "text-link arrow", extraQuery)
        + "</div></article>";
    }).join("") : t("No products currently listed.", "ప్రస్తుతం ఉత్పత్తులు లేవు.", "p");
  });

  all(".gallery-grid").forEach(el => {
    let rows = visible(data.gallery);
    if (page === "index.html") rows = rows.slice(0, 3);
    el.innerHTML = rows.length ? rows.map(g => {
      const isVideo = g.mediaType === "video" || Boolean(g.videoUrl);
      const parsedVideo = isVideo ? store.parseVideoUrl(g.videoUrl) : null;
      const thumbUrl = store.normalizeImageUrl(g.imageUrl || g.image) || (parsedVideo && parsedVideo.thumbUrl) || "";
      return '<button type="button" class="gallery-item" data-category="' + esc(g.category) + '" data-photo="' + cleanPhoto(g.photo) + '"'
        + (thumbUrl ? ' data-image="' + esc(thumbUrl) + '"' : "")
        + (isVideo ? ' data-media-type="video"' : "")
        + (parsedVideo ? ' data-video-url="' + esc(parsedVideo.openUrl) + '"' : "")
        + ">"
        + photo(g.photo, g.name, thumbUrl)
        + (isVideo ? '<span class="media-badge" data-te="▶ వీడియో">▶ Video</span>' : "")
        + '<div class="gallery-label">' + t(g.name, g.nameTe, "strong") + '<span aria-hidden="true">↗</span></div></button>';
    }).join("") : t("No gallery items yet.", "గ్యాలరీలో ఇంకా చిత్రాలు లేవు.", "p");
  });

  all(".price-grid").forEach(el => el.innerHTML = visible(data.packages).map((s, i) =>
    '<article class="price-card ' + (i === 1 ? "featured" : "") + '">' + t("Sample package", "నమూనా ప్యాకేజీ", "div", 'class="tag"')
    + t(s.name, s.nameTe, "h3") + '<div class="price">' + store.price(s.price) + "</div><ul>"
    + String(s.features || "").split("\n").filter(Boolean).map((f, idx) => t(f, String(s.featuresTe || "").split("\n")[idx] || f, "li")).join("")
    + "</ul>" + link(data.services.some(item => item.active && item.key === s.service) ? s.service : "Other", "Enquire about package", "ప్యాకేజీ గురించి అడగండి", "btn arrow")
    + "</article>"
  ).join("") || t("No packages currently listed.", "ప్రస్తుతం ప్యాకేజీలు లేవు.", "p"));

  all(".reviews").forEach(el => el.innerHTML = visible(data.testimonials).map(r =>
    '<article class="review"><div class="stars" aria-label="Sample rating">' + "★".repeat(Math.max(1, Math.min(5, Number(r.rating) || 5))) + "</div>"
    + t(r.quote, r.quoteTe, "blockquote") + t(r.name, r.nameTe, "strong") + t("Sample testimonial", "నమూనా అభిప్రాయం", "small") + "</article>"
  ).join("") || t("No sample testimonials currently listed.", "ప్రస్తుతం నమూనా అభిప్రాయాలు లేవు.", "p"));

  const offers = visible(data.offers).filter(o => !o.expiry || o.expiry >= store.today());
  if (offers.length && (page === "index.html" || page === "packages.html")) {
    const section = document.createElement("section");
    section.className = "section compact tint";
    section.innerHTML = '<div class="wrap"><div class="section-head"><div>' + t("Special offers", "ప్రత్యేక ఆఫర్లు", "h2") + "</div>"
      + t("Illustrative offers — confirm with the studio.", "నమూనా ఆఫర్లు — స్టూడియోతో నిర్ధారించండి.", "p")
      + '</div><div class="public-offers">' + offers.map(o =>
        '<article class="offer-card"><div class="offer-value">' + esc(o.discount) + "% " + t("OFF", "తగ్గింపు") + "</div>"
        + t(o.name, o.nameTe, "h3") + t(o.description, o.descriptionTe, "p")
        + '<div class="offer-code">' + t("Code", "కోడ్") + ": <strong>" + esc(o.code || "—") + "</strong></div>"
        + (o.expiry ? t("Valid until " + o.expiry, "చెల్లుబాటు తేదీ " + o.expiry, "small") : "") + "</article>"
      ).join("") + "</div></div>";
    const target = q(".cta");
    if (target) target.before(section); else q("main").append(section);
  }

  const select = q("#service");
  if (select) {
    const activeServices = visible(data.services);
    const existingKeys = new Set(activeServices.map(s => s.key));
    const extraProductOptions = [
      ["Photo frames", "Photo frames", "ఫోటో ఫ్రేమ్స్"],
      ["Photo lamination", "Photo lamination", "ఫోటో లామినేషన్"],
      ["Flex banners", "Flex banners & custom printing", "ఫ్లెక్స్ బ్యానర్లు & కస్టమ్ ప్రింటింగ్"]
    ].filter(([key]) => !existingKeys.has(key));
    select.innerHTML = '<option value="" data-te="సేవను ఎంచుకోండి">Select a service</option>'
      + activeServices.map(s => '<option value="' + esc(s.key) + '" data-te="' + esc(s.nameTe) + '">' + esc(s.name) + "</option>").join("")
      + extraProductOptions.map(([key, en, te]) => '<option value="' + esc(key) + '" data-te="' + esc(te) + '">' + esc(en) + "</option>").join("")
      + '<option value="Other" data-te="ఇతర">Other</option>';
  }

  all(".footer-links span[data-te],.contact-info p[data-te]").forEach(el => {
    if (el.textContent.trim() === "Malikipuram, Andhra Pradesh") {
      el.textContent = settings.location;
      el.dataset.te = settings.locationTe;
    } else if (el.textContent.trim() === "Contact the studio to check dates and service availability.") {
      el.textContent = settings.hours;
      el.dataset.te = settings.hoursTe;
    }
  });

  if (settings.studioName !== window.ANANTHA_SEED.settings.studioName) {
    all(".brand-name").forEach(n => { n.textContent = settings.studioName; n.classList.add("custom-brand"); });
    all(".brand-sub").forEach(n => n.hidden = true);
    document.title = document.title.replace("Anantha Digital Studio", settings.studioName);
  }
  if (page === "index.html" && (settings.headline !== window.ANANTHA_SEED.settings.headline || settings.headlineTe !== window.ANANTHA_SEED.settings.headlineTe)) {
    const h = q(".hero-copy h1");
    if (h) { h.textContent = settings.headline; h.dataset.te = settings.headlineTe; }
  }
  const info = q(".contact-info");
  if (info) {
    const p = info.querySelectorAll(".contact-row")[2]?.querySelector("p");
    if (p && settings.whatsapp) { p.textContent = settings.whatsapp; p.dataset.te = settings.whatsapp; }
    if (settings.email) {
      const row = document.createElement("div");
      row.className = "contact-row";
      row.innerHTML = t("Email", "ఇమెయిల్", "strong") + "<p>" + esc(settings.email) + "</p>";
      info.append(row);
    }
  }
  if (!window.STUDIO_CONFIG.instagram) all(".js-instagram").forEach(el => el.hidden = true);
  if (page === "about.html") {
    const p = q(".page-hero-grid p");
    if (p) {
      p.textContent = "A thoughtful approach to photography in " + settings.location + ".";
      p.dataset.te = settings.locationTe + "లో శ్రద్ధతో ఫోటోగ్రఫీ సేవలు.";
    }
  }
  const foot = q(".footer-base");
  if (foot) {
    if (foot.firstElementChild) foot.firstElementChild.textContent = "© 2026 " + settings.studioName;
    const a = document.createElement("a");
    a.href = "admin.html";
    a.dataset.te = "డెమో అడ్మిన్";
    a.textContent = "Demo admin";
    a.className = "text-link";
    foot.append(a);
  }
})();
