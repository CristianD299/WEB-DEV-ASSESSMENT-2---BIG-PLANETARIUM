/**
 * Big Planetarium – main.js
 *
 * Features:
 *  1. Animated star-field canvas (home page)
 *  2. Mobile navigation toggle (with aria-expanded)
 *  3. Accessible accordion (planets page)
 *  4. Contact form validation with accessible error messages
 */

'use strict';

/* ================================================================
   1. STAR-FIELD CANVAS
   Generates a randomly-placed star field on the home page hero.
   The canvas is aria-hidden, so it's purely decorative.
   ================================================================ */

/**
 * Initialises a star-field on a given canvas element.
 * @param {HTMLCanvasElement} canvas
 */
function initStarCanvas(canvas) {
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let stars = [];
  let animationId;

  /**
   * Creates an array of star objects with random positions,
   * sizes and twinkle speeds.
   */
  function createStars() {
    stars = [];
    const count = Math.floor((canvas.width * canvas.height) / 4000);
    for (let i = 0; i < count; i++) {
      stars.push({
        x:      Math.random() * canvas.width,
        y:      Math.random() * canvas.height,
        radius: Math.random() * 1.5 + 0.3,
        alpha:  Math.random(),
        delta:  (Math.random() - 0.5) * 0.008   // twinkle speed
      });
    }
  }

  /**
   * Draws all stars onto the canvas for one animation frame.
   */
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    stars.forEach(star => {
      // Update twinkle
      star.alpha += star.delta;
      if (star.alpha <= 0 || star.alpha >= 1) star.delta *= -1;

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
      ctx.fill();
    });

    animationId = requestAnimationFrame(draw);
  }

  /**
   * Resizes the canvas to fill its container and re-distributes stars.
   */
  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    createStars();
  }

  // Initialise
  resize();
  draw();

  // Re-generate stars on window resize
  window.addEventListener('resize', resize);

  // Pause animation when tab is hidden (performance / battery)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animationId);
    } else {
      draw();
    }
  });
}


/* ================================================================
   2. MOBILE NAVIGATION TOGGLE
   Toggles the mobile nav open/closed and updates aria-expanded
   so screen readers announce the state change.
   ================================================================ */

/**
 * Sets up the mobile navigation toggle button.
 */
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const nav    = document.getElementById('primary-nav');

  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';

    // Update aria-expanded (WCAG 4.1.2 – Name, Role, Value)
    toggle.setAttribute('aria-expanded', String(!isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');

    // Toggle visible class
    nav.classList.toggle('open', !isOpen);
  });

  // Close nav if user presses Escape (WCAG 2.1.2 – No Keyboard Trap)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      toggle.focus(); // return focus to toggle
    }
  });

  // Close nav on outside click
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
    }
  });
}


/* ================================================================
   3. ACCESSIBLE ACCORDION
   Implements ARIA accordion pattern:
   - Button has aria-expanded and aria-controls
   - Panel has role="region" and aria-labelledby
   - Panel uses the HTML hidden attribute for show/hide
   - Keyboard: Enter/Space toggle, Up/Down move focus between triggers
   ================================================================ */

/**
 * Initialises all accordion components on the page.
 */
function initAccordion() {
  const accordions = document.querySelectorAll('.accordion');

  accordions.forEach(accordion => {
    const triggers = Array.from(accordion.querySelectorAll('.accordion-trigger'));

    triggers.forEach((trigger, index) => {
      const panelId = trigger.getAttribute('aria-controls');
      const panel   = document.getElementById(panelId);

      if (!panel) return;

      // Click handler
      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        // Toggle this panel
        trigger.setAttribute('aria-expanded', String(!isExpanded));
        panel.hidden = isExpanded; // HTML hidden attribute
      });

      // Keyboard navigation (WCAG 2.1.1 – Keyboard)
      trigger.addEventListener('keydown', (e) => {
        let targetIndex;

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          targetIndex = (index + 1) % triggers.length;
          triggers[targetIndex].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          targetIndex = (index - 1 + triggers.length) % triggers.length;
          triggers[targetIndex].focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          triggers[0].focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          triggers[triggers.length - 1].focus();
        }
      });
    });
  });
}


