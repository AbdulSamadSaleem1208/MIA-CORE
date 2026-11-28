(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const intro = document.querySelector('#intro');
  const nav = document.querySelector('.site-nav');
  let introTimer;
  const finishIntro = () => {
    clearTimeout(introTimer);
    intro?.classList.add('done');
    nav?.classList.add('visible');
    document.body.classList.remove('locked');
  };
  if (!reduceMotion) {
    document.body.classList.add('locked');
    introTimer = window.setTimeout(finishIntro, 12500);
  } else finishIntro();
  document.querySelector('#skipIntro')?.addEventListener('click', finishIntro);
  document.querySelector('#beginStory')?.addEventListener('click', finishIntro);

  document.querySelectorAll('[data-split]').forEach((heading) => {
    const text = heading.textContent.trim();
    heading.setAttribute('aria-label', text);
    heading.textContent = '';
    [...text].forEach((char, index) => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = char;
      span.setAttribute('aria-hidden', 'true');
      span.style.transitionDelay = `${index * 85}ms`;
      heading.append(span);
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in-view');
      if (entry.target.classList.contains('timeline-track')) entry.target.classList.add('drawn');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  document.querySelectorAll('.reveal,.hero-name,.timeline-track').forEach((item, i) => {
    if (item.classList.contains('reveal')) item.style.transitionDelay = `${Math.min(i % 5, 4) * 65}ms`;
    observer.observe(item);
  });

  const progress = document.querySelector('.scroll-progress i');
  let scrollQueued = false;
  const updateProgress = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.transform = `scaleX(${max ? window.scrollY / max : 0})`;
      scrollQueued = false;
    });
  };
  window.addEventListener('scroll', updateProgress, { passive: true });

  const letterCard = document.querySelector('#letterCard');
  const letterMessage = document.querySelector('#letterMessage');
  const closeLetter = () => {
    letterMessage?.classList.remove('open');
    letterMessage?.setAttribute('aria-hidden', 'true');
    letterCard?.setAttribute('aria-expanded', 'false');
    letterCard?.focus();
  };
  letterCard?.addEventListener('click', () => {
    letterMessage?.classList.add('open');
    letterMessage?.setAttribute('aria-hidden', 'false');
    letterCard.setAttribute('aria-expanded', 'true');
    letterMessage?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    document.querySelector('#letterClose')?.focus({ preventScroll: true });
  });
  document.querySelector('#letterClose')?.addEventListener('click', closeLetter);

  const modal = document.querySelector('#secretModal');
  const secretButton = document.querySelector('#secretButton');
  const openModal = () => {
    modal?.classList.add('open');
    modal?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    document.querySelector('#modalClose')?.focus({ preventScroll: true });
  };
  const closeModal = () => {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
    secretButton?.focus({ preventScroll: true });
  };
  secretButton?.addEventListener('click', openModal);
  document.querySelector('#modalClose')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal?.classList.contains('open')) closeModal();
    if (event.key === 'Escape' && letterMessage?.classList.contains('open')) closeLetter();
    if (modal?.classList.contains('open') && event.key === 'Tab') {
      const controls = [...modal.querySelectorAll('button:not([disabled])')];
      if (controls.length && event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); }
      else if (controls.length && !event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); }
    }
  });

  const finale = document.querySelector('.finale');
  const lastHeart = document.querySelector('.last-heart');
  const finaleObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !finale?.classList.contains('closing')) {
      window.setTimeout(() => finale?.classList.add('closing'), 18000);
    }
  }, { threshold: 0.15 });
  if (finale) finaleObserver.observe(finale);
  lastHeart?.addEventListener('click', () => finale?.classList.remove('closing'));

  if (window.matchMedia('(pointer:fine)').matches && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const box = button.getBoundingClientRect();
        const x = (event.clientX - box.left - box.width / 2) * 0.08;
        const y = (event.clientY - box.top - box.height / 2) * 0.14;
        button.style.transform = `translate(${x}px, ${y}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });
  }

  const particleCanvases = [...document.querySelectorAll('.particles,.final-particles')];
  const setupParticles = (canvas) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let width = 0; let height = 0; let dpr = 1;
    const mobile = window.matchMedia('(max-width:760px)').matches;
    const count = mobile ? 25 : 65;
    const dots = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + .3, a: Math.random() * .55 + .12, phase: Math.random() * Math.PI * 2, speed: Math.random() * .0008 + .00025 }));
    const resize = () => { const box = canvas.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 1.5); width = box.width; height = box.height; canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize(); window.addEventListener('resize', resize, { passive: true });
    if (reduceMotion) { dots.forEach((dot) => { ctx.fillStyle = `rgba(220,194,143,${dot.a})`; ctx.beginPath(); ctx.arc(dot.x * width, dot.y * height, dot.r, 0, Math.PI * 2); ctx.fill(); }); return; }
    let frame = 0; let raf;
    const draw = () => {
      if (document.hidden) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, width, height);
      dots.forEach((dot) => { dot.phase += dot.speed; const alpha = dot.a * (.55 + .45 * Math.sin(dot.phase)); ctx.fillStyle = `rgba(220,194,143,${alpha})`; ctx.beginPath(); ctx.arc(dot.x * width, dot.y * height, dot.r, 0, Math.PI * 2); ctx.fill(); if (frame % 3 === 0) dot.y -= .00009; if (dot.y < -.02) dot.y = 1.02; });
      frame++; raf = requestAnimationFrame(draw);
    };
    draw();
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else draw(); });
  };
  particleCanvases.forEach(setupParticles);

  const blushToggle = document.querySelector('#blushToggle');
  blushToggle?.addEventListener('click', () => {
    const enabled = blushToggle.getAttribute('aria-pressed') !== 'true';
    document.body.classList.toggle('blush-mode', enabled);
    blushToggle.setAttribute('aria-pressed', String(enabled));
    blushToggle.setAttribute('aria-label', enabled ? 'Turn off blush light' : 'Turn on blush light');
    blushToggle.querySelector('.blush-toggle-label').textContent = enabled ? 'BLUSH LIGHT ON' : 'BLUSH LIGHT';
  });
})();
