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

// Aviso de cookies: guarda la elección y actualiza el consentimiento de Google (Tag Manager)
(() => {
  // Cookie propia de consentimiento: 12 meses (ver Política de Cookies)
  const KEY = 'mente_cookies';
  const MAX_AGE = 60 * 60 * 24 * 365;
  const read = () => {
    const m = document.cookie.match(/(?:^|; )mente_cookies=([^;]*)/);
    if (m) { try { return JSON.parse(decodeURIComponent(m[1])); } catch (e) { return null; } }
    return null;
  };
  // Elección guardada con la versión anterior (localStorage): se pasa a la cookie
  try {
    const old = JSON.parse(localStorage.getItem('mente-cookies'));
    localStorage.removeItem('mente-cookies');
    if (old && !read()) document.cookie = KEY + '=' + encodeURIComponent(JSON.stringify({ a: !!old.a, v: 2, t: old.t || Date.now() })) + '; max-age=' + MAX_AGE + '; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
  } catch (e) {}
  // Versión 3: añade la categoría Marketing (medir los anuncios de Google Ads)
  const VERSION = 3;
  const apply = (c) => {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: c.a ? 'granted' : 'denied',
        ad_storage: c.m ? 'granted' : 'denied',
        ad_user_data: c.m ? 'granted' : 'denied',
        ad_personalization: 'denied',
      });
    }
    (window.dataLayer = window.dataLayer || []).push({ event: 'cookie_consent_update', cookies_analitica: c.a, cookies_marketing: c.m });
  };
  const save = (a, m) => {
    const c = { a, m, v: VERSION, t: Date.now() };
    document.cookie = KEY + '=' + encodeURIComponent(JSON.stringify(c)) + '; max-age=' + MAX_AGE + '; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    apply(c);
  };

  let box = null;
  const close = () => {
    if (!box) return;
    const el = box; box = null;
    el.classList.remove('is-open');
    setTimeout(() => el.remove(), 500);
  };
  const open = (withPrefs) => {
    if (box) return;
    const prev = read() || { a: false, m: false };
    box = document.createElement('div');
    box.className = 'cookies';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'cookies-title');
    box.innerHTML = `
      <p class="cookies__title serif" id="cookies-title">Tu privacidad <em>importa</em></p>
      <p>Usamos cookies propias y de terceros para analizar cómo se usa la web y mejorarla, y para medir el rendimiento de nuestros anuncios. Solo las activamos si nos das permiso. <a href="cookies.html">Más información</a></p>
      <ul class="cookies__prefs" hidden>
        <li><input type="checkbox" id="ck-nec" checked disabled><label for="ck-nec"><strong>Necesarias</strong>Imprescindibles para que la web funcione. Siempre activas.</label></li>
        <li><input type="checkbox" id="ck-ana"${prev.a ? ' checked' : ''}><label for="ck-ana"><strong>Analítica</strong>Nos ayudan a saber qué páginas se visitan y cómo se navega por ellas, para mejorar la web. Incluyen Google Analytics y Microsoft Clarity, que crea mapas de calor y grabaciones de la navegación.</label></li>
        <li><input type="checkbox" id="ck-mkt"${prev.m ? ' checked' : ''}><label for="ck-mkt"><strong>Marketing</strong>Nos ayudan a medir el rendimiento de nuestras campañas de marketing.</label></li>
      </ul>
      <div class="cookies__actions">
        <button type="button" class="btn btn--outline" data-ck="reject">Rechazar</button>
        <button type="button" class="btn btn--dark" data-ck="accept">Aceptar</button>
        <button type="button" class="btn btn--dark" data-ck="save" hidden>Guardar selección</button>
        <button type="button" class="cookies__config" data-ck="config">Configurar</button>
      </div>`;
    document.body.appendChild(box);
    const prefs = box.querySelector('.cookies__prefs');
    const showPrefs = () => {
      prefs.hidden = false;
      box.querySelector('[data-ck="config"]').hidden = true;
      box.querySelector('[data-ck="accept"]').textContent = 'Aceptar todas';
      box.querySelector('[data-ck="save"]').hidden = false;
    };
    if (withPrefs) showPrefs();
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ck]');
      if (!b) return;
      const act = b.dataset.ck;
      if (act === 'config') { showPrefs(); return; }
      if (act === 'accept') save(true, true);
      if (act === 'reject') save(false, false);
      if (act === 'save') save(box.querySelector('#ck-ana').checked, box.querySelector('#ck-mkt').checked);
      close();
    });
    requestAnimationFrame(() => requestAnimationFrame(() => box && box.classList.add('is-open')));
  };

  document.querySelectorAll('[data-cookie-settings]').forEach((b) => b.addEventListener('click', () => open(true)));
  // Sin elección o elección anterior a Marketing (versión < 3): se vuelve a preguntar.
  // Mientras tanto se respeta la analítica guardada y Marketing queda denegado.
  const cur = read();
  if (!cur || !(cur.v >= VERSION)) {
    // En la portada espera a que termine la animación de entrada; en el resto, un momento
    const hero = document.querySelector('.hero');
    if (!hero) { setTimeout(() => open(false), 800); return; }
    let shown = false;
    const show = () => { if (!shown) { shown = true; open(false); } };
    if (hero.classList.contains('hero--simple')) { setTimeout(show, 2600); return; }
    new MutationObserver((_, mo) => {
      if (hero.classList.contains('is-drawn')) { mo.disconnect(); setTimeout(show, 700); }
    }).observe(hero, { attributes: true, attributeFilter: ['class'] });
    setTimeout(show, 6000);
  }
})();