/* ================================================================
   4. CONTACT FORM VALIDATION
   Client-side validation with accessible error messages:
   - Errors linked to inputs via aria-describedby
   - aria-invalid set on invalid fields (WCAG 3.3.1)
   - Success announced via aria-live region (WCAG 4.1.3)
   ================================================================ */

/**
 * Returns a validation error message for a given input, or '' if valid.
 * @param {HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement} field
 * @returns {string}
 */
function getFieldError(field) {
  const value = field.value.trim();

  if (field.required && value === '') {
    return `${getLabelText(field)} is required.`;
  }

  if (field.type === 'email' && value !== '') {
    // Basic email pattern check
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(value)) {
      return 'Please enter a valid email address (e.g. name@example.com).';
    }
  }

  if (field.type === 'number' && value !== '') {
    const num = Number(value);
    if (isNaN(num) || num < 1) {
      return 'Please enter a number greater than 0.';
    }
  }

  return ''; // valid
}

/**
 * Gets the visible label text for a form field.
 * @param {HTMLElement} field
 * @returns {string}
 */
function getLabelText(field) {
  const label = document.querySelector(`label[for="${field.id}"]`);
  if (!label) return 'This field';
  // Strip asterisk text from the label
  return label.textContent.replace('*', '').replace('required', '').trim();
}

/**
 * Shows or clears an error for a single field.
 * @param {HTMLElement} field
 * @param {string} message
 */
function setFieldError(field, message) {
  const errorEl = document.getElementById(`${field.id}-error`);

  if (message) {
    field.setAttribute('aria-invalid', 'true');
    if (errorEl) errorEl.textContent = message;
  } else {
    field.removeAttribute('aria-invalid');
    if (errorEl) errorEl.textContent = '';
  }
}

/**
 * Initialises the contact form on visit.html.
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const statusEl = document.getElementById('form-status');

  // Validate each required field on blur (WCAG 3.3.1)
  const fields = form.querySelectorAll('input, select, textarea');
  fields.forEach(field => {
    field.addEventListener('blur', () => {
      setFieldError(field, getFieldError(field));
    });

    // Clear error as user types / changes value
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') {
        setFieldError(field, getFieldError(field));
      }
    });
  });

  // Submit handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let hasErrors = false;
    let firstErrorField = null;

    // Validate all fields
    fields.forEach(field => {
      const error = getFieldError(field);
      setFieldError(field, error);

      if (error) {
        hasErrors = true;
        if (!firstErrorField) firstErrorField = field;
      }
    });

    if (hasErrors) {
      // Move focus to first error field (WCAG 3.3.1)
      firstErrorField.focus();

      // Announce error summary via aria-live region
      statusEl.className = 'form-status error';
      statusEl.textContent = 'There are errors in the form. Please check the highlighted fields and try again.';
      return;
    }

    // All valid – simulate submission (demo site, no backend)
    statusEl.className = 'form-status success';
    statusEl.textContent = '✓ Thank you! Your message has been sent. We\'ll get back to you within two working days.';

    // Clear the form
    form.reset();
    fields.forEach(field => {
      field.removeAttribute('aria-invalid');
    });

    // Move focus to the status message so screen readers read it
    statusEl.setAttribute('tabindex', '-1');
    statusEl.focus();
  });
}


/* ================================================================
   INITIALISE ON DOM READY
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Star canvas (home page only)
  const starCanvas = document.getElementById('star-canvas');
  if (starCanvas) {
    initStarCanvas(starCanvas);
  }

  // Mobile nav (all pages)
  initMobileNav();

  // Accordion (planets page)
  initAccordion();

  // Contact form (visit page)
  initContactForm();
});
