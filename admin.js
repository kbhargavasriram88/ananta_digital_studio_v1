(function () {
  "use strict";
  const S = window.AnanthaStore, $ = id => document.getElementById(id);
  const readPref = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
  const savePref = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  let lang = readPref("anantha_language", "en") === "te" ? "te" : "en";
  let theme = readPref("anantha_theme", "light") === "dark" ? "dark" : "light";
  let state = S.read(), module = "dashboard", search = "", filter = "all", editing = null, toastTimer;
  const todayStr = S.today();
  let calYear = Number(todayStr.slice(0, 4)), calMonth = Number(todayStr.slice(5, 7)) - 1, selectedDate = todayStr;
  let session = false;
  try { session = sessionStorage.getItem("anantha_demo_login") === "1"; } catch {}

  document.addEventListener("error", e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const box = img.closest(".uploaded-photo");
    if (!box) return;
    box.classList.remove("uploaded-photo", "custom");
    img.remove();
  }, true);

  const tr = (a, b) => lang === "te" ? b : a;
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const name = r => lang === "te" ? (r.nameTe || r.name) : r.name;

  const labels = {
    dashboard: ["Dashboard", "డ్యాష్‌బోర్డ్", "⌂"],
    enquiries: ["Customer enquiries", "కస్టమర్ విచారణలు", "↪"],
    bookings: ["Bookings", "బుకింగ్స్", "▦"],
    calendar: ["Booking calendar", "బుకింగ్ క్యాలెండర్", "◫"],
    services: ["Services", "సేవలు", "◈"],
    products: ["Products & flex", "ఉత్పత్తులు & ఫ్లెక్స్", "◧"],
    packages: ["Packages & pricing", "ప్యాకేజీలు & ధరలు", "₹"],
    gallery: ["Gallery", "గ్యాలరీ", "▧"],
    testimonials: ["Testimonials", "అభిప్రాయాలు", "❝"],
    offers: ["Offers & discounts", "ఆఫర్లు & తగ్గింపులు", "%"],
    settings: ["Website settings", "వెబ్‌సైట్ సెట్టింగ్స్", "⚙"]
  };
  const L = k => tr(...labels[k].slice(0, 2));
  const descriptions = {
    dashboard: ["Overview of bookings, enquiries and website content.", "బుకింగ్స్, విచారణలు, వెబ్‌సైట్ సమాచారం యొక్క అవలోకనం."],
    enquiries: ["Review fictional enquiries and convert them into demo bookings.", "నమూనా విచారణలను సమీక్షించి డెమో బుకింగ్స్‌గా మార్చండి."],
    bookings: ["Track upcoming events and update booking status.", "ఈవెంట్లను ట్రాక్ చేసి బుకింగ్ స్థితిని మార్చండి."],
    calendar: ["View monthly shoot schedules, spot busy dates and manage day agendas.", "నెలవారీ షూట్ షెడ్యూల్, రద్దీ తేదీలు మరియు రోజువారీ బుకింగ్‌లను చూడండి."],
    services: ["Manage website service categories and bilingual descriptions.", "వెబ్‌సైట్ సేవలను, రెండు భాషల వివరణలను నిర్వహించండి."],
    products: ["Manage photo frames, laminations, flex banners, albums and gift products.", "ఫోటో ఫ్రేమ్స్, లామినేషన్లు, ఫ్లెక్స్ బ్యానర్లు, ఆల్బమ్స్ మరియు గిఫ్ట్‌లను నిర్వహించండి."],
    packages: ["Edit illustrative package prices and inclusions.", "నమూనా ప్యాకేజీ ధరలు, సేవలను మార్చండి."],
    gallery: ["Manage public gallery photos and video links without heavy file storage.", "భారీ ఫైల్ స్టోరేజ్ లేకుండా గ్యాలరీ ఫోటోలు మరియు వీడియో లింక్‌లను నిర్వహించండి."],
    testimonials: ["Manage clearly labelled illustrative testimonials.", "నమూనా అభిప్రాయాలను నిర్వహించండి."],
    offers: ["Set demo coupon codes, discount percentages and expiry dates.", "డెమో కూపన్ కోడ్‌లు, తగ్గింపులు, గడువును సెట్ చేయండి."],
    settings: ["Change public website details and manage this browser's demo data.", "ప్రజా వెబ్‌సైట్ వివరాలు, ఈ బ్రౌజర్ డెమో డేటాను నిర్వహించండి."]
  };

  const galleryCats = {
    wedding: ["Weddings", "వివాహాలు"],
    engagement: ["Engagement", "నిశ్చితార్థం"],
    events: ["Events", "వేడుకలు"],
    portrait: ["Portraits", "పోర్ట్రెయిట్‌లు"],
    studio: ["Studio", "స్టూడియో"],
    videos: ["Videos", "వీడియోలు"]
  };
  const productCats = {
    frames: ["Photo frames", "ఫోటో ఫ్రేమ్స్"],
    lamination: ["Laminations", "లామినేషన్లు"],
    flex: ["Flex banners", "ఫ్లెక్స్ బ్యానర్లు"],
    albums: ["Albums", "ఆల్బమ్స్"],
    gifts: ["Gifts", "గిఫ్ట్స్"]
  };
  const catName = (k, cat) => {
    const map = k === "products" ? productCats : galleryCats;
    const pair = map[cat];
    return pair ? tr(...pair) : (cat || "—");
  };

  const statusTe = {
    New: "కొత్తది", Contacted: "సంప్రదించారు", Converted: "బుకింగ్‌గా మార్చారు", Closed: "ముగిసింది",
    Pending: "పెండింగ్", Confirmed: "నిర్ధారిత", Completed: "పూర్తయింది", Cancelled: "రద్దు",
    Published: "ప్రచురితం", Hidden: "దాచబడింది", Expired: "గడువు ముగిసింది"
  };
  const statusName = s => tr(s, statusTe[s] || s);
  const colors = { New: "blue", Contacted: "amber", Converted: "green", Closed: "", Pending: "amber", Confirmed: "green", Completed: "blue", Cancelled: "red", Published: "green", Hidden: "", Expired: "red" };
  const statuses = k => k === "enquiries" ? ["New", "Contacted", "Converted", "Closed"] : k === "bookings" ? ["Pending", "Confirmed", "Completed", "Cancelled"] : k === "offers" ? ["Published", "Hidden", "Expired"] : ["Published", "Hidden"];
  function status(r, k) { return k === "enquiries" || k === "bookings" ? r.status : k === "offers" && r.active && r.expiry && r.expiry < S.today() ? "Expired" : r.active ? "Published" : "Hidden"; }
  const pill = (r, k) => '<span class="status-pill ' + (colors[status(r, k)] || "") + '">' + E(statusName(status(r, k))) + "</span>";
  const formatDate = d => d || "—";

  function applyPrefs() {
    document.documentElement.lang = lang;
    document.body.lang = lang;
    document.documentElement.dataset.theme = theme;
    savePref("anantha_language", lang);
    savePref("anantha_theme", theme);
    ["login-language", "admin-language"].forEach(id => {
      const el = $(id);
      if (!el) return;
      el.textContent = lang === "en" ? "తెలుగు" : "EN";
      el.title = tr("Switch language", "భాష మార్చండి");
      el.setAttribute("aria-label", el.title);
    });
    ["login-theme", "admin-theme"].forEach(id => {
      const el = $(id);
      if (!el) return;
      el.textContent = theme === "dark" ? "☀" : "☾";
      el.title = tr("Switch theme", "థీమ్ మార్చండి");
      el.setAttribute("aria-label", el.title);
    });
    const closeEd = $("close-editor");
    if (closeEd) closeEd.setAttribute("aria-label", tr("Close dialog", "డైలాగ్ మూసివేయండి"));
  }
  function showToast(msg) {
    $("toast").textContent = msg;
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").hidden = true, 3500);
  }
  function save(next) {
    try { state = S.write(next); return true; }
    catch (e) { showToast(tr(e.message, "బ్రౌజర్ నిల్వ అందుబాటులో లేదు లేదా నిండింది. మార్పులు సేవ్ కాలేదు.")); return false; }
  }
  function refresh() { state = S.read(); }

  function loginRender() {
    $("login-brand-sub").textContent = tr("Digital Studio", "డిజిటల్ స్టూడియో");
    $("login-caption-text").textContent = tr("Photography & cinematic films", "ఫోటోగ్రఫీ & సినిమాటిక్ ఫిల్మ్స్");
    $("login-title").textContent = tr("Welcome to Studio Admin", "స్టూడియో అడ్మిన్‌కు స్వాగతం");
    $("login-subtitle").textContent = tr("Sign in to explore the local management demo.", "స్థానిక నిర్వహణ డెమో కోసం లాగిన్ అవ్వండి.");
    $("email-label").textContent = tr("Demo email", "డెమో ఇమెయిల్");
    $("pass-label").textContent = tr("Demo password", "డెమో పాస్‌వర్డ్");
    $("login-submit").textContent = tr("Enter demo workspace", "డెమో వర్క్‌స్పేస్‌లోకి వెళ్లండి");
    $("login-back").textContent = tr("← Back to website", "← వెబ్‌సైట్‌కు తిరిగి");
    $("demo-credentials").textContent = tr("Demo credentials (not secure authentication)", "డెమో వివరాలు (సురక్షిత ప్రామాణీకరణ కాదు)") + "\nEmail: demo@anantha.test\nPassword: StudioDemo123!";
  }

  function sidebar() {
    const groups = [
      [tr("Overview", "అవలోకనం"), ["dashboard"]],
      [tr("Operations", "కార్యకలాపాలు"), ["enquiries", "bookings", "calendar"]],
      [tr("Website content", "వెబ్‌సైట్ కంటెంట్"), ["services", "products", "packages", "gallery", "testimonials", "offers"]],
      [tr("Configuration", "సెట్టింగ్స్"), ["settings"]]
    ];
    $("sidebar-nav").innerHTML = groups.map(([title, keys]) =>
      '<div class="nav-group">' + E(title) + "</div>"
      + keys.map(k => '<a href="#' + k + '" class="side-link ' + (module === k ? "active" : "") + '" ' + (module === k ? 'aria-current="page"' : "") + '><span class="nav-icon" aria-hidden="true">' + labels[k][2] + "</span>" + E(L(k)) + "</a>").join("")
    ).join("");
    $("sidebar-brand-sub").textContent = tr("Studio admin", "స్టూడియో అడ్మిన్");
    $("local-mode").textContent = tr("Local demo • browser storage", "స్థానిక డెమో • బ్రౌజర్ నిల్వ");
    $("public-link").textContent = tr("↗ View public website", "↗ వెబ్‌సైట్ చూడండి");
    $("logout").textContent = tr("↪ Sign out", "↪ లాగ్ అవుట్");
    $("admin-avatar").title = tr("Demo admin", "డెమో అడ్మిన్");
    $("sidebar").setAttribute("aria-label", tr("Admin navigation", "అడ్మిన్ నావిగేషన్"));
    $("sidebar-nav").setAttribute("aria-label", tr("Admin pages", "అడ్మిన్ పేజీలు"));
    $("sidebar-toggle").setAttribute("aria-label", tr("Open admin navigation", "అడ్మిన్ నావిగేషన్ తెరవండి"));
    $("sidebar-close").setAttribute("aria-label", tr("Close navigation", "నావిగేషన్ మూసివేయండి"));
    $("breadcrumb").textContent = tr("Studio admin", "స్టూడియో అడ్మిన్") + " / " + L(module);
  }

  function head(k, button = "") { return '<div class="admin-heading"><div><h1>' + E(L(k)) + "</h1><p>" + E(tr(...descriptions[k])) + "</p></div>" + button + "</div>"; }
  function banner() { return '<div class="notice-admin"><strong>' + E(tr("Demo only", "డెమో మాత్రమే")) + "</strong><span>" + E(tr("Data is stored on this browser, not on a server. Use fictional records only; there is no secure login or live customer access.", "డేటా ఈ బ్రౌజర్‌లో మాత్రమే ఉంటుంది. నమూనా వివరాలే వాడండి; సురక్షిత లాగిన్ లేదా లైవ్ కస్టమర్ యాక్సెస్ లేదు.")) + "</span></div>"; }
  const btn = (text, action, cls = "btn") => '<button type="button" class="' + cls + '" data-action="' + action + '">' + E(text) + "</button>";
  function tableRegion(label) { return '<div class="table-scroll" tabindex="0" role="region" aria-label="' + E(label) + '">'; }

  function dashboard() {
    const activeBookings = state.bookings.filter(r => ["Pending", "Confirmed"].includes(r.status)).length;
    const newEnq = state.enquiries.filter(r => r.status === "New").length;
    const publishedProducts = (state.products || []).filter(r => r.active).length;
    const mediaCount = state.gallery.filter(r => r.active).length;
    const stats = [
      [tr("New enquiries", "కొత్త విచారణలు"), newEnq, tr("Needs attention", "సమీక్ష అవసరం"), "↪"],
      [tr("Active bookings", "యాక్టివ్ బుకింగ్స్"), activeBookings, tr("Pending & confirmed", "పెండింగ్ & నిర్ధారిత"), "▦"],
      [tr("Published products", "ప్రచురిత ఉత్పత్తులు"), publishedProducts, tr("Frames, lamination & flex", "ఫ్రేమ్స్, లామినేషన్ & ఫ్లెక్స్"), "◧"],
      [tr("Gallery items", "గ్యాలరీ అంశాలు"), mediaCount, tr("Photos & video links", "ఫోటోలు & వీడియో లింక్స్"), "▧"]
    ];
    const latest = state.enquiries.slice(0, 5);
    return head("dashboard", '<a href="index.html" target="_blank" rel="noopener" class="btn secondary">' + E(tr("View website ↗", "వెబ్‌సైట్ చూడండి ↗")) + "</a>")
      + banner()
      + '<div class="stats-grid">' + stats.map(([label, n, foot, symbol]) =>
        '<article class="stat-card"><div class="stat-top">' + E(label) + '<span class="stat-symbol">' + symbol + '</span></div><div class="stat-number">' + n + '</div><div class="stat-foot">' + E(foot) + "</div></article>"
      ).join("") + "</div>"
      + '<div class="dashboard-grid"><section class="panel"><div class="panel-head"><h2>' + E(tr("Recent enquiries", "ఇటీవలి విచారణలు")) + '</h2><a href="#enquiries">' + E(tr("View all ↗", "అన్నీ చూడండి ↗")) + "</a></div>"
      + (latest.length ? tableRegion(tr("Recent enquiries", "ఇటీవలి విచారణలు")) + '<table class="admin-table"><thead><tr><th scope="col">' + E(tr("Customer", "కస్టమర్")) + '</th><th scope="col">' + E(tr("Service", "సేవ")) + '</th><th scope="col">' + E(tr("Status", "స్థితి")) + "</th></tr></thead><tbody>" + latest.map(r => "<tr><td><strong>" + E(r.name) + "</strong><small>" + E(r.id) + "</small></td><td>" + E(r.service) + "</td><td>" + pill(r, "enquiries") + "</td></tr>").join("") + "</tbody></table></div>"
        : '<div class="empty">' + E(tr("No enquiries yet. Try the website form or add a fictional record.", "ఇంకా విచారణలు లేవు. వెబ్‌సైట్ ఫారం ప్రయత్నించండి లేదా నమూనా వివరాలు జోడించండి.")) + "</div>")
      + '</section><section class="panel"><div class="panel-head"><h2>' + E(tr("Booking status", "బుకింగ్ స్థితి")) + '</h2><a href="#calendar">' + E(tr("Open calendar ↗", "క్యాలెండర్ చూడండి ↗")) + '</a></div><div class="panel-body">'
      + statuses("bookings").map(s => {
        const n = state.bookings.filter(r => r.status === s).length;
        return '<div class="status-row"><span>' + E(statusName(s)) + '</span><div class="track"><span style="width:' + (state.bookings.length ? n / state.bookings.length * 100 : 0) + '%"></span></div><strong>' + n + "</strong></div>";
      }).join("")
      + '</div></section></div><section class="panel"><div class="panel-head"><h2>' + E(tr("Quick access", "త్వరిత యాక్సెస్")) + '</h2></div><div class="panel-body quick-grid">'
      + ["calendar", "services", "products", "packages", "gallery", "settings"].map(k => '<a href="#' + k + '">' + E(L(k)) + "<span>" + E(tr("Manage ↗", "నిర్వహించండి ↗")) + "</span></a>").join("")
      + "</div></section>";
  }

  function photo(r) {
    const key = S.photos.includes(r.photo) ? r.photo : "studio";
    const parsedVideo = r.mediaType === "video" && r.videoUrl ? S.parseVideoUrl(r.videoUrl) : null;
    const resolved = S.normalizeImageUrl(r.imageUrl || r.image) || (parsedVideo && parsedVideo.thumbUrl) || "";
    return '<div class="photo ' + key + (resolved ? " custom uploaded-photo" : "") + '" role="img" aria-label="' + E(name(r)) + '">'
      + (resolved ? '<img src="' + E(resolved) + '" alt="" loading="lazy" decoding="async">' : "") + "</div>";
  }
  const rowButton = (r, action, label, cls = "", targetMod = "") =>
    '<button type="button" class="row-btn ' + cls + '" data-action="' + action + '" data-id="' + E(r.id) + '"' + (targetMod ? ' data-module="' + E(targetMod) + '"' : "") + ">" + E(label) + "</button>";
  function rowActions(r, k, includeTarget = false) {
    const modAttr = includeTarget ? k : "";
    return '<div class="actions-cell">'
      + rowButton(r, "edit", tr("Edit", "సవరించు"), "", modAttr)
      + (k === "enquiries" && r.status !== "Converted" && !state.bookings.some(b => b.enquiryId === r.id) ? rowButton(r, "convert", tr("Convert", "బుకింగ్ చేయండి")) : "")
      + rowButton(r, "delete", tr("Delete", "తొలగించు"), "delete", modAttr)
      + "</div>";
  }

  const tableHeaders = {
    enquiries: [["Customer", "కస్టమర్"], ["Service", "సేవ"], ["Event date", "తేదీ"], ["Status", "స్థితి"]],
    bookings: [["Booking / customer", "బుకింగ్ / కస్టమర్"], ["Service", "సేవ"], ["Event date", "తేదీ"], ["Status", "స్థితి"]],
    services: [["Service", "సేవ"], ["Description", "వివరణ"], ["Visibility", "ప్రచురణ"]],
    products: [["Product", "ఉత్పత్తి"], ["Category & sizes", "వర్గం & సైజులు"], ["Starting price", "ప్రారంభ ధర"], ["Visibility", "ప్రచురణ"]],
    packages: [["Package", "ప్యాకేజీ"], ["Price", "ధర"], ["Service", "సేవ"], ["Visibility", "ప్రచురణ"]],
    testimonials: [["Sample client", "నమూనా కస్టమర్"], ["Review", "అభిప్రాయం"], ["Rating", "రేటింగ్"], ["Visibility", "ప్రచురణ"]],
    offers: [["Offer", "ఆఫర్"], ["Discount / code", "తగ్గింపు / కోడ్"], ["Expiry", "గడువు"], ["Visibility", "ప్రచురణ"]]
  };
  const clip = s => String(s || "").length > 120 ? String(s).slice(0, 117) + "…" : String(s || "—");
  function cells(r, k) {
    const n = "<strong>" + E(name(r) || r.name) + "</strong><small>" + E(r.id) + "</small>";
    if (k === "enquiries" || k === "bookings") return [n, E(r.service), E(formatDate(r.date)), pill(r, k)];
    if (k === "services") return ['<div class="namecell"><div class="thumb">' + photo(r) + "</div><div>" + n + "</div></div>", E(clip(tr(r.description, r.descriptionTe || r.description))), pill(r, k)];
    if (k === "products") {
      const sz = tr(r.sizes, r.sizesTe || r.sizes);
      return ['<div class="namecell"><div class="thumb">' + photo(r) + "</div><div>" + n + "</div></div>", E(catName("products", r.category)) + (sz ? "<small>" + E(sz) + "</small>" : ""), S.price(r.price), pill(r, k)];
    }
    if (k === "packages") return [n, S.price(r.price), E(r.service), pill(r, k)];
    if (k === "testimonials") return [n, E(clip(tr(r.quote, r.quoteTe || r.quote))), E(r.rating) + " / 5", pill(r, k)];
    return [n, E(r.discount) + "% · " + E(r.code), E(formatDate(r.expiry)), pill(r, k)];
  }
  function filtered() {
    const q = search.trim().toLowerCase();
    return (state[module] || []).filter(r => (filter === "all" || status(r, module) === filter) && (!q || Object.entries(r).some(([k, v]) => k !== "image" && String(v).toLowerCase().includes(q))));
  }
  function renderRows() {
    const rows = filtered();
    $("record-count").textContent = rows.length + " " + tr("records", "రికార్డులు");
    const target = $("module-rows");
    if (!rows.length) {
      target.innerHTML = '<div class="empty">' + E(tr("No matching records. Add a record or change the filter.", "సరిపోలే రికార్డులు లేవు. రికార్డును జోడించండి లేదా ఫిల్టర్ మార్చండి.")) + "</div>";
      return;
    }
    if (module === "gallery") {
      target.innerHTML = '<div class="gallery-admin-grid">' + rows.map(r => {
        const isVid = r.mediaType === "video" || Boolean(r.videoUrl);
        return '<article class="gallery-admin-card">' + (isVid ? '<span class="media-badge">' + E(tr("▶ Video", "▶ వీడియో")) + "</span>" : "")
          + photo(r) + '<div class="gallery-admin-info"><div class="namecell"><h3>' + E(name(r)) + "</h3>" + pill(r, module) + "</div><small>"
          + E(catName("gallery", r.category)) + (r.imageUrl || r.videoUrl ? " · " + E(tr("External link", "బాహ్య లింక్")) : "") + "</small>"
          + rowActions(r, module) + "</div></article>";
      }).join("") + "</div>";
      return;
    }
    target.innerHTML = tableRegion(L(module)) + '<table class="admin-table"><thead><tr>'
      + tableHeaders[module].map(l => '<th scope="col">' + E(tr(...l)) + "</th>").join("")
      + '<th scope="col">' + E(tr("Actions", "చర్యలు")) + "</th></tr></thead><tbody>"
      + rows.map(r => "<tr>" + cells(r, module).map(c => "<td>" + c + "</td>").join("") + "<td>" + rowActions(r, module) + "</td></tr>").join("")
      + "</tbody></table></div>";
  }
  function listing() {
    return head(module, btn(tr("+ Add record", "+ రికార్డు జోడించండి"), "add")) + banner()
      + '<section class="panel"><div class="toolbar"><div class="toolbar-left"><input id="search-records" type="search" aria-label="'
      + E(tr("Search records", "రికార్డులను వెతకండి")) + '" placeholder="' + E(tr("Search records…", "రికార్డులను వెతకండి…"))
      + '" value="' + E(search) + '"><select id="status-filter" aria-label="' + E(tr("Filter status", "స్థితి ఫిల్టర్"))
      + '"><option value="all">' + E(tr("All statuses", "అన్ని స్థితులు")) + "</option>"
      + statuses(module).map(s => '<option value="' + E(s) + '" ' + (filter === s ? "selected" : "") + ">" + E(statusName(s)) + "</option>").join("")
      + '</select></div><small id="record-count"></small></div><div id="module-rows"></div></section>';
  }

  const monthNames = [
    ["January", "జనవరి"], ["February", "ఫిబ్రవరి"], ["March", "మార్చి"], ["April", "ఏప్రిల్"],
    ["May", "మే"], ["June", "జూన్"], ["July", "జులై"], ["August", "ఆగస్టు"],
    ["September", "సెప్టెంబర్"], ["October", "అక్టోబర్"], ["November", "నవంబర్"], ["December", "డిసెంబర్"]
  ];
  const weekDays = [
    ["Sun", "ఆది"], ["Mon", "సోమ"], ["Tue", "మంగళ"], ["Wed", "బుధ"],
    ["Thu", "గురు"], ["Fri", "శుక్ర"], ["Sat", "శని"]
  ];
  const pad2 = n => String(n).padStart(2, "0");
  function calendarView() {
    const ym = calYear + "-" + pad2(calMonth + 1);
    const firstWeekday = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const byDate = {};
    const ensureDay = d => (byDate[d] || (byDate[d] = { bookings: [], enquiries: [] }));
    let monthBookings = 0, monthConfirmed = 0, monthPending = 0, monthEnquiries = 0;
    state.bookings.forEach(b => {
      if (!b.date) return;
      ensureDay(b.date).bookings.push(b);
      if (b.date.startsWith(ym)) {
        monthBookings++;
        if (b.status === "Confirmed") monthConfirmed++;
        if (b.status === "Pending") monthPending++;
      }
    });
    state.enquiries.forEach(e => {
      if (!e.date) return;
      ensureDay(e.date).enquiries.push(e);
      if (e.date.startsWith(ym)) monthEnquiries++;
    });
    const busyDays = Object.entries(byDate).filter(([d, v]) =>
      d.startsWith(ym) && v.bookings.filter(b => b.status === "Pending" || b.status === "Confirmed").length >= 2
    ).length;

    let cellsHtml = "";
    for (let i = 0; i < firstWeekday; i++) cellsHtml += '<div class="cal-empty" aria-hidden="true"></div>';
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = ym + "-" + pad2(day);
      const entry = byDate[dateStr] || { bookings: [], enquiries: [] };
      const activeCount = entry.bookings.filter(b => b.status === "Pending" || b.status === "Confirmed").length;
      const dots = [
        ...entry.bookings.map(b => '<span class="cal-dot ' + (colors[b.status] || "") + '" title="' + E(b.name + " · " + statusName(b.status)) + '"></span>'),
        ...entry.enquiries.map(e => '<span class="cal-dot enquiry" title="' + E(e.name + " · " + tr("Enquiry", "విచారణ")) + '"></span>')
      ];
      const shownDots = dots.slice(0, 4).join("") + (dots.length > 4 ? '<span class="cal-more">+' + (dots.length - 4) + "</span>" : "");
      const totalItems = entry.bookings.length + entry.enquiries.length;
      const cls = "cal-day" + (dateStr === todayStr ? " today" : "") + (dateStr === selectedDate ? " selected" : "");
      const aria = dateStr + " (" + totalItems + " " + tr("items", "అంశాలు") + ")";
      cellsHtml += '<button type="button" class="' + cls + '" data-action="cal-select" data-date="' + dateStr + '" aria-label="' + E(aria) + '" aria-pressed="' + (dateStr === selectedDate ? "true" : "false") + '">'
        + '<div class="cal-day-top"><span class="cal-day-num">' + day + "</span>" + (activeCount >= 2 ? '<span class="cal-busy">' + activeCount + "×</span>" : "") + "</div>"
        + (dots.length ? '<div class="cal-dots">' + shownDots + "</div>" : "")
        + "</button>";
    }

    const dayData = byDate[selectedDate] || { bookings: [], enquiries: [] };
    const agendaBookingsHtml = dayData.bookings.map(b =>
      '<article class="agenda-card"><div class="agenda-top"><div><strong>' + E(b.name) + "</strong><small>" + E(b.id) + " · " + E(b.service) + "</small></div>" + pill(b, "bookings") + "</div>"
      + '<div class="agenda-meta">' + (b.location ? "<span>" + E(tr("Location: ", "ప్రదేశం: ") + b.location) + "</span>" : "")
      + (b.phone ? "<span>" + E(tr("Contact: ", "ఫోన్: ") + b.phone) + "</span>" : "")
      + (b.notes ? "<span>" + E(b.notes) + "</span>" : "") + "</div>"
      + '<div class="agenda-controls"><select class="agenda-status-select" aria-label="' + E(tr("Update booking status", "బుకింగ్ స్థితి మార్చండి")) + '" data-action="quick-status" data-id="' + E(b.id) + '">'
      + statuses("bookings").map(s => '<option value="' + E(s) + '" ' + (b.status === s ? "selected" : "") + ">" + E(statusName(s)) + "</option>").join("")
      + "</select>" + rowActions(b, "bookings", true) + "</div></article>"
    ).join("");
    const agendaEnquiriesHtml = dayData.enquiries.map(e =>
      '<article class="agenda-card"><div class="agenda-top"><div><strong>' + E(e.name) + "</strong><small>" + E(e.id) + " · " + E(e.service) + "</small></div>" + pill(e, "enquiries") + "</div>"
      + '<div class="agenda-meta">' + (e.location ? "<span>" + E(tr("Location: ", "ప్రదేశం: ") + e.location) + "</span>" : "")
      + (e.notes ? "<span>" + E(e.notes) + "</span>" : "") + "</div>"
      + rowActions(e, "enquiries", true) + "</article>"
    ).join("");

    const monthTitle = tr(...monthNames[calMonth]) + " " + calYear;
    const hasUpcoming = state.bookings.some(b => b.date && b.date >= todayStr && ["Pending", "Confirmed"].includes(b.status));
    return head("calendar", btn(tr("+ Add booking", "+ బుకింగ్ జోడించండి"), "cal-add-booking"))
      + banner()
      + '<div class="calendar-layout">'
      + '<section class="panel"><div class="cal-header"><div class="cal-nav">'
      + '<button type="button" class="btn secondary" data-action="cal-prev" aria-label="' + E(tr("Previous month", "గత నెల")) + '">‹</button>'
      + "<h2>" + E(monthTitle) + "</h2>"
      + '<button type="button" class="btn secondary" data-action="cal-next" aria-label="' + E(tr("Next month", "తరువాతి నెల")) + '">›</button>'
      + '</div><div class="cal-nav">'
      + '<button type="button" class="btn secondary" data-action="cal-today">' + E(tr("Today", "నేడు")) + "</button>"
      + (hasUpcoming ? '<button type="button" class="btn secondary" data-action="cal-next-booking">' + E(tr("Next booking", "తదుపరి బుకింగ్")) + "</button>" : "")
      + "</div></div>"
      + '<div class="cal-summary">'
      + "<span>" + E(tr("Bookings: ", "బుకింగ్స్: ")) + "<strong>" + monthBookings + "</strong></span>"
      + "<span>" + E(tr("Confirmed: ", "నిర్ధారిత: ")) + "<strong>" + monthConfirmed + "</strong></span>"
      + "<span>" + E(tr("Pending: ", "పెండింగ్: ")) + "<strong>" + monthPending + "</strong></span>"
      + "<span>" + E(tr("Enquiries: ", "విచారణలు: ")) + "<strong>" + monthEnquiries + "</strong></span>"
      + (busyDays ? '<span class="cal-warn">' + E(tr(busyDays + " multi-booking day(s)", busyDays + " రద్దీ రోజు(లు)")) + "</span>" : "")
      + "</div>"
      + '<div class="cal-weekdays">' + weekDays.map(w => "<span>" + E(tr(...w)) + "</span>").join("") + "</div>"
      + '<div class="cal-grid">' + cellsHtml + "</div>"
      + '<div class="cal-legend">'
      + '<span><i class="cal-dot green"></i>' + E(statusName("Confirmed")) + "</span>"
      + '<span><i class="cal-dot amber"></i>' + E(statusName("Pending")) + "</span>"
      + '<span><i class="cal-dot blue"></i>' + E(statusName("Completed")) + "</span>"
      + '<span><i class="cal-dot enquiry"></i>' + E(tr("Enquiry", "విచారణ")) + "</span>"
      + "</div></section>"
      + '<section class="panel cal-agenda"><div class="panel-head"><div><h2>' + E(selectedDate) + "</h2><small>"
      + E(dayData.bookings.length + " " + tr("bookings", "బుకింగ్స్") + " · " + dayData.enquiries.length + " " + tr("enquiries", "విచారణలు"))
      + "</small></div>" + btn(tr("+ Book this date", "+ ఈ తేదీలో బుక్"), "cal-add-booking", "btn secondary") + '</div><div class="panel-body">'
      + ((dayData.bookings.length || dayData.enquiries.length)
        ? '<div class="agenda-list">'
          + (dayData.bookings.length ? '<div class="agenda-section-title">' + E(tr("Bookings", "బుకింగ్స్")) + "</div>" + agendaBookingsHtml : "")
          + (dayData.enquiries.length ? '<div class="agenda-section-title">' + E(tr("Enquiries", "విచారణలు")) + "</div>" + agendaEnquiriesHtml : "")
          + "</div>"
        : '<div class="empty">' + E(tr("No bookings or enquiries on this date.", "ఈ తేదీలో బుకింగ్స్ లేదా విచారణలు లేవు.")) + "</div>")
      + "</div></section></div>";
  }

  const f = (key, en, te, type = "text", extra = {}) => ({ key, label: [en, te], type, ...extra });
  const nameFields = [f("name", "Name (English)", "పేరు (ఇంగ్లీష్)"), f("nameTe", "Name (Telugu)", "పేరు (తెలుగు)")];
  const photoField = f("photo", "Fallback sample photo", "నమూనా చిత్రం", "select", { options: S.photos.map(k => [k, k]) });
  const imageUrlField = f("imageUrl", "External photo link (optional)", "బాహ్య ఫోటో లింక్ (ఐచ్ఛికం)", "url", {
    full: true,
    required: false,
    placeholder: "https://...",
    hint: ["Paste an HTTPS image URL or public Google Drive share link to save storage.", "స్టోరేజ్ ఆదా కోసం HTTPS ఫోటో లింక్ లేదా పబ్లిక్ Google Drive లింక్ ఇవ్వండి."]
  });
  const videoUrlField = f("videoUrl", "Video link (YouTube / Vimeo / Drive / MP4 / Instagram)", "వీడియో లింక్ (YouTube / Vimeo / Drive / MP4 / Instagram)", "url", {
    full: true,
    required: false,
    placeholder: "https://...",
    hint: ["Paste an HTTPS video link (required for Video items). Plays inside the website lightbox.", "HTTPS వీడియో లింక్ ఇవ్వండి (వీడియోలకు అవసరం). వెబ్‌సైట్ లైట్‌బాక్స్‌లో ప్లే అవుతుంది."]
  });
  const descFields = [f("description", "Description (English)", "వివరణ (ఇంగ్లీష్)", "textarea", { full: true }), f("descriptionTe", "Description (Telugu)", "వివరణ (తెలుగు)", "textarea", { full: true })];
  const activeField = f("active", "Published on website", "వెబ్‌సైట్‌లో ప్రచురించండి", "checkbox", { full: true });
  const serviceOptions = () => [...new Set([...state.services.map(s => s.key), "Other"])].map(s => [s, state.services.find(x => x.key === s) ? name(state.services.find(x => x.key === s)) : tr("Other", "ఇతర")]);

  function schema(k) {
    if (k === "services") return [...nameFields, ...descFields, photoField, imageUrlField, activeField];
    if (k === "products") {
      return [
        ...nameFields,
        f("category", "Category", "వర్గం", "select", { options: Object.entries(productCats).map(([val, pair]) => [val, tr(...pair)]) }),
        f("price", "Starting price (INR)", "ప్రారంభ ధర (రూ.)", "number", { min: 0, max: 10000000 }),
        f("sizes", "Sizes / variants (English)", "సైజులు / రకాలు (ఇంగ్లీష్)", "text", { required: false }),
        f("sizesTe", "Sizes / variants (Telugu)", "సైజులు / రకాలు (తెలుగు)", "text", { required: false }),
        ...descFields,
        photoField,
        imageUrlField,
        activeField
      ];
    }
    if (k === "packages") return [...nameFields, f("price", "Sample price (INR)", "నమూనా ధర (రూ.)", "number", { min: 0, max: 10000000 }), f("service", "Service", "సేవ", "select", { options: serviceOptions() }), f("features", "Includes (English, one per line)", "సేవలు (ఇంగ్లీష్, ఒక్కో లైన్)", "textarea", { full: true }), f("featuresTe", "Includes (Telugu, one per line)", "సేవలు (తెలుగు, ఒక్కో లైన్)", "textarea", { full: true }), activeField];
    if (k === "gallery") {
      return [
        ...nameFields,
        f("mediaType", "Media type", "మీడియా రకం", "select", { options: [["photo", tr("Photo", "ఫోటో")], ["video", tr("Video", "వీడియో")]] }),
        f("category", "Category", "వర్గం", "select", { options: Object.entries(galleryCats).map(([val, pair]) => [val, tr(...pair)]) }),
        photoField,
        imageUrlField,
        videoUrlField,
        activeField
      ];
    }
    if (k === "testimonials") return [...nameFields, f("quote", "Sample testimonial (English)", "నమూనా అభిప్రాయం (ఇంగ్లీష్)", "textarea", { full: true }), f("quoteTe", "Sample testimonial (Telugu)", "నమూనా అభిప్రాయం (తెలుగు)", "textarea", { full: true }), f("rating", "Rating (1–5)", "రేటింగ్ (1–5)", "number", { min: 1, max: 5 }), activeField];
    if (k === "offers") return [...nameFields, ...descFields, f("discount", "Discount (%)", "తగ్గింపు (%)", "number", { min: 1, max: 100 }), f("code", "Demo coupon code", "డెమో కూపన్ కోడ్"), f("expiry", "Expiry date (optional)", "గడువు తేదీ (ఐచ్ఛికం)", "date", { required: false }), activeField];
    return [f("name", "Fictional customer name", "నమూనా కస్టమర్ పేరు"), f("phone", "Fictional contact (optional)", "నమూనా సంప్రదింపు (ఐచ్ఛికం)", "tel", { required: false }), f("service", "Service / package", "సేవ / ప్యాకేజీ"), f("date", "Event date", "ఈవెంట్ తేదీ", "date", { required: k === "bookings" }), f("location", "Location (optional)", "ప్రదేశం (ఐచ్ఛికం)", "text", { required: false }), f("status", "Status", "స్థితి", "select", { options: statuses(k).map(s => [s, statusName(s)]) }), f("notes", "Notes (optional)", "గమనికలు (ఐచ్ఛికం)", "textarea", { full: true, required: false })];
  }

  const settingFields = [
    f("studioName", "Studio name", "స్టూడియో పేరు"),
    f("location", "Location (English)", "ప్రదేశం (ఇంగ్లీష్)"),
    f("locationTe", "Location (Telugu)", "ప్రదేశం (తెలుగు)"),
    f("instagram", "Instagram HTTPS link", "ఇన్‌స్టాగ్రామ్ HTTPS లింక్", "url", { required: false }),
    f("whatsapp", "Business WhatsApp (digits only)", "బిజినెస్ WhatsApp (అంకెలు మాత్రమే)", "tel", { required: false }),
    f("email", "Business email", "బిజినెస్ ఇమెయిల్", "email", { required: false }),
    f("hours", "Availability (English)", "అందుబాటు (ఇంగ్లీష్)"),
    f("hoursTe", "Availability (Telugu)", "అందుబాటు (తెలుగు)"),
    f("headline", "Home headline (English)", "హోమ్ శీర్షిక (ఇంగ్లీష్)"),
    f("headlineTe", "Home headline (Telugu)", "హోమ్ శీర్షిక (తెలుగు)")
  ];

  function field(d, value) {
    const key = E(d.key), label = E(tr(...d.label)), req = d.required !== false && d.type !== "checkbox" ? "required" : "", v = E(value ?? "");
    if (d.type === "checkbox") return '<div class="field ' + (d.full ? "full" : "") + '"><label class="check-field"><input type="checkbox" name="' + key + '" ' + (value ? "checked" : "") + ">" + label + "</label></div>";
    let inner = "";
    if (d.type === "textarea") inner = '<textarea id="fld-' + key + '" name="' + key + '" ' + req + ' maxlength="1500">' + v + "</textarea>";
    else if (d.type === "select") {
      let opts = d.options;
      if (value && !opts.some(o => o[0] === value)) opts = [[value, value], ...opts];
      inner = '<select id="fld-' + key + '" name="' + key + '" ' + req + ">" + opts.map(([a, b]) => '<option value="' + E(a) + '" ' + (String(a) === String(value) ? "selected" : "") + ">" + E(b) + "</option>").join("") + "</select>";
    } else {
      inner = '<input id="fld-' + key + '" name="' + key + '" type="' + d.type + '" value="' + v + '" ' + req + (d.placeholder ? ' placeholder="' + E(d.placeholder) + '"' : "") + (d.type === "number" ? ' min="' + d.min + '" max="' + d.max + '" step="1"' : ' maxlength="500"') + ">";
    }
    const hint = d.hint ? "<small>" + E(tr(...d.hint)) + "</small>" : "";
    return '<div class="field ' + (d.full ? "full" : "") + '"><label for="fld-' + key + '">' + label + (req ? " *" : "") + "</label>" + inner + hint + "</div>";
  }

  function settings() {
    return head("settings") + banner() + '<form id="settings-form"><div class="settings-grid"><section class="panel"><div class="panel-head"><h2>' + E(tr("Business details", "బిజినెస్ వివరాలు")) + '</h2></div><div class="panel-body">'
      + settingFields.slice(0, 6).map(d => field(d, state.settings[d.key])).join("") + '</div></section><section class="panel"><div class="panel-head"><h2>' + E(tr("Website copy", "వెబ్‌సైట్ సమాచారం")) + '</h2></div><div class="panel-body">'
      + settingFields.slice(6).map(d => field(d, state.settings[d.key])).join("") + '</div></section></div><div class="settings-actions"><button class="btn" type="submit">' + E(tr("Save settings", "సెట్టింగ్స్ సేవ్ చేయండి"))
      + '</button></div></form><section class="panel"><div class="panel-head"><h2>' + E(tr("Demo data management", "డెమో డేటా నిర్వహణ")) + '</h2></div><div class="panel-body"><p>'
      + E(tr("Export a local JSON backup or restore the original demo content. Reset deletes all changes and local enquiry/booking records.", "స్థానిక JSON బ్యాకప్ ఎగుమతి చేయండి లేదా అసలు డెమో డేటా పునరుద్ధరించండి. రీసెట్ అన్ని మార్పులు, విచారణలు మరియు బుకింగ్స్ తొలగిస్తుంది."))
      + '</p><div class="settings-actions">' + btn(tr("Export JSON", "JSON ఎగుమతి"), "export", "btn secondary") + btn(tr("Reset demo data", "డెమో డేటా రీసెట్"), "reset", "btn danger") + "</div></div></section>";
  }

  function render() {
    applyPrefs();
    $("workspace").hidden = !session;
    $("login").hidden = session;
    loginRender();
    if (!session) return;
    sidebar();
    $("admin-content").innerHTML = module === "dashboard" ? dashboard() : module === "settings" ? settings() : module === "calendar" ? calendarView() : listing();
    if (!["dashboard", "settings", "calendar"].includes(module)) {
      renderRows();
      $("search-records").addEventListener("input", e => { search = e.target.value; renderRows(); });
      $("status-filter").addEventListener("change", e => { filter = e.target.value; renderRows(); });
    }
  }

  const sidebarPanel = $("sidebar");
  const sidebarToggle = $("sidebar-toggle");
  const sidebarOverlay = $("nav-overlay");
  const workspaceMain = $("workspace-main");
  const drawerLayout = window.matchMedia("(max-width: 1023px)");
  let focusAfterNavigation = false;

  function focusHeading() {
    const heading = $("admin-content").querySelector("h1");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
  }

  function closeSidebar(restoreFocus = true) {
    const wasOpen = sidebarPanel.classList.contains("open");
    sidebarPanel.classList.remove("open");
    sidebarPanel.removeAttribute("role");
    sidebarPanel.removeAttribute("aria-modal");
    sidebarOverlay.hidden = true;
    sidebarToggle.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("sidebar-locked");
    workspaceMain.inert = false;
    if (wasOpen && restoreFocus) {
      if (drawerLayout.matches) sidebarToggle.focus({ preventScroll: true });
      else focusHeading();
    }
    sidebarPanel.inert = drawerLayout.matches;
  }

  function openSidebar() {
    if (!drawerLayout.matches) return;
    sidebarPanel.inert = false;
    sidebarPanel.setAttribute("role", "dialog");
    sidebarPanel.setAttribute("aria-modal", "true");
    sidebarPanel.classList.add("open");
    sidebarOverlay.hidden = false;
    sidebarToggle.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("sidebar-locked");
    $("sidebar-close").focus({ preventScroll: true });
    workspaceMain.inert = true;
  }

  function navigate() {
    refresh();
    const k = location.hash.slice(1);
    module = Object.hasOwn(labels, k) ? k : "dashboard";
    search = "";
    filter = "all";
    const focus = focusAfterNavigation || sidebarPanel.classList.contains("open");
    focusAfterNavigation = false;
    closeSidebar();
    render();
    if (focus) {
      window.scrollTo({ top: 0, behavior: "instant" });
      focusHeading();
    }
  }

  function openEditor(id, targetModule = module, preset = null) {
    refresh();
    const record = id ? (state[targetModule] || []).find(r => r.id === id) : null;
    if (id && !record) return;
    editing = { k: targetModule, id, record };
    const defaults = {
      active: true,
      photo: targetModule === "products" ? "frames" : "studio",
      mediaType: "photo",
      category: targetModule === "products" ? "frames" : "wedding",
      rating: 5,
      discount: 10,
      price: 0,
      status: targetModule === "enquiries" ? "New" : "Pending",
      service: targetModule === "packages" ? (state.services[0]?.key || "Other") : "",
      ...(preset || {})
    };
    $("editor-title").textContent = (id ? tr("Edit record", "రికార్డు సవరించండి") : tr("Add record", "రికార్డు జోడించండి")) + " · " + L(targetModule);
    $("editor-description").textContent = tr("Changes are saved in this browser only.", "మార్పులు ఈ బ్రౌజర్‌లో మాత్రమే సేవ్ అవుతాయి.");
    $("editor-fields").innerHTML = schema(targetModule).map(d => field(d, record ? record[d.key] : defaults[d.key])).join("");
    $("editor-error").textContent = "";
    $("cancel-editor").textContent = tr("Cancel", "రద్దు");
    $("save-editor").textContent = tr("Save record", "సేవ్ చేయండి");
    $("editor").showModal();
  }
  function closeEditor() { $("editor").close(); editing = null; }

  $("editor-form").addEventListener("submit", e => {
    e.preventDefault();
    if (!editing) return;
    const { k, id, record } = editing;
    const fd = new FormData(e.target);
    const obj = { ...(record || {}), id: id || S.createId(k === "products" ? "PR" : k.slice(0, 1).toUpperCase()), created: record?.created || S.today() };
    $("save-editor").disabled = true;
    try {
      for (const d of schema(k)) {
        obj[d.key] = d.type === "checkbox" ? fd.has(d.key) : d.type === "number" ? Number(fd.get(d.key)) : String(fd.get(d.key) || "").trim();
        if (d.required !== false && d.type !== "checkbox" && d.type !== "number" && !obj[d.key]) {
          throw Error(tr("Complete all required fields.", "అవసరమైన వివరాలు నమోదు చేయండి."));
        }
      }
      if (Object.hasOwn(obj, "imageUrl")) {
        if (obj.imageUrl) {
          const normImg = S.normalizeImageUrl(obj.imageUrl);
          if (!normImg) throw Error(tr("Enter a valid HTTPS image or Google Drive link.", "సరైన HTTPS ఫోటో లేదా Google Drive లింక్ నమోదు చేయండి."));
          obj.imageUrl = normImg;
        }
        obj.image = "";
      }
      if (k === "services" && !obj.key) obj.key = obj.id;
      if (k === "gallery") {
        if (obj.videoUrl) {
          const parsedVid = S.parseVideoUrl(obj.videoUrl);
          if (!parsedVid) throw Error(tr("Enter a valid HTTPS video link (YouTube, Vimeo, Drive, MP4, or Instagram).", "సరైన HTTPS వీడియో లింక్ నమోదు చేయండి."));
          obj.videoUrl = parsedVid.openUrl;
        }
        if (obj.mediaType === "video" && !obj.videoUrl) {
          throw Error(tr("Add a video link when Media type is set to Video.", "వీడియో రకం ఎంచుకున్నప్పుడు వీడియో లింక్ తప్పనిసరి."));
        }
      }
      refresh();
      const next = S.read();
      if (!Array.isArray(next[k])) next[k] = [];
      const i = next[k].findIndex(r => r.id === id);
      if (id && i < 0) throw Error(tr("This record no longer exists.", "ఈ రికార్డు ఇక లేదు."));
      if (i >= 0) next[k][i] = obj;
      else next[k].unshift(obj);
      if ((k === "bookings" || k === "enquiries") && obj.date && module === "calendar") {
        selectedDate = obj.date;
        calYear = Number(obj.date.slice(0, 4));
        calMonth = Number(obj.date.slice(5, 7)) - 1;
      }
      if (save(next)) {
        closeEditor();
        render();
        showToast(tr("Record saved.", "రికార్డు సేవ్ అయింది."));
      }
    } catch (err) {
      $("editor-error").textContent = err.message;
    } finally {
      $("save-editor").disabled = false;
    }
  });

  $("admin-content").addEventListener("click", e => {
    const b = e.target.closest("[data-action]");
    if (!b) return;
    const a = b.dataset.action, id = b.dataset.id, targetMod = b.dataset.module || module;
    refresh();
    if (a === "add" || a === "edit") { openEditor(id, targetMod); return; }
    if (a === "cal-add-booking") { openEditor(null, "bookings", { date: selectedDate }); return; }
    if (a === "cal-select") { selectedDate = b.dataset.date; render(); return; }
    if (a === "cal-prev") {
      calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; }
      selectedDate = calYear + "-" + pad2(calMonth + 1) + "-01";
      render(); return;
    }
    if (a === "cal-next") {
      calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; }
      selectedDate = calYear + "-" + pad2(calMonth + 1) + "-01";
      render(); return;
    }
    if (a === "cal-today") {
      calYear = Number(todayStr.slice(0, 4)); calMonth = Number(todayStr.slice(5, 7)) - 1; selectedDate = todayStr;
      render(); return;
    }
    if (a === "cal-next-booking") {
      const upcoming = state.bookings.filter(x => x.date && x.date >= todayStr && ["Pending", "Confirmed"].includes(x.status)).sort((x, y) => x.date.localeCompare(y.date))[0];
      if (upcoming) {
        calYear = Number(upcoming.date.slice(0, 4));
        calMonth = Number(upcoming.date.slice(5, 7)) - 1;
        selectedDate = upcoming.date;
        render();
      }
      return;
    }
    if (a === "delete") {
      if (!confirm(tr("Delete this demo record?", "ఈ డెమో రికార్డును తొలగించాలా?"))) return;
      const next = S.read();
      next[targetMod] = (next[targetMod] || []).filter(r => r.id !== id);
      if (save(next)) { render(); showToast(tr("Record deleted.", "రికార్డు తొలగించబడింది.")); }
      return;
    }
    if (a === "convert") {
      const next = S.read(), r = next.enquiries.find(x => x.id === id);
      if (!r || next.bookings.some(x => x.enquiryId === id)) return;
      if (!confirm(tr("Create a pending booking from this fictional enquiry?", "ఈ నమూనా విచారణతో పెండింగ్ బుకింగ్ సృష్టించాలా?"))) return;
      next.bookings.unshift({ ...r, id: S.createId("B"), enquiryId: r.id, status: "Pending", created: S.today() });
      r.status = "Converted";
      if (save(next)) { render(); showToast(tr("Pending booking created.", "పెండింగ్ బుకింగ్ సృష్టించబడింది.")); }
      return;
    }
    if (a === "reset") {
      if (!confirm(tr("Restore original demo data and delete all local changes?", "అసలు డెమో డేటాను పునరుద్ధరించి స్థానిక మార్పులు తొలగించాలా?"))) return;
      try { state = S.reset(); render(); showToast(tr("Demo reset.", "డెమో రీసెట్ అయింది.")); }
      catch (err) { showToast(err.message); }
      return;
    }
    if (a === "export") {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob), link = document.createElement("a");
      link.href = url; link.download = "anantha-demo-backup.json"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });

  $("admin-content").addEventListener("change", e => {
    const sel = e.target.closest('select[data-action="quick-status"]');
    if (!sel) return;
    refresh();
    const next = S.read(), rec = next.bookings.find(b => b.id === sel.dataset.id);
    if (!rec) return;
    rec.status = sel.value;
    if (save(next)) { render(); showToast(tr("Booking status updated.", "బుకింగ్ స్థితి నవీకరించబడింది.")); }
  });

  $("admin-content").addEventListener("submit", e => {
    if (e.target.id !== "settings-form") return;
    e.preventDefault();
    const next = S.read(), fd = new FormData(e.target);
    for (const d of settingFields) next.settings[d.key] = String(fd.get(d.key) || "").trim();
    if (next.settings.whatsapp && !/^\d{8,15}$/.test(next.settings.whatsapp)) {
      showToast(tr("WhatsApp number must be 8–15 digits, including country code.", "WhatsApp నంబర్ దేశ కోడ్‌తో 8–15 అంకెలు ఉండాలి."));
      return;
    }
    if (next.settings.instagram && !S.safeURL(next.settings.instagram)) {
      showToast(tr("Enter an HTTPS Instagram link.", "HTTPS ఇన్‌స్టాగ్రామ్ లింక్ నమోదు చేయండి."));
      return;
    }
    if (settingFields.some(d => d.required !== false && !next.settings[d.key])) {
      showToast(tr("Complete required settings.", "అవసరమైన సెట్టింగ్స్ పూర్తి చేయండి."));
      return;
    }
    if (save(next)) { render(); showToast(tr("Website settings saved.", "వెబ్‌సైట్ సెట్టింగ్స్ సేవ్ అయ్యాయి.")); }
  });

  $("login-form").addEventListener("submit", e => {
    e.preventDefault();
    if ($("login-email").value.trim().toLowerCase() === "demo@anantha.test" && $("login-password").value === "StudioDemo123!") {
      session = true;
      try { sessionStorage.setItem("anantha_demo_login", "1"); } catch {}
      $("login-password").value = "";
      $("login-error").textContent = "";
      navigate();
    } else {
      $("login-error").textContent = tr("Use the displayed demo credentials.", "చూపిన డెమో వివరాలను ఉపయోగించండి.");
    }
  });
  $("logout").addEventListener("click", () => {
    session = false;
    try { sessionStorage.removeItem("anantha_demo_login"); } catch {}
    closeSidebar(false);
    render();
    $("login-title").setAttribute("tabindex", "-1");
    $("login-title").focus();
  });
  ["login-language", "admin-language"].forEach(id => $(id).addEventListener("click", () => { lang = lang === "en" ? "te" : "en"; render(); }));
  ["login-theme", "admin-theme"].forEach(id => $(id).addEventListener("click", () => { theme = theme === "dark" ? "light" : "dark"; applyPrefs(); }));
  sidebarToggle.addEventListener("click", openSidebar);
  $("sidebar-close").addEventListener("click", () => closeSidebar());
  sidebarOverlay.addEventListener("click", () => closeSidebar());
  drawerLayout.addEventListener("change", () => closeSidebar());
  sidebarPanel.addEventListener("click", e => {
    const link = e.target.closest("a");
    if (!link || !sidebarPanel.classList.contains("open")) return;
    const destination = link.getAttribute("href");
    focusAfterNavigation = destination.startsWith("#") && destination !== location.hash;
    closeSidebar();
    if (destination === location.hash) focusHeading();
  });
  sidebarPanel.addEventListener("keydown", e => {
    if (!sidebarPanel.classList.contains("open")) return;
    if (e.key === "Escape") { e.preventDefault(); closeSidebar(); }
    if (e.key !== "Tab") return;
    const links = [...sidebarPanel.querySelectorAll("a[href], button:not(:disabled)")];
    const first = links[0], last = links.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  $("close-editor").addEventListener("click", closeEditor);
  $("cancel-editor").addEventListener("click", closeEditor);
  $("editor").addEventListener("cancel", () => { editing = null; });
  window.addEventListener("hashchange", navigate);
  window.addEventListener("storage", e => {
    if (e.key === S.key && !$("editor").open) { refresh(); render(); }
  });
  navigate();
})();
