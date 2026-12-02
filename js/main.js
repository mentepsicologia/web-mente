// Año actual en el pie
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Formulario de contacto: envía los mensajes a hola@mentepsicologiaonline.com (Web3Forms)
const form = document.querySelector('.form');
if (form) {
  const ok = form.querySelector('.form__msg:not(.form__msg--error)');
  const err = form.querySelector('.form__msg--error');
  const btn = form.querySelector('button[type="submit"]');
  if (ok && new URLSearchParams(location.search).has('enviado')) ok.hidden = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    ok.hidden = true; err.hidden = true;
    btn.disabled = true;
    const label = btn.textContent;
    btn.textContent = 'Enviando…';
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) === 'false') throw new Error(data.message || res.status);
      form.reset();
      ok.hidden = false;
    } catch (error) {
      err.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });
}

// Aparición suave de los bloques al hacer scroll
const revealTargets = document.querySelectorAll(
  '.section .container > *, .service-list li, .card, .values > *, .team > *, .faq details, .cta-band, .site-footer .container > *'
);

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach((el) => {
    if (el.classList.contains('topic-panels')) return; // tiene su propia animación
    // Pequeño escalonado entre elementos hermanos
    const i = Array.from(el.parentElement.children).indexOf(el);
    el.style.transitionDelay = `${Math.min(i, 4) * 0.12}s`;
    el.classList.add('reveal');
    // Tras aparecer, se quita el retardo para que los efectos al pasar el ratón respondan al momento
    el.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'opacity' && el.classList.contains('is-visible')) el.style.transitionDelay = '';
    });
    io.observe(el);
  });
}


// Temas clicables (página Servicios): abre la explicación de cada tema
const topicBtns = document.querySelectorAll('.topic-btn');
const topicBox = document.querySelector('.topic-panels');
let closeTimer;

topicBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    const opening = btn.getAttribute('aria-expanded') !== 'true';
    clearTimeout(closeTimer);
    topicBtns.forEach((b) => b.setAttribute('aria-expanded', 'false'));

    if (opening && panel) {
      // Abrir o cambiar de tema
      document.querySelectorAll('.topic-panel.is-open').forEach((p) => p.classList.remove('is-open'));
      btn.setAttribute('aria-expanded', 'true');
      panel.classList.add('is-open');
      topicBox.classList.add('is-open');
      setTimeout(() => {
        const r = panel.getBoundingClientRect();
        if (r.bottom > window.innerHeight) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 300);
    } else {
      // Cerrar: se pliega la caja y después se oculta el texto
      topicBox.classList.remove('is-open');
      closeTimer = setTimeout(() => {
        document.querySelectorAll('.topic-panel.is-open').forEach((p) => p.classList.remove('is-open'));
      }, 600);
    }
  });
});

// Preguntas frecuentes: apertura y cierre suaves
document.querySelectorAll('.faq--numbered details').forEach((det) => {
  const summary = det.querySelector('summary');
  const content = det.querySelector('.faq__a');
  if (!summary || !content || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  summary.addEventListener('click', (e) => {
    e.preventDefault();
    if (det.dataset.animating) return;
    det.dataset.animating = '1';
    const opts = { duration: 450, easing: 'cubic-bezier(.4, 0, .2, 1)' };
    if (!det.open) {
      det.open = true;
      const h = content.scrollHeight;
      content.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], opts)
        .onfinish = () => delete det.dataset.animating;
    } else {
      const h = content.scrollHeight;
      content.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], opts)
        .onfinish = () => { det.open = false; delete det.dataset.animating; };
    }
  });
});

