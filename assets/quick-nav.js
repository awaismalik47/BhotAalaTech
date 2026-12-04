import { Component } from '@theme/component';

/**
 * Header quick nav. While its search pill is on screen, phones show only the pill; once it
 * scrolls away, the header's own search button comes back. The state is a `data-quick-search`
 * attribute on <html> that CSS in the section reads, so there is never more than one search
 * control on a phone screen. Without this script both stay visible, which still works.
 *
 * @typedef {object} Refs
 * @property {HTMLElement} [search]
 *
 * @extends {Component<Refs>}
 */
class QuickNav extends Component {
  /** @type {IntersectionObserver | null} */
  #observer = null;

  connectedCallback() {
    super.connectedCallback();
    this.#observe();
  }

  updatedCallback() {
    super.updatedCallback();
    this.#observe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#observer = null;
    document.documentElement.removeAttribute('data-quick-search');
  }

  #observe() {
    this.#observer?.disconnect();
    const { search } = this.refs;
    if (!(search instanceof HTMLElement)) {
      document.documentElement.removeAttribute('data-quick-search');
      return;
    }

    // The sticky header covers the top of the screen, so the pill counts as gone once it
    // slides underneath it.
    const header = document.getElementById('header-component');
    const headerHeight = Math.round(header?.getBoundingClientRect().height ?? 0);

    this.#observer = new IntersectionObserver(
      ([entry]) => {
        document.documentElement.setAttribute('data-quick-search', entry?.isIntersecting ? 'visible' : 'hidden');
      },
      { rootMargin: `-${headerHeight}px 0px 0px 0px` }
    );
    this.#observer.observe(search);
  }
}

if (!customElements.get('quick-nav-component')) {
  customElements.define('quick-nav-component', QuickNav);
}
