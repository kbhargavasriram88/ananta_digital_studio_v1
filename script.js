(function () {
  "use strict";
  const root=document.documentElement, body=document.body;
  const config=window.STUDIO_CONFIG || {};
  const $=(q, el=document)=>el.querySelector(q), $$=(q, el=document)=>Array.from(el.querySelectorAll(q));
  const read=(key,fallback)=>{try{return localStorage.getItem(key)||fallback}catch{return fallback}};
  const write=(key,value)=>{try{localStorage.setItem(key,value)}catch{/* file-mode storage may be unavailable */}};
  let lang=read("anantha_language","en");
  if(!["en","te"].includes(lang)) lang="en";
  function tr(en,te){return lang==="te"?te:en}
  function setLanguage(next){
    lang=next; root.lang=lang; body.lang=lang;
    $$("[data-te]").forEach(el=>{
      if(!el.hasAttribute("data-en")) el.setAttribute("data-en",el.textContent);
      el.textContent=lang==="te"?el.dataset.te:el.dataset.en;
    });
    $$("[data-placeholder-te]").forEach(el=>{
      if(!el.hasAttribute("data-placeholder-en")) el.setAttribute("data-placeholder-en",el.placeholder);
      el.placeholder=lang==="te"?el.dataset.placeholderTe:el.dataset.placeholderEn;
    });
    const toggle=$("#language-toggle"); if(toggle){toggle.textContent=lang==="en"?"తెలుగు":"EN"; toggle.title=tr("Switch to Telugu","Switch to English"); toggle.setAttribute("aria-label",toggle.title);}
    write("anantha_language",lang);
  }
  const sun='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>';
  const moon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M20.8 14.2A9 9 0 0 1 9.8 3.2 9 9 0 1 0 20.8 14.2Z"/></svg>';
  function setTheme(value){
    root.dataset.theme=value;write("anantha_theme",value);
    const toggle=$("#theme-toggle");if(toggle){toggle.innerHTML=value==="dark"?sun:moon;toggle.title=value==="dark"?"Light theme":"Dark theme";toggle.setAttribute("aria-label",toggle.title);}
  }
  setTheme(read("anantha_theme","light")==="dark"?"dark":"light"); setLanguage(lang);
  $("#theme-toggle")?.addEventListener("click",()=>setTheme(root.dataset.theme==="dark"?"light":"dark"));
  $("#language-toggle")?.addEventListener("click",()=>setLanguage(lang==="en"?"te":"en"));

  const menu = $("#menu-toggle"), nav = $("#nav-links");
  const mobileNav = window.matchMedia("(max-width: 1023px)");
  const header = nav?.closest(".header");
  if (header && "ResizeObserver" in window) {
    new ResizeObserver(() => {
      nav.style.setProperty("--header-height", header.offsetHeight + "px");
    }).observe(header);
  }
  function closeMenu(restoreFocus = false) {
    if (!nav?.classList.contains("open")) return;
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    if (restoreFocus) menu.focus({preventScroll: true});
  }
  menu?.addEventListener("click", () => {
    if (nav.classList.contains("open")) {
      closeMenu(true);
      return;
    }
    nav.classList.add("open");
    menu.setAttribute("aria-expanded", "true");
    nav.querySelector("a")?.focus();
  });
  nav?.addEventListener("click", e => {
    if (e.target.closest("a")) closeMenu();
  });
  document.addEventListener("click", e => {
    if (!e.target.closest(".header")) closeMenu(nav?.contains(document.activeElement));
  });
  document.addEventListener("focusin", e => {
    if (!e.target.closest(".header")) closeMenu();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeMenu(true);
  });
  mobileNav.addEventListener("change", () => closeMenu());
  $$(".js-instagram").forEach(a=>{if(config.instagram)a.href=config.instagram});
  const waURL=message=>{const number=/^\d{8,15}$/.test(config.whatsappNumber||"")?config.whatsappNumber:"";return "https://wa.me/"+number+"?text="+encodeURIComponent(message)};
  // Demo has no configured recipient; open the enquiry page instead.
  $$(".js-whatsapp").forEach(a=>{if(/^\d{8,15}$/.test(config.whatsappNumber||"")){a.href=waURL("Hello "+(config.studioName||"Anantha Digital Studio")+"! I would like to enquire about your photography services.");a.target="_blank";a.rel="noopener noreferrer";}});
  const filters=$$(".filter-btn"), items=$$(".gallery-item");
  filters.forEach(button=>button.addEventListener("click",()=>{
    filters.forEach(b=>{b.classList.toggle("active",b===button);b.setAttribute("aria-pressed",String(b===button))});
    items.forEach(item=>item.hidden=button.dataset.filter!=="all"&&item.dataset.category!==button.dataset.filter);
  }));
  const lightbox=$("#lightbox"),large=$("#lightbox-photo"),caption=$("#lightbox-caption");
  let current=null, previouslyFocused=null;
  function openItem(item){
    const opening = lightbox.hidden;
    current=item;large.className="photo "+item.dataset.photo;large.style.removeProperty("--custom-photo");if(window.AnanthaStore?.isImage(item.dataset.image)){large.classList.add("custom");large.style.setProperty("--custom-photo","url("+item.dataset.image+")");}
    caption.textContent=item.querySelector("[data-te]").textContent;
    if(opening){lightbox.hidden=false;body.classList.add("locked");$("#close-lightbox").focus();}
  }
  function closeBox(){if(!lightbox||lightbox.hidden)return;lightbox.hidden=true;body.classList.remove("locked");previouslyFocused?.focus();}
  function move(direction){const shown=items.filter(item=>!item.hidden);const index=shown.indexOf(current);if(shown.length)openItem(shown[(index+direction+shown.length)%shown.length]);}
  items.forEach(item=>item.addEventListener("click",()=>{previouslyFocused=item;openItem(item)}));
  $("#close-lightbox")?.addEventListener("click",closeBox);
  $("#prev-photo")?.addEventListener("click",()=>move(-1));
  $("#next-photo")?.addEventListener("click",()=>move(1));
  lightbox?.addEventListener("click",e=>{if(e.target===lightbox)closeBox()});
  document.addEventListener("keydown",e=>{
    if(!lightbox||lightbox.hidden)return;
    if(e.key==="Escape")closeBox();
    if(e.key==="ArrowRight"){e.preventDefault();move(1)}
    if(e.key==="ArrowLeft"){e.preventDefault();move(-1)}
    if(e.key==="Tab"){
      const focusable=$$("button",lightbox),first=focusable[0],last=focusable.at(-1);
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
  });
  const form=$("#booking-form"),preview=$("#enquiry-preview"),copy=$("#copy-enquiry"),send=$("#send-whatsapp"),status=$("#enquiry-status");
  if(form){
    const date=$("#event-date");
    const today=new Date();today.setMinutes(today.getMinutes()-today.getTimezoneOffset());date.min=today.toISOString().slice(0,10);
    const preferred=new URLSearchParams(location.search).get("service");
    if(preferred&&Array.from(form.elements.service.options).some(o=>o.value===preferred))form.elements.service.value=preferred;
    let message="";const saveDemo=$("#save-demo");
    form.addEventListener("input",()=>{preview.hidden=true;copy.disabled=true;send.classList.add("disabled");send.setAttribute("aria-disabled","true");send.removeAttribute("href");status.textContent="";message="";if(saveDemo)saveDemo.disabled=true;});
    form.addEventListener("submit",e=>{
      e.preventDefault();
      if(!form.reportValidity())return;
      const d=new FormData(form);
      message=["Hello "+(config.studioName||"Anantha Digital Studio")+"!","I would like to enquire about your photography services.","","Name: "+d.get("name"),"Contact: "+d.get("phone"),"Service: "+form.elements.service.selectedOptions[0].textContent,"Event date: "+(d.get("date")||"Not decided"),"Location: "+(d.get("location")||"Not decided"),"Details: "+(d.get("details")||"None")].join("\n");
      preview.textContent=message;preview.hidden=false;if(saveDemo)saveDemo.disabled=false;copy.disabled=false;send.classList.remove("disabled");send.removeAttribute("aria-disabled");send.href=waURL(message);
      status.textContent=tr("Enquiry prepared locally. Nothing has been submitted. Choose Copy or Share via WhatsApp.","విచారణ సిద్ధమైంది. ఎక్కడికీ పంపబడలేదు. కాపీ చేయండి లేదా WhatsApp ద్వారా షేర్ చేయండి.");
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      preview.scrollIntoView({block:"nearest",behavior:reducedMotion?"instant":"smooth"});
    });
    copy.addEventListener("click",async()=>{
      if(!message)return;
      try{await navigator.clipboard.writeText(message);status.textContent=tr("Copied. You can paste the enquiry into a message.","కాపీ అయింది. సందేశంలో పేస్ట్ చేయవచ్చు.");}
      catch{const range=document.createRange();range.selectNodeContents(preview);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);status.textContent=tr("Text selected. Use Ctrl+C to copy.","టెక్స్ట్ ఎంచుకోబడింది. Ctrl+C ద్వారా కాపీ చేయండి.");}
    });
    send.addEventListener("click",e=>{if(!message)e.preventDefault()});
    saveDemo?.addEventListener("click",()=>{
      if(!message||!form.reportValidity())return;
      if(!confirm(tr("Save these fictional demo details in this browser? Do not use real customer information.","ఈ నమూనా వివరాలను బ్రౌజర్‌లో సేవ్ చేయాలా? నిజమైన కస్టమర్ వివరాలు ఉపయోగించవద్దు.")))return;
      try{const st=window.AnanthaStore,d=new FormData(form),state=st.read();
        state.enquiries.unshift({id:st.createId("E"),name:d.get("name"),phone:d.get("phone"),service:form.elements.service.selectedOptions[0].textContent,date:d.get("date"),location:d.get("location"),notes:d.get("details"),status:"New",created:st.today()});
        st.write(state);saveDemo.disabled=true;status.textContent=tr("Fictional enquiry saved to the local admin demo.","నమూనా విచారణ అడ్మిన్ డెమోలో సేవ్ అయింది.");
      }catch(e){status.textContent=e.message;}
    });
  }
})();