// Sobre nosotras: panel lateral "Saber más sobre mí"
document.querySelectorAll('[data-profile]').forEach((btn) => {
  const dlg = document.getElementById(btn.dataset.profile);
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const close = () => {
    dlg.classList.remove('is-open');
    document.documentElement.classList.remove('is-locked');
    const done = () => { dlg.close(); btn.focus(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) done();
    else setTimeout(done, 550);
  };
  btn.addEventListener('click', () => {
    dlg.showModal();
    document.documentElement.classList.add('is-locked');
    void dlg.offsetWidth; // fuerza el punto de partida para que se vea el deslizamiento
    dlg.classList.add('is-open');
  });
  dlg.querySelector('.profile__close').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
});

// Enlaces a una pregunta concreta (p. ej. dudas.html#tarifas): la abre al llegar
if (location.hash) {
  const target = document.querySelector(`details${CSS.escape(location.hash)}`);
  if (target) target.open = true;
}

// Servicios: desplegable de tarifas
document.querySelectorAll('.sdetail__price[aria-controls]').forEach((btn) => {
  const panel = document.getElementById(btn.getAttribute('aria-controls'));
  if (!panel) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opts = { duration: 450, easing: 'cubic-bezier(.4, 0, .2, 1)' };
  btn.addEventListener('click', () => {
    if (panel.dataset.animating) return;
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    if (!open) {
      panel.hidden = false;
      if (reduce) return;
      panel.dataset.animating = '1';
      panel.animate([{ height: '0px', opacity: 0 }, { height: panel.scrollHeight + 'px', opacity: 1 }], opts)
        .onfinish = () => delete panel.dataset.animating;
    } else {
      if (reduce) { panel.hidden = true; return; }
      panel.dataset.animating = '1';
      panel.animate([{ height: panel.scrollHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], opts)
        .onfinish = () => { panel.hidden = true; delete panel.dataset.animating; };
    }
  });
});

// Móvil: la barra de menú se esconde al bajar y aparece al subir
(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const mobile = matchMedia('(max-width: 760px)');
  let lastY = window.scrollY;
  // Reserva el alto de la barra completa (el menú móvil va fijo arriba)
  const setHeight = () => {
    if (header.classList.contains('is-hidden')) return;
    document.documentElement.style.setProperty('--hdr-h', header.offsetHeight + 'px');
  };
  setHeight();
  window.addEventListener('resize', setHeight);
  window.addEventListener('load', setHeight);
  const update = () => {
    const y = Math.max(window.scrollY, 0);
    if (!mobile.matches) {
      header.classList.remove('is-hidden', 'is-scrolled');
      lastY = y;
      return;
    }
    if (header.querySelector('.nav__has-menu.is-open')) { lastY = y; return; }
    const delta = y - lastY;
    if (Math.abs(delta) < 10) return; // ignora movimientos mínimos
    const pastHeader = y > header.offsetHeight;
    header.classList.toggle('is-hidden', delta > 0 && pastHeader);
    header.classList.toggle('is-scrolled', y > 4);
    lastY = y;
  };
  window.addEventListener('scroll', update, { passive: true });

  // Móvil: "Servicios y tarifas" abre el desplegable en lugar de navegar
  const menuItem = header.querySelector('.nav__has-menu');
  const toggle = menuItem && menuItem.querySelector('.nav__toggle');
  if (toggle) {
    const setOpen = (open) => {
      menuItem.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { header.classList.remove('is-hidden'); setHeight(); }
    };
    toggle.addEventListener('click', (e) => {
      if (!mobile.matches) return;
      e.preventDefault();
      setOpen(!menuItem.classList.contains('is-open'));
    });
    document.addEventListener('click', (e) => {
      if (menuItem.classList.contains('is-open') && !menuItem.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuItem.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
    mobile.addEventListener('change', () => setOpen(false));
    menuItem.querySelectorAll('.megamenu a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }
  // Si se navega con teclado, la barra vuelve a mostrarse
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
})();

// Portada: cuando las ramas terminan de dibujarse, se quita la máscara (muy costosa)
(() => {
  const hero = document.querySelector('.hero');
  const fill = hero && hero.querySelector('.hero__fill');
  if (!fill) return;
  const done = () => {
    if (hero.classList.contains('is-drawn')) return;
    hero.classList.add('is-drawn');
    const use = hero.querySelector('.hero__branches use');
    if (use) use.removeAttribute('mask');
  };
  fill.addEventListener('animationend', done, { once: true });
  setTimeout(done, 5000); // por si la animación no llega a ejecutarse
})();

// Portada: las opiniones se van pasando solas, varias a la vez (flechas, puntos y deslizamiento)
(() => {
  const box = document.querySelector('.quotes');
  const items = box ? Array.from(box.querySelectorAll(':scope > figure')) : [];
  const n = items.length;
  if (n < 2) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DELAY = 6000;
  let index = 0, timer = null, paused = false, inView = false, busy = false;

  box.classList.add('is-slider');
  box.setAttribute('role', 'region');
  box.setAttribute('aria-roledescription', 'carrusel');
  box.setAttribute('aria-label', 'Opiniones');
  const track = document.createElement('div');
  track.className = 'quotes__track';
  items.forEach((fig) => {
    const card = document.createElement('div');
    card.className = 'quotes__card';
    while (fig.firstChild) card.appendChild(fig.firstChild);
    fig.appendChild(card);
    track.appendChild(fig);
  });
  // Copias al final para que el desplazamiento sea continuo
  items.forEach((fig) => {
    const c = fig.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    track.appendChild(c);
  });
  box.appendChild(track);

  const nav = document.createElement('div');
  nav.className = 'quotes__nav';
  nav.innerHTML = '<button type="button" class="quotes__arrow" aria-label="Opiniones anteriores"><span aria-hidden="true">←</span></button>'
    + '<div class="quotes__dots"></div>'
    + '<button type="button" class="quotes__arrow" aria-label="Opiniones siguientes"><span aria-hidden="true">→</span></button>';
  const dotsBox = nav.querySelector('.quotes__dots');
  const dots = items.map((_, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'quotes__dot';
    d.setAttribute('aria-label', `Ir a la opinión ${i + 1}`);
    d.addEventListener('click', () => { go(i); play(); });
    dotsBox.appendChild(d);
    return d;
  });
  box.after(nav);

  const per = () => parseFloat(getComputedStyle(box).getPropertyValue('--per')) || 1;
  const place = (animate) => {
    track.style.transition = animate ? '' : 'none';
    track.style.transform = `translateX(${-index * 100 / per()}%)`;
    if (!animate) void track.offsetWidth;
    dots.forEach((d, i) => d.setAttribute('aria-current', i === index % n ? 'true' : 'false'));
    fitHeight();
  };
  // La altura se ajusta a las opiniones que se ven en cada momento
  const fitHeight = () => {
    const figs = track.children;
    const end = Math.min(index + Math.ceil(per()), figs.length);
    let h = 0;
    for (let i = index; i < end; i++) h = Math.max(h, figs[i].offsetHeight);
    if (h) box.style.height = h + 'px';
  };
  const go = (i) => {
    if (busy) return;
    if (i < 0) { index = n; place(false); i = n - 1; } // de la primera hacia atrás: salta a las copias
    index = i;
    place(true);
    if (index >= n) {
      busy = true;
      const reset = () => { index -= n; place(false); busy = false; };
      if (reduce) reset(); else track.addEventListener('transitionend', reset, { once: true });
    }
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const play = () => {
    stop();
    if (reduce || paused || !inView || document.hidden) return;
    timer = setInterval(() => go(index + 1), DELAY);
  };

  const [prev, next] = nav.querySelectorAll('.quotes__arrow');
  prev.addEventListener('click', () => { go(index - 1); play(); });
  next.addEventListener('click', () => { go(index + 1); play(); });

  box.addEventListener('mouseenter', () => { paused = true; stop(); });
  box.addEventListener('mouseleave', () => { paused = false; play(); });
  box.addEventListener('focusin', () => { paused = true; stop(); });
  box.addEventListener('focusout', () => { paused = false; play(); });
  document.addEventListener('visibilitychange', play);
  window.addEventListener('resize', () => place(false));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; play(); }, { threshold: 0.3 }).observe(box);
  } else { inView = true; }

  let x0 = null, y0 = null;
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(index + (dx < 0 ? 1 : -1)); play(); }
    x0 = null;
  }, { passive: true });

  place(false);
  play();
})();
