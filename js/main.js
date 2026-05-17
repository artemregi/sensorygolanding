/* ============================================================
   SENSORY.GO — Main JavaScript
   ============================================================ */

(function () {
  'use strict';

  /* ── 1. STICKY HEADER ──────────────────────────────────────── */
  const header = document.getElementById('header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 80);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── 2. MOBILE BURGER ──────────────────────────────────────── */
  const burger   = document.getElementById('burger');
  const mobileNav = document.getElementById('mobileNav');
  if (burger && mobileNav) {
    burger.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    // Close on link click
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        burger.setAttribute('aria-expanded', false);
        document.body.style.overflow = '';
      });
    });
  }

  /* ── 3. SCROLL REVEAL (IntersectionObserver) ───────────────── */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          // Stagger delay for sibling elements
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, Number(delay));
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  // Add stagger delays to grid children
  document.querySelectorAll('.approach__grid .reveal, .services__grid .reveal, .locations__grid .reveal').forEach((el, i) => {
    el.dataset.delay = (i % 4) * 80;
  });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ── 4. COUNTER ANIMATION ──────────────────────────────────── */
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounters(entry.target.closest('.proof-bar__inner'));
          counterObserver.disconnect();
        }
      });
    },
    { threshold: 0.5 }
  );

  const proofBar = document.querySelector('.proof-bar__inner');
  if (proofBar) counterObserver.observe(proofBar);

  function animateCounters(container) {
    if (!container) return;
    container.querySelectorAll('[data-target]').forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease out cubic
        el.textContent = Math.floor(eased * target).toLocaleString('ru');
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString('ru');
      };
      requestAnimationFrame(tick);
    });
  }

  /* ── 5. FAQ ACCORDION ──────────────────────────────────────── */
  document.querySelectorAll('.faq-item__q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item.open').forEach(el => {
        el.classList.remove('open');
        el.querySelector('.faq-item__q').setAttribute('aria-expanded', false);
      });

      // Open clicked (if wasn't open)
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', true);
      }
    });
  });

  /* ── 6. SERVICES FILTER TABS ───────────────────────────────── */
  const tabBtns  = document.querySelectorAll('.tab-btn');
  const svcCards = document.querySelectorAll('.svc-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active tab
      tabBtns.forEach(b => b.classList.remove('tab-btn--active'));
      btn.classList.add('tab-btn--active');

      // Filter cards
      svcCards.forEach(card => {
        const cat = card.dataset.cat;
        const show = filter === 'all' || cat === filter || cat === 'all';
        card.classList.toggle('hidden', !show);
      });
    });
  });

  /* ── 7. VIDEO PLAY BUTTONS ─────────────────────────────────── */
  function initVideoPlayButtons() {
    // For each video + play button pair
    document.querySelectorAll('.video-card__wrap, .specialists__video-wrap, .specialists__light-video-wrap').forEach(wrap => {
      const video  = wrap.querySelector('video');
      const playBtn = wrap.querySelector('.video-card__play, .specialists__play');
      if (!video || !playBtn) return;

      const togglePlay = () => {
        if (video.paused) {
          video.play();
          playBtn.style.opacity = '0';
          playBtn.style.pointerEvents = 'none';
        } else {
          video.pause();
          playBtn.style.opacity = '1';
          playBtn.style.pointerEvents = '';
        }
      };

      playBtn.addEventListener('click', togglePlay);
      video.addEventListener('click', togglePlay);

      // Show play button again when video ends or pauses
      video.addEventListener('pause', () => {
        playBtn.style.opacity = '1';
        playBtn.style.pointerEvents = '';
      });
      video.addEventListener('ended', () => {
        playBtn.style.opacity = '1';
        playBtn.style.pointerEvents = '';
      });
    });

    // Service card videos — play on hover, pause on leave
    document.querySelectorAll('.svc-card').forEach(card => {
      const video  = card.querySelector('.svc-card__video');
      const playBtn = card.querySelector('.svc-card__play');
      if (!video) return;

      // Hover: autoplay muted
      card.addEventListener('mouseenter', () => {
        video.play().catch(() => {});
        if (playBtn) { playBtn.style.opacity = '0'; }
      });
      card.addEventListener('mouseleave', () => {
        video.pause();
        if (playBtn) { playBtn.style.opacity = '1'; }
      });

      // Click play button: unmute + fullscreen-ish
      if (playBtn) {
        playBtn.addEventListener('click', (e) => {
          e.preventDefault();
          if (video.paused) {
            video.muted = false;
            video.play().catch(() => {});
            playBtn.style.opacity = '0';
          }
        });
      }
    });

    // Approach card videos — play on hover
    document.querySelectorAll('.approach-card').forEach(card => {
      const video = card.querySelector('.approach-card__video');
      if (!video) return;
      card.addEventListener('mouseenter', () => video.play().catch(() => {}));
      card.addEventListener('mouseleave', () => video.pause());
    });
  }

  initVideoPlayButtons();

  /* ── 7b. GALLERY & REVIEW VIDEO PLAY BUTTONS ───────────────── */
  function initGalleryVideos() {
    // .mgallery-item (trainer gallery + lessons gallery)
    document.querySelectorAll('.mgallery-item').forEach(item => {
      const video   = item.querySelector('.mgallery-item__video');
      const playBtn = item.querySelector('.mgallery-item__play');
      if (!video) return;

      const togglePlay = () => {
        if (video.paused) {
          // Pause all other gallery videos first
          document.querySelectorAll('.mgallery-item__video').forEach(v => {
            if (v !== video) { v.pause(); }
          });
          document.querySelectorAll('.mgallery-item__play').forEach(p => {
            p.style.opacity = '1'; p.style.pointerEvents = '';
          });
          video.muted = false;
          video.play().catch(() => {});
          if (playBtn) { playBtn.style.opacity = '0'; playBtn.style.pointerEvents = 'none'; }
        } else {
          video.pause();
          if (playBtn) { playBtn.style.opacity = '1'; playBtn.style.pointerEvents = ''; }
        }
      };

      if (playBtn) playBtn.addEventListener('click', togglePlay);
      video.addEventListener('click', togglePlay);

      video.addEventListener('pause', () => {
        if (playBtn) { playBtn.style.opacity = '1'; playBtn.style.pointerEvents = ''; }
      });
      video.addEventListener('ended', () => {
        if (playBtn) { playBtn.style.opacity = '1'; playBtn.style.pointerEvents = ''; }
      });
    });

    // .rvideo-card (video reviews)
    document.querySelectorAll('.rvideo-card').forEach(card => {
      const video   = card.querySelector('.rvideo-card__video');
      const playBtn = card.querySelector('.rvideo-card__play');
      if (!video) return;

      const togglePlay = () => {
        if (video.paused) {
          // Pause all other review videos
          document.querySelectorAll('.rvideo-card__video').forEach(v => {
            if (v !== video) { v.pause(); }
          });
          document.querySelectorAll('.rvideo-card__play').forEach(p => {
            p.style.opacity = '1'; p.style.pointerEvents = '';
          });
          video.muted = false;
          video.play().catch(() => {});
          if (playBtn) { playBtn.style.opacity = '0'; playBtn.style.pointerEvents = 'none'; }
        } else {
          video.pause();
          if (playBtn) { playBtn.style.opacity = '1'; playBtn.style.pointerEvents = ''; }
        }
      };

      if (playBtn) playBtn.addEventListener('click', togglePlay);
      video.addEventListener('click', togglePlay);

      video.addEventListener('pause', () => {
        if (playBtn) { playBtn.style.opacity = '1'; playBtn.style.pointerEvents = ''; }
      });
      video.addEventListener('ended', () => {
        if (playBtn) { playBtn.style.opacity = '1'; playBtn.style.pointerEvents = ''; }
      });
    });
  }

  initGalleryVideos();

  /* ── 8. LAZY VIDEO AUTOPLAY (viewport) ────────────────────── */
  // Hero video and seminar background — play when in viewport
  const lazyVideoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        const video = entry.target;
        if (entry.isIntersecting) {
          if (video.dataset.src) {
            video.src = video.dataset.src;
            video.removeAttribute('data-src');
          }
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: 0.25 }
  );

  document.querySelectorAll('.hero__video, .seminar__bg-video, .about__video').forEach(v => {
    lazyVideoObserver.observe(v);
  });

  /* ── 9. FLOATING WHATSAPP BUTTON ───────────────────────────── */
  const floatWa = document.getElementById('floatWa');
  if (floatWa) {
    const floatObserver = new IntersectionObserver(
      (entries) => {
        // Show float button when hero is not visible
        entries.forEach(entry => {
          floatWa.classList.toggle('visible', !entry.isIntersecting);
        });
      },
      { threshold: 0.1 }
    );
    const heroSection = document.getElementById('hero');
    if (heroSection) floatObserver.observe(heroSection);
  }

  /* ── 10. DIAGNOSES MODAL ───────────────────────────────────── */
  window.openDiagnosesModal = function () {
    const modal = document.getElementById('diagnosesModal');
    if (modal) {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  };
  window.closeDiagnosesModal = function () {
    const modal = document.getElementById('diagnosesModal');
    if (modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
  };
  // Close modal on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') window.closeDiagnosesModal();
  });

  /* ── 11. SMOOTH ANCHOR SCROLL ──────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const headerH = header ? header.offsetHeight : 0;
        const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ── 12. ACTIVE NAV LINK (scroll spy) ─────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.header__link');

  if (sections.length && navLinks.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach(link => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { threshold: 0.45 }
    );
    sections.forEach(s => spyObserver.observe(s));
  }

  /* ── 13. REVIEWS TRACK — pause on focus ───────────────────── */
  const reviewsTrack = document.getElementById('reviewsTrack');
  if (reviewsTrack) {
    reviewsTrack.querySelectorAll('.review-card').forEach(card => {
      card.addEventListener('focusin', () => {
        reviewsTrack.style.animationPlayState = 'paused';
      });
      card.addEventListener('focusout', () => {
        reviewsTrack.style.animationPlayState = 'running';
      });
    });
  }

  /* ── 14. MOBILE CAROUSEL DOTS ─────────────────────────────── */
  function initCarouselDots() {
    if (window.innerWidth > 767) return;

    const carousels = [
      { track: document.querySelector('.approach__grid'),       itemSel: '.approach-card' },
      { track: document.querySelector('.services__grid'),       itemSel: '.svc-card' },
      { track: document.querySelector('.review-videos__grid'),  itemSel: '.rvideo-card' },
      { track: document.querySelector('.arsen__videos'),        itemSel: '.video-card' },
      { track: document.querySelector('#trainerGallery .media-gallery__track'), itemSel: '.mgallery-item' },
      { track: document.querySelector('#gallery .media-gallery__track'),        itemSel: '.mgallery-item' },
    ];

    carousels.forEach(({ track, itemSel }) => {
      if (!track) return;
      const items = track.querySelectorAll(itemSel);
      if (items.length < 2) return;

      // Build dots
      const wrap = document.createElement('div');
      wrap.className = 'carousel-dots';
      items.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Слайд ${i + 1}`);
        dot.addEventListener('click', () => {
          const itemW = items[i].getBoundingClientRect().width;
          track.scrollTo({ left: i * (itemW + 16), behavior: 'smooth' });
        });
        wrap.appendChild(dot);
      });

      // Insert dots after the track's parent
      track.closest('.media-gallery, .approach__grid, .services__grid, .review-videos__grid, .arsen__videos')
        ?.after(wrap) || track.parentElement.after(wrap);

      // Update active dot on scroll
      const dots = wrap.querySelectorAll('.carousel-dot');
      track.addEventListener('scroll', () => {
        const itemW = items[0]?.getBoundingClientRect().width || 1;
        const idx = Math.round(track.scrollLeft / (itemW + 16));
        dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      }, { passive: true });
    });
  }

  initCarouselDots();

  /* ── 14. HERO REVEAL STAGGER ───────────────────────────────── */
  // Trigger hero elements with delay on page load
  window.addEventListener('load', () => {
    const heroContent = document.querySelector('.hero__content.reveal');
    const heroMedia   = document.querySelector('.hero__media.reveal');
    if (heroContent) {
      setTimeout(() => heroContent.classList.add('visible'), 100);
    }
    if (heroMedia) {
      setTimeout(() => heroMedia.classList.add('visible'), 300);
    }
  });

})();
