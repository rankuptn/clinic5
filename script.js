document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const hamburger = document.querySelector('.header__hamburger');
  const mobilePanel = document.querySelector('.mobile-panel');
  const panelLinks = document.querySelectorAll('.mobile-panel__link, .mobile-panel__cta');
  const openBadge = document.querySelector('.header__open-badge');
  const openLabel = document.querySelector('.header__open-label');

  /* ═══ LIVE OPEN/CLOSED BADGE ═══ */
  const updateOpenStatus = () => {
    const now = new Date();
    const istOffset = 5.5 * 60;
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utc + istOffset * 60000);
    const day = ist.getDay();
    const hours = ist.getHours();
    const minutes = ist.getMinutes();
    const time = hours + minutes / 60;

    let isOpen = false;
    if (day >= 1 && day <= 6) {
      isOpen = time >= 9 && time < 20;
    }
    if (day === 0) {
      isOpen = time >= 10 && time < 14;
    }

    if (openBadge && openLabel) {
      if (isOpen) {
        openBadge.classList.remove('is-closed');
        openLabel.textContent = 'Open Now';
      } else {
        openBadge.classList.add('is-closed');
        openLabel.textContent = 'Closed';
      }
    }
  };
  updateOpenStatus();
  setInterval(updateOpenStatus, 60000);

  /* ═══ STICKY HEADER ═══ */
  let lastScroll = 0;
  const onScroll = () => {
    const y = window.scrollY;
    if (header && !header.classList.contains('scrolled-always')) {
      if (y > 60) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    lastScroll = y;
  };

  let scrollTick = false;
  window.addEventListener('scroll', () => {
    if (!scrollTick) {
      requestAnimationFrame(() => {
        onScroll();
        scrollTick = false;
      });
      scrollTick = true;
    }
  }, { passive: true });

  /* ═══ HAMBURGER MENU ═══ */
  const openPanel = () => {
    if (!mobilePanel || !hamburger) return;
    hamburger.classList.add('is-active');
    hamburger.setAttribute('aria-expanded', 'true');
    mobilePanel.classList.add('is-open');

    const links = mobilePanel.querySelectorAll('.mobile-panel__link, .mobile-panel__cta');
    links.forEach((link, i) => {
      link.style.transitionDelay = `${(i + 1) * 60}ms`;
    });
  };

  const closePanel = () => {
    if (!mobilePanel || !hamburger) return;
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobilePanel.classList.remove('is-open');

    const links = mobilePanel.querySelectorAll('.mobile-panel__link, .mobile-panel__cta');
    links.forEach(link => {
      link.style.transitionDelay = '0ms';
    });
  };

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      if (mobilePanel.classList.contains('is-open')) {
        closePanel();
      } else {
        openPanel();
      }
    });
  }

  panelLinks.forEach(link => {
    link.addEventListener('click', () => closePanel());
  });

  document.addEventListener('click', (e) => {
    if (mobilePanel && mobilePanel.classList.contains('is-open') &&
        !mobilePanel.contains(e.target) && !hamburger.contains(e.target)) {
      closePanel();
    }
  });

  /* ═══ PARALLAX HERO ═══ */
  const heroBg = document.querySelector('.hero__bg img');
  if (heroBg) {
    let parallaxTick = false;
    window.addEventListener('scroll', () => {
      if (!parallaxTick) {
        requestAnimationFrame(() => {
          const scrolled = window.scrollY;
          if (scrolled < window.innerHeight) {
            heroBg.style.transform = `translateY(${scrolled * 0.35}px) scale(1.1)`;
          }
          parallaxTick = false;
        });
        parallaxTick = true;
      }
    }, { passive: true });
  }

  /* ═══ PARTICLE CANVAS ═══ */
  const canvas = document.getElementById('particle-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animating = true;
    const MAX_PARTICLES = 50;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 200);
    });

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.15 + 0.05;
        this.hue = Math.random() > 0.5 ? 20 : 35;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < -10 || this.x > canvas.width + 10 ||
            this.y < -10 || this.y > canvas.height + 10) {
          this.reset();
        }
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 60%, 65%, ${this.opacity})`;
        ctx.fill();
      }
    }

    for (let i = 0; i < MAX_PARTICLES; i++) {
      particles.push(new Particle());
    }

    const animateParticles = () => {
      if (!animating) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animateParticles);
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        animating = false;
      } else {
        animating = true;
        animateParticles();
      }
    });

    animateParticles();
  }

  /* ═══ SCROLL REVEAL (IntersectionObserver) ═══ */
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -80px 0px',
      threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  /* ═══ BEFORE/AFTER SLIDERS ═══ */
  document.querySelectorAll('.ba-slider').forEach(slider => {
    const before = slider.querySelector('.ba-slider__before');
    const handle = slider.querySelector('.ba-slider__handle');
    const handleCircle = slider.querySelector('.ba-slider__handle-circle');
    let isDragging = false;

    const updateSlider = (clientX) => {
      const rect = slider.getBoundingClientRect();
      let x = clientX - rect.left;
      x = Math.max(0, Math.min(x, rect.width));
      const percent = (x / rect.width) * 100;
      before.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
      handle.style.left = `${percent}%`;
      if (handleCircle) {
        handleCircle.setAttribute('aria-valuenow', Math.round(percent));
      }
    };

    slider.addEventListener('mousedown', (e) => {
      isDragging = true;
      updateSlider(e.clientX);
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (isDragging) updateSlider(e.clientX);
    });

    document.addEventListener('mouseup', () => {
      isDragging = false;
    });

    slider.addEventListener('touchstart', (e) => {
      isDragging = true;
      updateSlider(e.touches[0].clientX);
    }, { passive: true });

    slider.addEventListener('touchmove', (e) => {
      if (isDragging) {
        updateSlider(e.touches[0].clientX);
        e.preventDefault();
      }
    }, { passive: false });

    slider.addEventListener('touchend', () => {
      isDragging = false;
    });
  });

  /* ═══ REVIEW CAROUSEL ═══ */
  const reviewTrack = document.querySelector('.reviews__track');
  const reviewCards = document.querySelectorAll('.review-card');
  const prevBtn = document.querySelector('.reviews__arrow--prev');
  const nextBtn = document.querySelector('.reviews__arrow--next');
  const progressBar = document.querySelector('.reviews__progress-bar');

  if (reviewTrack && reviewCards.length > 0) {
    let currentSlide = 0;
    let autoTimer = null;
    let manualPause = false;
    let hovering = false;

    const goToSlide = (index) => {
      currentSlide = ((index % reviewCards.length) + reviewCards.length) % reviewCards.length;
      reviewTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
      restartProgress();
    };

    const restartProgress = () => {
      if (progressBar) {
        progressBar.classList.remove('animate');
        void progressBar.offsetWidth;
        progressBar.classList.add('animate');
      }
    };

    const startAuto = () => {
      stopAuto();
      if (hovering || manualPause) return;
      autoTimer = setInterval(() => {
        goToSlide(currentSlide + 1);
      }, 1500);
      restartProgress();
    };

    const stopAuto = () => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    };

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(currentSlide + 1);
        manualPause = true;
        stopAuto();
        setTimeout(() => {
          manualPause = false;
          startAuto();
        }, 3000);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(currentSlide - 1);
        manualPause = true;
        stopAuto();
        setTimeout(() => {
          manualPause = false;
          startAuto();
        }, 3000);
      });
    }

    const carousel = document.querySelector('.reviews__carousel');
    if (carousel) {
      carousel.addEventListener('mouseenter', () => {
        hovering = true;
        stopAuto();
      });
      carousel.addEventListener('mouseleave', () => {
        hovering = false;
        if (!manualPause) startAuto();
      });
    }

    startAuto();
  }

  /* ═══ STATS COUNTER ═══ */
  const statNumbers = document.querySelectorAll('.stat-item__number');
  if (statNumbers.length > 0) {
    let counted = false;
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !counted) {
          counted = true;
          statNumbers.forEach(el => {
            const target = parseInt(el.dataset.target, 10);
            const suffix = target === 1200 ? '+' : (target === 98 ? '%' : '+');
            const duration = 1800;
            const start = performance.now();

            const animate = (now) => {
              const elapsed = now - start;
              const progress = Math.min(elapsed / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              const current = Math.round(eased * target);
              el.textContent = current.toLocaleString('en-IN') + (progress >= 1 ? suffix : '');
              if (progress < 1) requestAnimationFrame(animate);
            };
            requestAnimationFrame(animate);
          });
        }
      });
    }, { threshold: 0.3 });

    const statsSection = document.getElementById('stats');
    if (statsSection) countObserver.observe(statsSection);
  }

  /* ═══ FAQ ACCORDION ═══ */
  document.querySelectorAll('.faq-item__question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('is-open');

      document.querySelectorAll('.faq-item.is-open').forEach(openItem => {
        openItem.classList.remove('is-open');
        openItem.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ═══ BOOKING FORM ═══ */
  const form = document.getElementById('booking-form');
  const successMsg = document.getElementById('booking-success');

  if (form) {
    const validate = () => {
      let valid = true;
      const name = form.querySelector('#patient-name');
      const phone = form.querySelector('#patient-phone');

      const nameGroup = name.closest('.form-group');
      const phoneGroup = phone.closest('.form-group');

      if (!name.value.trim()) {
        nameGroup.classList.add('has-error');
        valid = false;
      } else {
        nameGroup.classList.remove('has-error');
      }

      const phoneVal = phone.value.replace(/\D/g, '');
      if (phoneVal.length !== 10) {
        phoneGroup.classList.add('has-error');
        valid = false;
      } else {
        phoneGroup.classList.remove('has-error');
      }

      return valid;
    };

    form.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('blur', () => {
        const group = field.closest('.form-group');
        if (field.required && !field.value.trim()) {
          group.classList.add('has-error');
        } else if (field.id === 'patient-phone') {
          const phoneVal = field.value.replace(/\D/g, '');
          if (phoneVal.length !== 10) {
            group.classList.add('has-error');
          } else {
            group.classList.remove('has-error');
          }
        } else {
          group.classList.remove('has-error');
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) return;

      const name = form.querySelector('#patient-name').value.trim();
      const phone = form.querySelector('#patient-phone').value.trim();
      const service = form.querySelector('#patient-service').value || 'Not specified';
      const date = form.querySelector('#patient-date').value || 'Flexible';
      const message = form.querySelector('#patient-message').value.trim() || 'None';

      const waText = encodeURIComponent(
        `Hello Bright Smile Dental! I'd like to book an appointment.\n` +
        `Name: ${name}\nPhone: ${phone}\nService: ${service}\n` +
        `Preferred Date: ${date}\nMessage: ${message}`
      );
      window.open(`https://wa.me/916381636080?text=${waText}`, '_blank');

      /* Google Sheets — replace YOUR_GOOGLE_SCRIPT_URL with your deployed Apps Script web app URL */
      const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx9prCCq8Y9mGVdkG_hRNgYY6jluv_9VlbNEwxKnZVjmnBJa_3zLVbiG6FjAJw-DVU/exec';
      if (SCRIPT_URL) {
        const now = new Date();
        const leadDate = now.toLocaleDateString('en-GB').replace(/\//g, '-');
        const leadTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

        fetch(SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            leadDate: leadDate,
            leadTime: leadTime,
            name: name,
            phone: `'${phone}`, // Single quote forces Sheets to treat it as text
            treatment: service,
            preferredDate: date,
            description: message
          })
        }).catch(err => console.error('Sheet submission failed:', err));
      }

      form.reset();
      if (successMsg) successMsg.classList.add('is-visible');
      setTimeout(() => {
        if (successMsg) successMsg.classList.remove('is-visible');
      }, 5000);
    });
  }

  /* ═══ SMOOTH SCROLL FOR ANCHOR LINKS ═══ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
});
