document.addEventListener('DOMContentLoaded', () => {
  // --- Autoplay Force & Browser Autoplay Bypass ---
  const forceAutoplay = () => {
    const videos = document.querySelectorAll('video');
    videos.forEach(video => {
      video.muted = true;
      video.playsInline = true;
      video.loop = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('loop', '');
      
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          // Silent catch to prevent console logging flood
        });
      }
    });
  };
  
  // Force play immediately on load
  forceAutoplay();
  
  // Also force play on any user interaction to bypass strict browser policies
  const handleUserInteraction = () => {
    forceAutoplay();
    document.removeEventListener('click', handleUserInteraction);
    document.removeEventListener('touchstart', handleUserInteraction);
    document.removeEventListener('scroll', handleUserInteraction);
  };
  
  document.addEventListener('click', handleUserInteraction);
  document.addEventListener('touchstart', handleUserInteraction);
  document.addEventListener('scroll', handleUserInteraction);

  // --- FAQ Accordion Logic ---
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const header = item.querySelector('.faq-header');
    const body = item.querySelector('.faq-body');
    
    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all other FAQ items first
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.querySelector('.faq-body').style.maxHeight = null;
      });
      
      if (!isActive) {
        item.classList.add('active');
        // Set dynamic height for transition
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });

  // --- Drag-to-Scroll & Arrow Button Carousel Logic ---
  const initCarousel = (trackElement, prevBtn, nextBtn) => {
    if (!trackElement) return;

    let isDown = false;
    let startX;
    let scrollLeft;

    // Mouse drag events
    trackElement.addEventListener('mousedown', (e) => {
      isDown = true;
      trackElement.classList.add('active');
      startX = e.pageX - trackElement.offsetLeft;
      scrollLeft = trackElement.scrollLeft;
    });

    trackElement.addEventListener('mouseleave', () => {
      isDown = false;
      trackElement.classList.remove('active');
    });

    trackElement.addEventListener('mouseup', () => {
      isDown = false;
      trackElement.classList.remove('active');
    });

    trackElement.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - trackElement.offsetLeft;
      const walk = (x - startX) * 1.5; // Drag speed multiplier
      trackElement.scrollLeft = scrollLeft - walk;
    });

    // Touch events for mobile
    trackElement.addEventListener('touchstart', (e) => {
      startX = e.touches[0].pageX - trackElement.offsetLeft;
      scrollLeft = trackElement.scrollLeft;
    });

    trackElement.addEventListener('touchmove', (e) => {
      const x = e.touches[0].pageX - trackElement.offsetLeft;
      const walk = (x - startX) * 1.2;
      trackElement.scrollLeft = scrollLeft - walk;
    });

    // Arrow navigation
    if (prevBtn && nextBtn) {
      prevBtn.addEventListener('click', () => {
        const itemWidth = trackElement.firstElementChild ? trackElement.firstElementChild.getBoundingClientRect().width : 200;
        trackElement.scrollBy({ left: -(itemWidth + 12) * 2, behavior: 'smooth' });
      });

      nextBtn.addEventListener('click', () => {
        const itemWidth = trackElement.firstElementChild ? trackElement.firstElementChild.getBoundingClientRect().width : 200;
        trackElement.scrollBy({ left: (itemWidth + 12) * 2, behavior: 'smooth' });
      });
    }
  };

  // Video carousel elements
  const videoTrack = document.querySelector('.videos-track');
  const videoPrev = document.querySelector('.video-prev');
  const videoNext = document.querySelector('.video-next');
  initCarousel(videoTrack, videoPrev, videoNext);

  // Ad images grid carousel elements
  const adsTrack = document.querySelector('.grid-track');
  const adsPrev = document.querySelector('.ads-prev');
  const adsNext = document.querySelector('.ads-next');
  initCarousel(adsTrack, adsPrev, adsNext);

  // AI faces rows (just drag, no arrows needed)
  const facesTrack1 = document.querySelector('.faces-track-1');
  const facesTrack2 = document.querySelector('.faces-track-2');
  initCarousel(facesTrack1);
  initCarousel(facesTrack2);

  // --- Auto-Sliding Carousel Engine ---
  const initAutoSlide = (trackElement, speed = 0.5) => {
    if (!trackElement) return;
    
    let isPaused = false;
    let currentScroll = trackElement.scrollLeft;
    
    // Pause auto slide on hover or touch
    trackElement.addEventListener('mouseenter', () => isPaused = true);
    trackElement.addEventListener('mouseleave', () => isPaused = false);
    trackElement.addEventListener('touchstart', () => {
      isPaused = true;
      currentScroll = trackElement.scrollLeft;
    }, { passive: true });
    trackElement.addEventListener('touchend', () => {
      isPaused = false;
      currentScroll = trackElement.scrollLeft;
    });
    
    // Pause when dragging starts and resume when it ends
    trackElement.addEventListener('mousedown', () => {
      isPaused = true;
      currentScroll = trackElement.scrollLeft;
    });
    trackElement.addEventListener('mouseup', () => {
      isPaused = false;
      currentScroll = trackElement.scrollLeft;
    });
    
    const slideStep = () => {
      if (!isPaused) {
        currentScroll += speed;
        trackElement.scrollLeft = Math.floor(currentScroll);
        
        // Loop back to start when reaching the end of the scroll width
        if (trackElement.scrollLeft >= trackElement.scrollWidth - trackElement.clientWidth - 1) {
          currentScroll = 0;
          trackElement.scrollLeft = 0;
        }
      } else {
        // Sync our accumulator back if the user scrolls/drags manually
        currentScroll = trackElement.scrollLeft;
      }
      requestAnimationFrame(slideStep);
    };
    requestAnimationFrame(slideStep);
  };

  // Launch continuous smooth auto-sliding for all gallery elements
  initAutoSlide(videoTrack, 0.4);
  initAutoSlide(adsTrack, 0.35);
  initAutoSlide(facesTrack1, 0.45);
  initAutoSlide(facesTrack2, 0.4);

  // --- Checkout Simulation Logic ---
  const checkoutModal = document.getElementById('checkout-modal');
  const checkoutOverlay = checkoutModal.querySelector('.checkout-overlay');
  const checkoutClose = checkoutModal.querySelector('.checkout-close');
  const checkoutForm = document.getElementById('checkout-form');
  const checkoutFormView = document.getElementById('checkout-form-view');
  const checkoutSuccessView = document.getElementById('checkout-success-view');
  // Include discount grab button
  const buyButtons = document.querySelectorAll('.cta-btn, .hero-cta-btn, .last-chance-btn, .cta-btn-block, .discount-grab-btn');

  const openCheckout = (e) => {
    e.preventDefault();
    
    // Dynamic price updates depending on clicked button
    const clickedBtn = e.currentTarget;
    const isDiscount = clickedBtn.classList.contains('discount-grab-btn');
    
    const modalTotalVal = checkoutModal.querySelector('.checkout-total-val');
    const modalSubmitBtn = checkoutModal.querySelector('.checkout-submit');
    const modalTicketVal = checkoutModal.querySelector('.checkout-row-val');
    
    if (isDiscount) {
      modalTicketVal.textContent = 'Live AI Ad Creation (Discounted)';
      modalTotalVal.textContent = '₹499';
      modalSubmitBtn.textContent = 'Submit Payment — ₹499';
    } else {
      modalTicketVal.textContent = 'Live AI Ad Creation';
      modalTotalVal.textContent = '₹999';
      modalSubmitBtn.textContent = 'Submit Payment — ₹999';
    }

    checkoutFormView.style.display = 'block';
    checkoutSuccessView.style.display = 'none';
    checkoutForm.reset();
    checkoutModal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Lock background scrolling
  };

  const closeCheckout = () => {
    checkoutModal.classList.remove('active');
    document.body.style.overflow = 'auto'; // Restore scrolling
  };

  buyButtons.forEach(btn => {
    btn.addEventListener('click', openCheckout);
  });

  checkoutClose.addEventListener('click', closeCheckout);
  checkoutOverlay.addEventListener('click', closeCheckout);

  // --- Beautiful Native Canvas Confetti Particle System ---
  class ConfettiParticle {
    constructor(canvasWidth, canvasHeight) {
      this.w = canvasWidth;
      this.h = canvasHeight;
      this.x = Math.random() * this.w;
      this.y = Math.random() * -this.h - 20; // Start above viewport
      this.size = Math.random() * 6 + 5; // Size between 5px and 11px
      this.width = this.size * (Math.random() > 0.5 ? 1 : 1.5); // Rectangles and squares
      this.height = this.size;
      
      // Vibrant celebration colors
      const colors = [
        '#ffd700', // gold yellow
        '#ff5c5c', // soft red
        '#4db8ff', // sky blue
        '#ffb84d', // warm orange
        '#e066ff', // pastel purple
        '#00ffcc', // bright teal
        '#ffffff', // white
        '#ffca28'  // gold yellow
      ];
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.opacity = Math.random() * 0.4 + 0.6;
      
      // Falling and drifting mechanics
      this.vx = Math.random() * 2 - 1;
      this.vy = Math.random() * 3 + 2.5; // Natural gravity speed
      
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 4 - 2;
      
      // Wave flutter properties
      this.flutterSpeed = Math.random() * 0.02 + 0.01;
      this.flutterOffset = Math.random() * Math.PI;
    }

    update() {
      this.y += this.vy;
      this.rotation += this.rotationSpeed;
      this.x += this.vx + Math.sin(this.y * this.flutterSpeed + this.flutterOffset) * 0.5;
      
      // Gentle fade out as they reach the lower screen portion
      if (this.y > this.h - 120) {
        this.opacity -= 0.015;
      }
    }

    draw(ctx) {
      if (this.opacity <= 0) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
      ctx.restore();
    }
  }

  const triggerCelebration = () => {
    const canvas = document.createElement('canvas');
    canvas.id = 'confetti-canvas';
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '9999';
    document.body.appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    const particles = [];
    const maxParticles = 180;
    for (let i = 0; i < maxParticles; i++) {
      particles.push(new ConfettiParticle(canvas.width, canvas.height));
    }
    
    let animId;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      let activeCount = 0;
      particles.forEach(p => {
        p.update();
        p.draw(ctx);
        if (p.opacity > 0 && p.y < canvas.height) {
          activeCount++;
        }
      });
      
      if (activeCount > 0) {
        animId = requestAnimationFrame(animate);
      } else {
        cancelAnimationFrame(animId);
        window.removeEventListener('resize', resizeCanvas);
        canvas.remove();
      }
    };
    animate();
  };

  // --- Dynamic Bottom Discount Banner & 10-Min Timer Countdown ---
  const discountBanner = document.getElementById('discount-banner');
  const discountClose = document.getElementById('discount-close');
  const timerCountdown = document.querySelector('.timer-countdown');

  // Slide-in discount banner & trigger celebration confetti exactly after a 3-second delay
  setTimeout(() => {
    if (discountBanner) {
      discountBanner.classList.add('active');
      document.body.classList.add('discount-banner-active');
      triggerCelebration(); // Launch canvas confetti rain
    }
  }, 3000);

  if (discountClose) {
    discountClose.addEventListener('click', () => {
      discountBanner.classList.remove('active');
      document.body.classList.remove('discount-banner-active');
    });
  }

  // 10 minute countdown timer: 10 * 60 = 600 seconds
  let timeLeft = 600; 
  const startTimer = () => {
    if (!timerCountdown) return;
    
    const interval = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        clearInterval(interval);
        timerCountdown.textContent = '00:00';
        return;
      }
      
      const minutes = Math.floor(timeLeft / 60);
      const seconds = timeLeft % 60;
      
      const formattedMin = String(minutes).padStart(2, '0');
      const formattedSec = String(seconds).padStart(2, '0');
      
      timerCountdown.textContent = `${formattedMin}:${formattedSec}`;
    }, 1000);
  };
  startTimer();

  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const submitBtn = checkoutForm.querySelector('.checkout-submit');
    const originalText = submitBtn.textContent;
    
    // Animate payment processing state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing Payment...';
    
    setTimeout(() => {
      // Simulate successful payment confirmation
      checkoutFormView.style.display = 'none';
      checkoutSuccessView.style.display = 'flex';
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
      
      // Auto close after 3.5 seconds
      setTimeout(() => {
        closeCheckout();
      }, 3500);
    }, 2000);
  });
});
