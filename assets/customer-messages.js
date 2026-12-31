import { Component } from '@theme/component';

/**
 * Customer messages: the phone shows one message at a time in a scroll-snap track. The dots
 * and the strip under the section pick a message; swiping or scrolling the track keeps them in
 * step. The shown message's video plays (muted, looping) only while the phone is on screen and
 * motion is allowed; every other video is paused, and nothing downloads until a video is needed
 * (preload="none"). Without this script the track still swipes and every message is reachable.
 *
 * @typedef {object} Refs
 * @property {HTMLElement} track
 * @property {HTMLElement[]} [slides]
 * @property {HTMLButtonElement[]} [dots]
 * @property {HTMLButtonElement[]} [thumbs]
 *
 * @extends {Component<Refs>}
 */
class CustomerMessages extends Component {
  requiredRefs = ['track'];

  /** @type {AbortController | null} */
  #controller = null;

  /** @type {IntersectionObserver | null} */
  #slideObserver = null;

  /** @type {IntersectionObserver | null} */
  #viewObserver = null;

  #active = 0;

  #onScreen = false;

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

  #teardown() {
    this.#controller?.abort();
    this.#controller = null;
    this.#slideObserver?.disconnect();
    this.#slideObserver = null;
    this.#viewObserver?.disconnect();
    this.#viewObserver = null;
  }

  /** @returns {HTMLElement[]} */
  get #slides() {
    return this.refs.slides ?? [];
  }

  #setup() {
    this.#teardown();
    const slides = this.#slides;
    if (slides.length === 0) return;

    this.#controller = new AbortController();
    const { signal } = this.#controller;
    const { track } = this.refs;

    // The slide that fills most of the phone screen is the shown one.
    this.#slideObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.6) continue;
          const index = slides.indexOf(/** @type {HTMLElement} */ (entry.target));
          if (index >= 0) this.#setActive(index);
        }
      },
      { root: track, threshold: [0.6] }
    );
    for (const slide of slides) this.#slideObserver.observe(slide);

    this.#viewObserver = new IntersectionObserver(
      ([entry]) => {
        this.#onScreen = Boolean(entry?.isIntersecting);
        this.#syncVideos();
      },
      { threshold: 0.3 }
    );
    this.#viewObserver.observe(track);

    this.#reducedMotion.addEventListener('change', () => this.#syncVideos(), { signal });

    // Theme editor: selecting a message block shows it in the phone.
    document.addEventListener(
      'shopify:block:select',
      (event) => {
        const { target } = event;
        if (!(target instanceof HTMLElement)) return;
        const index = slides.indexOf(target);
        if (index >= 0) this.#scrollTo(index, false);
      },
      { signal }
    );

    this.#setActive(Math.min(this.#active, slides.length - 1));
  }

  /**
   * Show the message a dot or strip thumbnail points at (data-index, counted from 1).
   * @param {MouseEvent} event
   */
  showMessage(event) {
    const button = event.target;
    if (!(button instanceof HTMLElement)) return;
    const index = Number(button.dataset.index) - 1;
    if (!Number.isInteger(index) || index < 0 || index >= this.#slides.length) return;

    this.#scrollTo(index, !this.#reducedMotion.matches);
    this.#setActive(index);

    // From the strip below, bring the phone into view so the choice is visible.
    if (button.closest('.customer-messages__strip')) {
      const rect = this.refs.track.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        this.refs.track.scrollIntoView({
          block: 'center',
          behavior: this.#reducedMotion.matches ? 'auto' : 'smooth',
        });
      }
    }
  }

  /**
   * @param {number} index
   * @param {boolean} smooth
   */
  #scrollTo(index, smooth) {
    const slide = this.#slides[index];
    if (!slide) return;
    const { track } = this.refs;
    track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
  }

  /** @param {number} index */
  #setActive(index) {
    this.#active = index;
    (this.refs.dots ?? []).forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    (this.refs.thumbs ?? []).forEach((thumb, i) => thumb.setAttribute('aria-pressed', String(i === index)));
    this.#syncVideos();
  }

  /** Play the shown message's video while on screen; pause every other one. */
  #syncVideos() {
    const canPlay = this.#onScreen && !this.#reducedMotion.matches;
    this.#slides.forEach((slide, i) => {
      const video = slide.querySelector('video');
      if (!video) return;
      if (canPlay && i === this.#active) {
        video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    });
  }
}

if (!customElements.get('customer-messages-component')) {
  customElements.define('customer-messages-component', CustomerMessages);
}
