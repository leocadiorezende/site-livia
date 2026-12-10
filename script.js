(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const body = document.body;

  /* ---------- Divide textos em letras e palavras ---------- */
  const splitChars = (el) => {
    const text = el.textContent;
    el.textContent = "";
    [...text].forEach((c, i) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--i", i);
      s.textContent = c === " " ? "\u00a0" : c;
      el.appendChild(s);
    });
  };
  $$("[data-split], [data-split-scroll]").forEach(splitChars);

  // Palavras: preserva <em> dentro do texto
  const splitWords = (el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement("span");
            w.className = "w";
            w.style.setProperty("--i", i++);
            w.textContent = part;
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    };
    walk(el);
  };
  $$("[data-scrub], [data-words]").forEach(splitWords);

  /* ---------- Abertura ---------- */
  const start = () => {
    body.classList.add("ready");
    $$(".hero [data-split]").forEach((el) => el.classList.add("is-split"));
    $$(".hero-in").forEach((el, i) => el.style.setProperty("--d", `${500 + i * 140}ms`));
  };
  const seen = sessionStorage.getItem("lp-intro");
  if (reduce) {
    body.classList.remove("is-loading");
    start();
  } else {
    const wait = seen ? 500 : 1900;
    const go = () => {
      setTimeout(() => {
        body.classList.add("intro-done");
        body.classList.remove("is-loading");
        sessionStorage.setItem("lp-intro", "1");
        setTimeout(start, 350);
      }, wait);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
    // garantia: nunca prender a página
    setTimeout(() => { body.classList.add("intro-done"); body.classList.remove("is-loading"); if (!body.classList.contains("ready")) start(); }, 4500);
  }

  /* ---------- Revelação ao rolar ---------- */
  $$("section, aside").forEach((group) => {
    $$(".reveal", group).forEach((el, i) => el.style.setProperty("--d", `${Math.min(i, 5) * 110}ms`));
  });
  const watch = $$(".reveal, .timeline, [data-split-scroll]");
  if (reduce || !("IntersectionObserver" in window)) {
    watch.forEach((el) => el.classList.add("is-in", "is-split"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add(e.target.hasAttribute("data-split-scroll") ? "is-split" : "is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.1 });
    watch.forEach((el) => io.observe(el));
  }

  /* ---------- Rolagem: topo, botão fixo, parallax, texto que acende ---------- */
  const top = $(".top");
  const dock = $(".dock");
  const contact = $("#contato");
  const img = $(".arch img");
  const scrubWords = $$(".statement-text .w");
  const scrubEl = $(".statement-text");
  const de = $(".voices-de");
  const voicesSec = $(".voices");
  const footName = $(".foot-name");
  const track = $(".marquee-track");
  const marqueeAnim = track && track.getAnimations ? track.getAnimations()[0] : null;

  let lastY = scrollY, ticking = false, velocity = 0;
  const onScroll = () => {
    const y = scrollY;
    const dy = y - lastY;
    lastY = y;
    const vh = innerHeight;

    top.classList.toggle("scrolled", y > 30);
    top.classList.toggle("hide", dy > 4 && y > vh * 0.9);
    if (dy < -4) top.classList.remove("hide");

    dock.classList.toggle("show", y > vh * 0.8 && contact.getBoundingClientRect().top > vh * 0.7);

    if (reduce) { ticking = false; return; }

    if (y < vh * 1.3) img.style.setProperty("--py", `${y * -0.07}px`);

    // a declaração acende palavra por palavra conforme a rolagem
    const r = scrubEl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const lit = Math.round(p * scrubWords.length);
    scrubWords.forEach((w, i) => w.classList.toggle("on", i < lit));

    // frase em alemão desliza ao fundo das citações
    const vr = voicesSec.getBoundingClientRect();
    if (vr.top < vh && vr.bottom > 0) de.style.setProperty("--vx", `${(vr.top - vh / 2) * 0.25}px`);

    // nome no rodapé sobe
    const fr = footName.getBoundingClientRect();
    const fp = Math.min(1, Math.max(0, (vh - fr.top) / (fr.height + 120)));
    footName.style.setProperty("--fy", `${(1 - fp) * 60}px`);
    footName.style.setProperty("--fo", (0.15 + fp * 0.85).toFixed(3));

    velocity = Math.min(6, Math.abs(dy) / 6);
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // faixa de palavras acelera com a rolagem
  if (marqueeAnim && !reduce) {
    let rate = 1;
    const loop = () => {
      const target = 1 + velocity;
      rate += (target - rate) * 0.08;
      velocity *= 0.92;
      marqueeAnim.playbackRate = rate;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- Ondas de voz (atendimento online) ---------- */
  const paths = $$(".wave path");
  if (paths.length) {
    const draw = (t) => {
      paths.forEach((p, k) => {
        const amp = [38, 26, 18][k], freq = [1.6, 2.3, 3.1][k], speed = [0.0011, 0.0016, 0.0009][k], ph = k * 1.7;
        let d = "";
        for (let x = 0; x <= 600; x += 6) {
          const env = Math.sin((x / 600) * Math.PI); // afina nas pontas
          const yv = 100 + Math.sin((x / 600) * Math.PI * 2 * freq + t * speed + ph) * amp * env
                         + Math.sin((x / 600) * Math.PI * 5 + t * speed * 1.7) * 6 * env;
          d += (x ? "L" : "M") + x + " " + yv.toFixed(1);
        }
        p.setAttribute("d", d);
      });
    };
    if (reduce) draw(0);
    else {
      let visible = false;
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe($(".wave"));
      const loop = (t) => { if (visible) draw(t); requestAnimationFrame(loop); };
      draw(0);
      requestAnimationFrame(loop);
    }
  }

  /* ---------- Citações ---------- */
  const voices = $$(".voice");
  const bar = $(".voices-bar span");
  if (voices.length > 1 && !reduce) {
    let i = 0;
    const restartBar = () => { bar.classList.remove("run"); void bar.offsetWidth; bar.classList.add("run"); };
    restartBar();
    setInterval(() => {
      if (document.hidden) return;
      voices[i].classList.remove("is-on");
      i = (i + 1) % voices.length;
      setTimeout(() => voices[i].classList.add("is-on"), 500);
      restartBar();
    }, 8000);
  }

  /* ---------- Cursor e botões magnéticos (desktop) ---------- */
  if (fine && !reduce) {
    const cur = $(".cursor");
    let x = -100, y = -100, cx = -100, cy = -100;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; body.classList.add("has-cursor"); }, { passive: true });
    document.addEventListener("pointerleave", () => body.classList.remove("has-cursor"));
    const loop = () => {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      cur.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    $$("a, button, .card").forEach((el) => {
      el.addEventListener("pointerenter", () => cur.classList.add("hover"));
      el.addEventListener("pointerleave", () => cur.classList.remove("hover"));
    });

    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width - 0.5) * 12}px`);
        el.style.setProperty("--my", `${((e.clientY - r.top) / r.height - 0.5) * 10}px`);
      });
      el.addEventListener("pointerleave", () => { el.style.setProperty("--mx", "0px"); el.style.setProperty("--my", "0px"); });
    });
  }
})();
