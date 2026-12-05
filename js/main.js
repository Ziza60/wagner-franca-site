// Wagner França — interações e movimento
// Movimento com GSAP + ScrollTrigger + SplitText (presets da skill ui-ux-pro-max, tier "Complex").
// Sem GSAP ou com "reduzir movimento" ativo, o site funciona e mostra tudo no estado final.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover)").matches;

  /* ---------- Menu mobile ---------- */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? "Fechar" : "Menu";
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (btn && nav) {
    btn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); btn.focus(); }
    });
  }

  /* ---------- Header, barra de progresso, WhatsApp ---------- */
  var header = document.querySelector(".site-header");
  var bar = document.querySelector(".progress");
  var wa = document.querySelector(".wa-float");
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    if (wa) wa.classList.toggle("is-on", y > Math.min(420, window.innerHeight * 0.5));
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Spotlight que segue o cursor (blocos e serviços) ---------- */
  if (canHover) {
    document.querySelectorAll(".tile, .service").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (e.clientX - r.left) + "px");
        el.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  /* ---------- Galeria: a foto voa da grade para a tela cheia ---------- */
  var box = document.getElementById("lightbox");
  if (box && typeof box.showModal === "function") {
    var boxImg = box.querySelector("img");
    var boxCap = box.querySelector("p");
    var current = null;
    var vt = function (fn) {
      if (!reduce && document.startViewTransition) document.startViewTransition(fn);
      else fn();
    };
    document.querySelectorAll("[data-full]").forEach(function (el) {
      el.addEventListener("click", function () {
        var thumb = el.querySelector("img");
        if (!thumb) return;
        current = thumb;
        boxImg.src = thumb.currentSrc || thumb.src;
        boxImg.alt = thumb.alt;
        boxCap.textContent = el.getAttribute("data-caption") || "";
        thumb.style.viewTransitionName = "zoom";
        vt(function () {
          thumb.style.viewTransitionName = "";
          boxImg.style.viewTransitionName = "zoom";
          box.showModal();
        });
        var big = new Image();
        big.onload = function () { if (current === thumb) boxImg.src = big.src; };
        big.src = el.getAttribute("data-full");
      });
    });
    var closeBox = function () {
      if (!box.open) return;
      vt(function () {
        boxImg.style.viewTransitionName = "";
        if (current) current.style.viewTransitionName = "zoom";
        box.close();
      });
      setTimeout(function () { if (current) current.style.viewTransitionName = ""; }, 700);
    };
    box.querySelector(".lightbox-close").addEventListener("click", closeBox);
    box.addEventListener("click", function (e) { if (e.target === box) closeBox(); });
    box.addEventListener("cancel", function (e) { e.preventDefault(); closeBox(); });
  }

  /* ---------- Formulário → WhatsApp ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form);
      var text =
        "Olá, Wagner! Meu nome é " + d.get("nome") + ".\n" +
        "Objetivo: " + d.get("objetivo") + "\n" +
        "Prefiro atendimento: " + d.get("formato") + "\n\n" +
        d.get("mensagem");
      var url = "https://wa.me/" + form.getAttribute("data-whatsapp") + "?text=" + encodeURIComponent(text);
      var win = null;
      try { win = window.open(url, "_blank"); } catch (err) {}
      var fb = document.getElementById("wa-fallback");
      if (!win && fb) { fb.href = url; fb.hidden = false; fb.focus(); }
    });
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* =====================================================================
     MOVIMENTO (GSAP)
     ===================================================================== */
  window.__wfReady = true;
  if (!window.gsap || !window.ScrollTrigger) { root.classList.remove("motion"); return; }
  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);
  var ST = window.ScrollTrigger;
  var EASE = "expo.out";

  function splitRise(el, opts) {
    opts = opts || {};
    if (!window.SplitText) { gsap.set(el, { visibility: "visible" }); return gsap.from(el, { autoAlpha: 0, y: 28, duration: .8, ease: EASE }); }
    var split = window.SplitText.create(el, { type: "lines,words", mask: "lines", aria: "auto" });
    gsap.set(el, { visibility: "visible" });
    return gsap.from(split.words, Object.assign({ yPercent: 110, rotate: 3, duration: 1.1, stagger: 0.08, ease: EASE }, opts));
  }

  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  var mm = gsap.matchMedia();
  var OK = "(prefers-reduced-motion: no-preference)";
  /* Quem pede menos movimento no sistema vê o site sem animação. */
  mm.add("(prefers-reduced-motion: reduce)", function () { root.classList.remove("motion"); });

  fontsReady.then(function () {
    mm.add(OK, function () {
    root.classList.add("motion");

    /* 1. Abertura da página: título em linhas + elementos de apoio */
    var h1 = document.querySelector("h1[data-split]");
    var intro = gsap.timeline({ defaults: { ease: EASE } });
    if (h1) intro.add(splitRise(h1), .15);
    /* o parágrafo da capa e o texto do topo das páginas ficam visíveis desde o início: são o maior conteúdo da tela (LCP) */
    intro.from("[data-fade]:not(.hero-lead)", { autoAlpha: 0, y: 28, duration: .9, stagger: .12 }, "-=.7");

    /* 2. Hero: foto, blocos geométricos e ficha em camadas */
    var hero = document.querySelector(".hero");
    if (hero) {
      intro.from(".hero-figure .frame", { clipPath: "inset(100% 0% 0% 0% round 28px)", duration: 1.3, ease: "expo.inOut" }, .2)
           .from(".hero-figure .frame img, .hero-figure .frame .photo-slot", { scale: 1.35, duration: 1.8 }, .3)
           .from(".hero-figure .slab", { scaleY: 0, transformOrigin: "50% 100%", duration: 1.1, ease: "expo.inOut" }, .45)
           .from(".hero-figure .slab-2", { scale: 0, duration: 1, ease: "power3.out" }, .8)
           .fromTo(".hero .ficha", { y: 80, rotate: -8, autoAlpha: 0 }, { y: 0, rotate: -2, autoAlpha: 1, duration: 1.1 }, .95)
           .from(".hero .ficha .row", { autoAlpha: 0, x: -12, duration: .7, stagger: .08 }, 1.25)
           .from(".hero .mark", { backgroundSize: "0% 38%", duration: .7, ease: "power3.out" }, 1.7);

      // parallax de 4 camadas (skill: Motion-Driven → 3-5 camadas)
      hero.querySelectorAll("[data-depth]").forEach(function (el) {
        var d = parseFloat(el.getAttribute("data-depth"));
        gsap.to(el, { y: function () { return -d * 260; }, ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      });
    }

    /* 3. Faixa: inclina com a velocidade do scroll */
    var track = document.querySelector(".marquee");
    if (track) {
      var skewTo = gsap.quickTo(track, "skewX", { duration: .6, ease: "power3" });
      ST.create({ onUpdate: function (self) { skewTo(gsap.utils.clamp(-8, 8, self.getVelocity() / -250)); } });
    }

    /* 4. Títulos de seção sobem em linhas ao entrar na tela */
    var heads = gsap.utils.toArray(".section-head h2, .split h2, .cta h2, .footer-big");
    var headTweens = heads.map(function (el) { return splitRise(el, { paused: true, duration: 1 }); });
    ST.batch(heads, { start: "top 85%", once: true, onEnter: function (batch) {
      batch.forEach(function (el, i) { headTweens[heads.indexOf(el)].delay(i * .12).play(); });
    } });

    /* 5. Grupos escalonados (números, bento, fatos, planos...) */
    var groups = [".stats", ".bento", ".facts", ".plans", ".depos", ".service-list", ".channels", ".gallery"];
    groups.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (g) {
        var kids = Array.prototype.slice.call(g.children);
        gsap.from(kids, { autoAlpha: 0, y: 56, duration: 1, stagger: .1, ease: EASE,
          scrollTrigger: { trigger: g, start: "top 82%", once: true },
          onComplete: function () {
            gsap.set(kids, { clearProps: "transform" });
            kids.forEach(function (k) { k.classList.add("is-revealed"); });
          } });
      });
    });
    var solos = gsap.utils.toArray(".form, .quote, .quote-by, .note");
    if (solos.length) {
      gsap.set(solos, { autoAlpha: 0, y: 40 });
      ST.batch(solos, { start: "top 85%", once: true, onEnter: function (batch) {
        gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: EASE, stagger: .1, overwrite: true });
      } });
    }

    /* 6. Contadores */
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var end = parseFloat(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      var o = { v: 0 };
      gsap.to(o, { v: end, duration: 1.6, ease: "power3.out",
        onUpdate: function () { el.textContent = Math.round(o.v) + suffix; },
        scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });

    /* 7. Fotos: cortina + parallax interno */
    gsap.utils.toArray(".photo").forEach(function (fig) {
      var media = fig.querySelector("img, .photo-slot");
      gsap.from(fig, { clipPath: "inset(100% 0% 0% 0% round 28px)", duration: 1.4, ease: "expo.inOut",
        scrollTrigger: { trigger: fig, start: "top 85%", once: true } });
      if (media && !fig.matches(".photo-tall, .photo-cutout")) gsap.fromTo(media, { yPercent: -8, scale: 1.18 }, { yPercent: 8, scale: 1.18, ease: "none",
        scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true } });
    });

    /* 7b. Retrato recortado (Sobre): bloco laranja sobe, depois o retrato */
    gsap.utils.toArray(".photo-cutout").forEach(function (fig) {
      var t = gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 80%", once: true } });
      t.from(fig.querySelector(".cutout-slab"), { scaleY: 0, transformOrigin: "50% 100%", duration: 1.1, ease: "expo.inOut" })
       .from(fig.querySelector("picture"), { autoAlpha: 0, y: 48, duration: 1.1, ease: "expo.out" }, "-=.6");
    });

    /* 9. Botões magnéticos (resposta ao cursor) */
    if (canHover) {
      document.querySelectorAll("[data-magnetic]").forEach(function (el) {
        var xTo = gsap.quickTo(el, "x", { duration: .5, ease: "elastic.out(1, .4)" });
        var yTo = gsap.quickTo(el, "y", { duration: .5, ease: "elastic.out(1, .4)" });
        el.addEventListener("pointermove", function (e) {
          var r = el.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * .3);
          yTo((e.clientY - r.top - r.height / 2) * .4);
        });
        el.addEventListener("pointerleave", function () { xTo(0); yTo(0); });
      });
    }

    ST.refresh();
    });

    /* 8. "Como funciona": seção fixa com rolagem lateral (desktop) */
    var steps = document.querySelector(".steps");
    var wrap = document.querySelector(".steps-wrap");
    var fill = document.querySelector(".steps-bar span");
    if (steps && wrap) {
      mm.add(OK + " and (min-width: 1001px)", function () {
        steps.classList.add("is-pinned");
        var dist = function () { return steps.scrollWidth - steps.parentElement.clientWidth; };
        var tl = gsap.timeline({ scrollTrigger: { trigger: wrap, start: "top top", end: function () { return "+=" + dist(); },
          pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
        tl.to(steps, { x: function () { return -dist(); }, ease: "none" }, 0);
        if (fill) tl.to(fill, { scaleX: 1, ease: "none" }, 0);
        return function () { steps.classList.remove("is-pinned"); gsap.set(steps, { clearProps: "x" }); };
      });
      mm.add(OK + " and (max-width: 1000px)", function () {
        gsap.from(steps.children, { autoAlpha: 0, y: 48, duration: 1, stagger: .12, ease: EASE, scrollTrigger: { trigger: steps, start: "top 80%", once: true } });
        if (fill) gsap.to(fill, { scaleX: 1, ease: "none", scrollTrigger: { trigger: steps, start: "top 70%", end: "bottom 60%", scrub: true } });
      });
    }

    window.addEventListener("load", function () { ST.refresh(); });
  });
})();
