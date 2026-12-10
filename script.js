(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Revelação ao rolar, com pequeno escalonamento dentro de cada seção */
  $$("section, aside").forEach((group) => {
    $$("[data-rise]", group).forEach((el, i) => el.style.setProperty("--d", `${Math.min(i, 6) * 110}ms`));
  });

  // Observa o contêiner .line (o texto em si começa fora da área visível dele)
  const targets = $$("[data-rise], .line, .rule, .portrait");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });

    // abertura: entra em sequência logo ao carregar
    const hero = $(".hero");
    const heroLines = $$("[data-line]", hero);
    requestAnimationFrame(() => {
      heroLines.forEach((el, i) => setTimeout(() => el.classList.add("is-in"), 200 + i * 160));
      $(".portrait").classList.add("is-in");
      $$("[data-rise]", hero).forEach((el, i) => setTimeout(() => el.classList.add("is-in"), (i === 0 ? 100 : 700) + i * 120));
    });

    targets.filter((el) => !hero.contains(el)).forEach((el) => io.observe(el));
  }
  if (reduce) $$("[data-line]").forEach((el) => el.classList.add("is-in"));

  /* Topo com fundo ao rolar, botão fixo no celular e leve parallax no retrato */
  const top = $(".top");
  const dock = $(".dock");
  const contact = $("#contato");
  const img = $(".portrait img");
  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle("scrolled", y > 30);
    const contactTop = contact.getBoundingClientRect().top;
    dock.classList.toggle("show", y > innerHeight * 0.8 && contactTop > innerHeight * 0.6);
    if (!reduce && y < innerHeight * 1.2) img.style.setProperty("--py", `${y * -0.06}px`);
    ticking = false;
  };
  addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* Citações: troca lenta */
  const voices = $$(".voice");
  const cur = $(".voices-index .cur");
  if (voices.length > 1 && !reduce) {
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      voices[i].classList.remove("is-on");
      i = (i + 1) % voices.length;
      voices[i].classList.add("is-on");
      cur.textContent = String(i + 1).padStart(2, "0");
    }, 8000);
  }
})();