// Textos legales: índice lateral en ordenador, generado a partir de los apartados
(() => {
  const legal = document.querySelector('.legal');
  if (!legal) return;
  const hs = [...legal.querySelectorAll('h2')];
  if (hs.length < 3) return;
  const body = document.createElement('div');
  body.className = 'legal__body';
  while (legal.firstChild) body.appendChild(legal.firstChild);
  const toc = document.createElement('nav');
  toc.className = 'legal-toc';
  toc.setAttribute('aria-label', 'Índice');
  const ol = document.createElement('ol');
  hs.forEach((h, i) => {
    h.id = h.id || 'apartado-' + (i + 1);
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '#' + h.id;
    a.textContent = h.textContent;
    li.appendChild(a); ol.appendChild(li);
  });
  toc.innerHTML = '<p>Índice</p>';
  toc.appendChild(ol);
  legal.append(toc, body);
  legal.classList.add('has-toc');
  const links = [...ol.querySelectorAll('a')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-110px 0px -70% 0px' });
    hs.forEach((h) => io.observe(h));
  }
})();

// Botón flotante de WhatsApp: en cada clic elige al azar uno de los dos números
(() => {
  const wa = document.querySelector('.wa-float[data-wa]');
  if (!wa) return;
  const nums = wa.dataset.wa.split(' ');
  const text = new URL(wa.href).search;
  const pick = () => { wa.href = 'https://wa.me/' + nums[Math.floor(Math.random() * nums.length)] + text; };
  pick();
  wa.addEventListener('pointerdown', pick);
  wa.addEventListener('keydown', (e) => { if (e.key === 'Enter') pick(); });
  wa.addEventListener('click', () => {
    (window.dataLayer = window.dataLayer || []).push({ event: 'whatsapp_click', whatsapp_origen: 'boton_flotante' });
  });
})();

// Enlaces de WhatsApp de cada perfil: clic medible en Tag Manager
document.querySelectorAll('[data-wa-origen]').forEach((a) => {
  a.addEventListener('click', () => {
    (window.dataLayer = window.dataLayer || []).push({ event: 'whatsapp_click', whatsapp_origen: a.dataset.waOrigen });
  });
});
