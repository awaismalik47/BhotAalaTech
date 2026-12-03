import { Component } from '@theme/component';

/**
 * Horizontal promo tile scroller with previous / next buttons.
 * Native scroll-snap does the work; the buttons step one tile at a time and
 * disable themselves at either end. Works in LTR and RTL.
 *
 * @typedef {object} Refs
 * @property {HTMLElement} track
 * @property {HTMLButtonElement} [previous]
 * @property {HTMLButtonElement} [next]
 *
 * @extends {Component<Refs>}
 */
class PromoHeroScroller extends Component {
  requiredRefs = ['track'];

  /** @type {AbortController | null} */
  #controller = null;

  #frame = 0;

  connectedCallback() {
    super.connectedCallback();
    this.#bind();
  }

  updatedCallback() {
    super.updatedCallback();
    this.#bind();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#controller?.abort();
    this.#controller = null;
    cancelAnimationFrame(this.#frame);
  }

  /** Scroll back by one tile. */
  previous() {
    this.#step(-1);
  }

  /** Scroll forward by one tile. */
  next() {
    this.#step(1);
  }

  #bind() {
    this.#controller?.abort();
    this.#controller = new AbortController();
    const { signal } = this.#controller;

    this.refs.track.addEventListener('scroll', this.#queueUpdate, { passive: true, signal });
    window.addEventListener('resize', this.#queueUpdate, { passive: true, signal });
    this.#update();
  }

  /**
   * @param {number} direction 1 for forward, -1 for back
   */
  #step(direction) {
    const { track } = this.refs;
    const style = getComputedStyle(track);
    const isRtl = style.direction === 'rtl';
    const firstTile = track.firstElementChild;
    const gap = parseFloat(style.columnGap) || 0;
    const distance =
      firstTile instanceof HTMLElement ? firstTile.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    track.scrollBy({ left: distance * direction * (isRtl ? -1 : 1), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  #queueUpdate = () => {
    cancelAnimationFrame(this.#frame);
    this.#frame = requestAnimationFrame(() => this.#update());
  };

  #update() {
    const { track, previous, next } = this.refs;
    const maxScroll = track.scrollWidth - track.clientWidth;
    const position = Math.abs(track.scrollLeft);

    this.toggleAttribute('data-overflowing', maxScroll > 1);
    if (previous) previous.disabled = position <= 1;
    if (next) next.disabled = position >= maxScroll - 1;
  }
}

if (!customElements.get('promo-hero-scroller')) {
  customElements.define('promo-hero-scroller', PromoHeroScroller);
}
