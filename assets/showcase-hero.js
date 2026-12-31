import { Component } from '@theme/component';

/**
 * Showcase hero slideshow: slides sit in a scroll-snap track, so they swipe and scroll without
 * this script. It adds previous/next arrows, dots that follow the shown slide, and optional
 * autoplay. Autoplay never runs with reduced motion, pauses while the pointer or keyboard
 * focus is inside the slideshow or the page is hidden, and has a pause/play button.
 *
 * @typedef {object} Refs
 * @property {HTMLElement} track
 * @property {HTMLElement[]} [slides]
 * @property {HTMLButtonElement[]} [dots]
 * @property {HTMLButtonElement} [toggle]
 *
 * @extends {Component<Refs>}
 */
class ShowcaseHero extends Component {
  requiredRefs = ['track'];

  /** @type {AbortController | null} */
  #controller = null;

  /** @type {IntersectionObserver | null} */
  #observer = null;

  /** @type {number | undefined} */
  #timer;

  #active = 0;

  #paused = false;

  #hovering = false;

  #reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  connectedCallback() {
    super.connectedCallback();
    this.#setup();
  }

  updatedCallback() {
    super.updatedCallback();
    this.#setup();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#teardown();
  }

  /** @returns {HTMLElement[]} */
  get #slides() {
    return this.refs.slides ?? [];
  }

  get #interval() {
    return Number(this.dataset.autoplay) * 1000 || 0;
  }

  #teardown() {
    this.#controller?.abort();
    this.#controller = null;
    this.#observer?.disconnect();
    this.#observer = null;
    window.clearTimeout(this.#timer);
  }

  #setup() {
    this.#teardown();
    const slides = this.#slides;
    if (slides.length < 2) return;

    this.#controller = new AbortController();
    const { signal } = this.#controller;
    const { track } = this.refs;

    this.#observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.6) continue;
          const index = slides.indexOf(/** @type {HTMLElement} */ (entry.target));
          if (index >= 0) this.#setActive(index);
        }
      },
      { root: track, threshold: [0.6] }
    );
    for (const slide of slides) this.#observer.observe(slide);

    const slideshow = track.parentElement ?? this;
    slideshow.addEventListener('pointerenter', () => this.#setHover(true), { signal });
    slideshow.addEventListener('pointerleave', () => this.#setHover(false), { signal });
    slideshow.addEventListener('focusin', () => this.#setHover(true), { signal });
    slideshow.addEventListener('focusout', () => this.#setHover(false), { signal });
    document.addEventListener('visibilitychange', () => this.#schedule(), { signal });
    this.#reducedMotion.addEventListener('change', () => this.#schedule(), { signal });

    document.addEventListener(
      'shopify:block:select',
      (event) => {
        const { target } = event;
        if (!(target instanceof HTMLElement)) return;
        const index = slides.indexOf(target);
        if (index < 0) return;
        this.#paused = true;
        this.#goTo(index, false);
        this.#schedule();
      },
      { signal }
    );

    this.toggleAttribute('data-enhanced', true);
    this.#setActive(Math.min(this.#active, slides.length - 1));
  }

  previous() {
    const count = this.#slides.length;
    this.#goTo((this.#active - 1 + count) % count, true);
  }

  next() {
    this.#goTo((this.#active + 1) % this.#slides.length, true);
  }

  /** @param {MouseEvent} event */
  showSlide(event) {
    const button = event.target;
    if (!(button instanceof HTMLElement)) return;
    const index = Number(button.dataset.index) - 1;
    if (Number.isInteger(index) && index >= 0 && index < this.#slides.length) this.#goTo(index, true);
  }

  toggleAutoplay() {
    this.#paused = !this.#paused;
    this.#schedule();
  }

  /** @param {boolean} value */
  #setHover(value) {
    this.#hovering = value;
    this.#schedule();
  }

  /**
   * @param {number} index
   * @param {boolean} smooth
   */
  #goTo(index, smooth) {
    const slide = this.#slides[index];
    if (!slide) return;
    const { track } = this.refs;
    track.scrollTo({
      left: slide.offsetLeft - track.offsetLeft,
      behavior: smooth && !this.#reducedMotion.matches ? 'smooth' : 'auto',
    });
    this.#setActive(index);
  }

  /** @param {number} index */
  #setActive(index) {
    this.#active = index;
    (this.refs.dots ?? []).forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    this.#schedule();
  }

  #schedule() {
    window.clearTimeout(this.#timer);
    const { toggle } = this.refs;
    const interval = this.#interval;
    const allowed = interval > 0 && !this.#reducedMotion.matches;
    if (toggle) {
      toggle.hidden = !allowed;
      toggle.setAttribute('aria-pressed', String(this.#paused));
    }
    if (!allowed || this.#paused || this.#hovering || document.hidden) return;
    this.#timer = window.setTimeout(() => this.next(), interval);
  }
}

if (!customElements.get('showcase-hero-component')) {
  customElements.define('showcase-hero-component', ShowcaseHero);
}
