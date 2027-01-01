import { Component } from '@theme/component';
import { sectionRenderer } from '@theme/section-renderer';
import { onDocumentLoaded } from '@theme/utilities';

/**
 * Wraps a section that was first rendered with placeholders (e.g. skeleton product cards).
 * After the page has loaded, and once the shopper scrolls near it, the full section is fetched
 * through the Section Rendering API and morphed in place. The response renders the real content
 * because `section.index` is blank there, so it no longer contains this element.
 *
 * Attributes:
 * - data-section-id: the section to render (unprefixed)
 * - data-state: set to 'loading' or 'error' by this component
 */
class DeferredSection extends Component {
  /** @type {IntersectionObserver | undefined} */
  #observer;

  /** @type {boolean} */
  #connected = false;

  connectedCallback() {
    super.connectedCallback();
    this.#connected = true;

    // Wait for the first screen's images and scripts before starting, so deferred rows never
    // compete with the hero for bandwidth
    onDocumentLoaded(() => {
      if (!this.#connected || this.dataset.state) return;
      this.#observer?.disconnect();
      // On wide screens the theme scrolls inside .page-wrapper rather than the window; a root
      // margin only reaches ahead within the observer's root, so observe from that scroller
      this.#observer = new IntersectionObserver(this.#handleIntersect, {
        root: getScrollRoot(this),
        rootMargin: '800px 0px',
      });
      this.#observer.observe(this);
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#connected = false;
    this.#observer?.disconnect();
    this.#observer = undefined;
  }

  /**
   * @param {IntersectionObserverEntry[]} entries
   */
  #handleIntersect = (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    this.#observer?.disconnect();
    this.#observer = undefined;
    this.load();
  };

  /**
   * Fetches and morphs in the full section. Safe to call more than once.
   */
  async load() {
    const { sectionId } = this.dataset;
    if (!sectionId || this.dataset.state) return;

    this.dataset.state = 'loading';
    try {
      await sectionRenderer.renderSection(sectionId, { mode: 'full' });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      console.warn('[deferred-section] Could not load section', sectionId, error);
      // Still on the page (the morph did not happen): show the fallback link instead of skeletons
      if (this.isConnected) this.dataset.state = 'error';
    }
  }
}

/**
 * The nearest ancestor that scrolls vertically, or null for the document viewport.
 * @param {Element} element
 * @returns {Element | null}
 */
export function getScrollRoot(element) {
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}

if (!customElements.get('deferred-section')) {
  customElements.define('deferred-section', DeferredSection);
}
