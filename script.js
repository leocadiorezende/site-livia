(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Nome surgindo letra por letra */
  const name = $(".name");
  if (name) {
    const text = name.textContent.trim();
    name.textContent = "";
    [...text].forEach((c, i) => {
      const span = document.createElement("span");
      span.setAttribute("aria-hidden", "true");
      if (c === " ") {
        span.className = "sp";
      } else {
        span.className = "ch";
        span.textContent = c;
        span.style.setProperty("--i", i);
      }
      name.appendChild(span);
    });
  }

  /* Revelação ao rolar */
  const revealables = $$(".reveal, .iceberg-scene");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach((el) => el.classList.add("in"));
  } else {
    // pequeno escalonamento entre irmãos
    $$(".block, .hero, .depth").forEach((group) => {
      $$(".reveal", group).forEach((el, i) => el.style.setProperty("--d", `${i * 90}ms`));
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealables.forEach((el) => io.observe(el));
  }

  /* Barra de progresso de leitura */
  const bar = $(".progress span");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max) : 0);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Digitação: "Um espaço para ___" */
  const typed = $(".typed");
  const words = ["falar", "se escutar", "sonhar", "lembrar", "desejar", "elaborar", "dizer o que vier"];
  if (typed && !reduceMotion) {
    let w = 0, c = words[0].length, deleting = true;
    const tick = () => {
      const word = words[w];
      if (deleting) {
        c--;
        typed.textContent = word.slice(0, c);
        if (c === 0) { deleting = false; w = (w + 1) % words.length; }
        setTimeout(tick, 55);
      } else {
        const next = words[w];
        c++;
        typed.textContent = next.slice(0, c);
        if (c === next.length) { deleting = true; setTimeout(tick, 2200); }
        else setTimeout(tick, 95 + Math.random() * 60);
      }
    };
    setTimeout(tick, 4200);
  }

  /* Palavras de associação livre subindo pelo fundo */
  const field = $(".associations");
  const assoc = [
    "sonho", "desejo", "lapso", "chiste", "ato falho", "repetição", "transferência",
    "fala", "escuta", "inconsciente", "divã", "sintoma", "angústia", "luto",
    "memória", "fantasia", "silêncio", "palavra", "pulsão", "elaboração", "Outro"
  ];
  if (field && !reduceMotion) {
    const spawn = () => {
      if (document.hidden) return;
      const s = document.createElement("span");
      s.textContent = assoc[Math.floor(Math.random() * assoc.length)];
      const size = 14 + Math.random() * 22;
      s.style.left = `${Math.random() * 92}%`;
      s.style.fontSize = `${size}px`;
      s.style.setProperty("--dur", `${18 + Math.random() * 16}s`);
      s.style.setProperty("--dx", `${(Math.random() - 0.5) * 160}px`);
      s.style.setProperty("--rot", `${(Math.random() - 0.5) * 14}deg`);
      s.style.setProperty("--op", (0.1 + Math.random() * 0.18).toFixed(2));
      s.addEventListener("animationend", () => s.remove());
      field.appendChild(s);
    };
    for (let i = 0; i < 4; i++) setTimeout(spawn, i * 900);
    setInterval(spawn, innerWidth < 600 ? 3200 : 2000);
  }

  /* Bolhas no inconsciente */
  const bubbles = $(".bubbles");
  if (bubbles && !reduceMotion) {
    for (let i = 0; i < 16; i++) {
      const b = document.createElement("i");
      b.style.left = `${Math.random() * 100}%`;
      b.style.setProperty("--s", `${3 + Math.random() * 9}px`);
      b.style.setProperty("--t", `${6 + Math.random() * 8}s`);
      b.style.setProperty("--w", `${Math.random() * 8}s`);
      b.style.setProperty("--x", `${(Math.random() - 0.5) * 60}px`);
      bubbles.appendChild(b);
    }
  }

  /* Citações em rotação */
  const quotes = $$(".quote");
  const dots = $(".quote-dots");
  if (quotes.length && dots) {
    let idx = 0, timer;
    const buttons = quotes.map((q, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", `Citação ${i + 1}`);
      b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.addEventListener("click", () => { show(i); restart(); });
      dots.appendChild(b);
      return b;
    });
    const show = (i) => {
      quotes[idx].classList.remove("is-active");
      buttons[idx].setAttribute("aria-selected", "false");
      idx = i;
      quotes[idx].classList.add("is-active");
      buttons[idx].setAttribute("aria-selected", "true");
    };
    const restart = () => {
      clearInterval(timer);
      if (!reduceMotion) timer = setInterval(() => show((idx + 1) % quotes.length), 7000);
    };
    restart();
  }

  /* Efeitos de ponteiro (só desktop) */
  if (finePointer && !reduceMotion) {
    const glow = $(".glow");
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      document.body.classList.add("has-pointer");
    }, { passive: true });
    const loop = () => {
      gx += (tx - gx) * 0.08;
      gy += (ty - gy) * 0.08;
      glow.style.setProperty("--gx", `${gx}px`);
      glow.style.setProperty("--gy", `${gy}px`);
      requestAnimationFrame(loop);
    };
    loop();

    // botões "magnéticos"
    $$(".btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width;
        const y = (e.clientY - r.top - r.height / 2) / r.height;
        btn.style.setProperty("--mx", `${x * 8}px`);
        btn.style.setProperty("--my", `${y * 6}px`);
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--mx", "0px");
        btn.style.setProperty("--my", "0px");
      });
    });

    // nó borromeano reage ao ponteiro
    const knot = $(".knot");
    addEventListener("pointermove", (e) => {
      const x = (e.clientX / innerWidth - 0.5) * 14;
      const y = (e.clientY / innerHeight - 0.5) * 14;
      knot.style.transform = `translate(${x}px, ${y}px)`;
    }, { passive: true });
  }
})();
