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

/**
 * Colour switcher inside a promo tile. Each swatch button carries its variant's
 * Liquid-formatted price, compare-at price, sale label, link and image, so this
 * only swaps values in the surrounding tile; no requests are made.
 *
 * @typedef {object} ColourRefs
 * @property {HTMLButtonElement[]} [swatches]
 *
 * @extends {Component<ColourRefs>}
 */
class PromoTileColours extends Component {
  /**
   * Apply the clicked swatch's variant to the tile.
   * @param {MouseEvent} event
   */
  select(event) {
    const button = event.target instanceof Element ? event.target.closest('.promo-tile__swatch') : null;
    if (!(button instanceof HTMLButtonElement)) return;

    for (const swatch of this.refs.swatches ?? []) {
      swatch.setAttribute('aria-pressed', String(swatch === button));
    }

    const tile = this.closest('.promo-tile');
    if (!(tile instanceof HTMLElement)) return;

    const { url, price, compare, percent, src, srcset } = button.dataset;
    const onSale = Boolean(compare);

    const amount = tile.querySelector('.promo-tile__amount');
    if (amount && price) amount.textContent = price;

    const compareEl = tile.querySelector('.promo-tile__compare');
    if (compareEl && compare) compareEl.textContent = compare;
    for (const el of tile.querySelectorAll('[data-sale-only]')) {
      if (el instanceof HTMLElement) el.hidden = !onSale;
    }

    const saleBadge = tile.querySelector('.promo-tile__badge--sale');
    if (saleBadge instanceof HTMLElement) {
      saleBadge.hidden = !onSale;
      if (percent) saleBadge.textContent = percent;
    }
    const customBadge = tile.querySelector('.promo-tile__badge--custom');
    if (customBadge instanceof HTMLElement) customBadge.hidden = onSale;

    const link = tile.querySelector('.promo-tile__button');
    if (link instanceof HTMLAnchorElement && url) link.href = url;

    const image = tile.querySelector('img.promo-tile__image');
    if (image instanceof HTMLImageElement && src) {
      if (srcset) image.srcset = srcset;
      image.src = src;
    }
  }
}

if (!customElements.get('promo-tile-colours')) {
  customElements.define('promo-tile-colours', PromoTileColours);
}
