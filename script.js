document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Hero entrance animation ---------- */
  requestAnimationFrame(() => {
    document.querySelector('.hero-copy')?.classList.add('loaded');
    document.querySelector('.hero-media')?.classList.add('loaded');
  });

  /* ---------- Scroll reveal animations ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ---------- Welcome voice on load ---------- */
  (function playWelcome(){
    if (!window.speechSynthesis) return;
    const say = () => {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance("Welcome to Dr. Amr's page");
      utter.lang = 'en-US';
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    };
    // Try immediately; some browsers need voices loaded first.
    if (window.speechSynthesis.getVoices().length) {
      say();
    } else {
      window.speechSynthesis.onvoiceschanged = say;
      setTimeout(say, 400);
    }
    // Fallback: many browsers block audio until the user interacts with the page.
    // If nothing was spoken, play it on the very first click/tap/key anywhere.
    let spoken = false;
    window.speechSynthesis.addEventListener?.('start', () => { spoken = true; });
    const unlock = () => {
      if (!spoken) say();
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
    window.addEventListener('click', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    window.addEventListener('touchstart', unlock, { once: true });
  })();

  /* ---------- Year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Language switch ---------- */
  const html = document.documentElement;
  const langBtn = document.getElementById('langSwitch');
  const curLangLabel = langBtn.querySelector('.cur-lang');

  function applyLang(lang){
    html.setAttribute('data-lang', lang);
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    curLangLabel.textContent = lang === 'ar' ? 'EN' : 'عربي';
    window.speechSynthesis.cancel();
  }

  langBtn.addEventListener('click', () => {
    const next = html.getAttribute('data-lang') === 'ar' ? 'en' : 'ar';
    applyLang(next);
  });

  /* ---------- Mobile nav ---------- */
  const burger = document.getElementById('burger');
  const mainNav = document.getElementById('mainNav');
  burger.addEventListener('click', () => mainNav.classList.toggle('open'));
  mainNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mainNav.classList.remove('open')));

  /* ---------- Service tabs ---------- */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.querySelector(`.tab-panel[data-panel="${btn.dataset.tab}"]`).classList.add('active');
    });
  });

  /* ---------- Slider ---------- */
  const slidesWrap = document.querySelector('.slides');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const dotsWrap = document.getElementById('sliderDots');
  let current = 0;
  let autoTimer;

  slides.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function goTo(index){
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startAuto(){
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 5000);
  }

  const sliderEl = document.getElementById('slider');
  document.getElementById('nextBtn').addEventListener('click', () => { goTo(current + 1); startAuto(); });
  document.getElementById('prevBtn').addEventListener('click', () => { goTo(current - 1); startAuto(); });
  startAuto();

  if (sliderEl) {
    sliderEl.addEventListener('mouseenter', () => clearInterval(autoTimer));
    sliderEl.addEventListener('mouseleave', startAuto);

    let touchStartX = 0;
    sliderEl.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    sliderEl.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        goTo(dx > 0 ? current - 1 : current + 1);
        startAuto();
      }
    }, { passive: true });
  }

  /* ---------- Text-to-speech (Listen buttons) ---------- */
  const synth = window.speechSynthesis;

  function speakText(text, btn){
    if (!synth) return;
    if (synth.speaking) {
      synth.cancel();
      document.querySelectorAll('.speaking').forEach(b => b.classList.remove('speaking'));
      if (btn && btn.dataset.wasSpeaking === '1') { btn.dataset.wasSpeaking = '0'; return; }
    }
    const lang = html.getAttribute('data-lang');
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    utter.rate = 0.98;
    if (btn) {
      btn.classList.add('speaking');
      btn.dataset.wasSpeaking = '1';
      utter.onend = () => { btn.classList.remove('speaking'); btn.dataset.wasSpeaking = '0'; };
    }
    synth.speak(utter);
  }

  document.querySelectorAll('[data-speak-target]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.speakTarget;
      const source = document.getElementById(targetId) || document.getElementById(targetId + '-txt');
      let text = '';
      if (source) {
        text = source.textContent.trim();
      } else {
        text = btn.closest('section')?.querySelector('.about-text, .lead')?.textContent.trim() || '';
      }
      speakText(text, btn);
    });
  });

  /* ---------- Contact form -> WhatsApp ---------- */
  const form = document.getElementById('contactForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const lang = html.getAttribute('data-lang');
    const text = lang === 'ar'
      ? `مرحبًا د. عمرو، اسمي ${name} (${email})، رسالتي: ${message}`
      : `Hello Dr. Amr, my name is ${name} (${email}). Message: ${message}`;
    window.open(`https://wa.me/966539093992?text=${encodeURIComponent(text)}`, '_blank');
  });

});
