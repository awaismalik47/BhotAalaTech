import { Component } from '@theme/component';

/**
 * Accessible tabs for the product details section (WAI-ARIA tabs pattern with
 * automatic activation). Without this script every panel stays visible with its
 * own heading; once connected, only the selected panel is shown.
 * Panels from tab blocks have no server-rendered button: one is created here
 * from the panel's heading.
 *
 * @typedef {object} Refs
 * @property {HTMLElement} tablist
 * @property {HTMLElement[]} [panels]
 *
 * @extends {Component<Refs>}
 */
class ProductTabs extends Component {
  requiredRefs = ['tablist'];

  /** @type {AbortController | null} */
  #controller = null;

  connectedCallback() {
    super.connectedCallback();
    this.#enhance();
  }

  updatedCallback() {
    super.updatedCallback();
    this.#enhance();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#controller?.abort();
    this.#controller = null;
  }

  /** @returns {HTMLButtonElement[]} */
  get #tabs() {
    return Array.from(this.refs.tablist.querySelectorAll('button[role="tab"]'));
  }

  #enhance() {
    this.#controller?.abort();
    this.#controller = new AbortController();
    const { signal } = this.#controller;
    const { tablist } = this.refs;

    this.#addMissingTabs();

    tablist.addEventListener('click', this.#handleClick, { signal });
    tablist.addEventListener('keydown', this.#handleKeydown, { signal });

    const tabs = this.#tabs;
    const selected = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') ?? tabs[0];
    if (!selected) return;

    this.toggleAttribute('data-enhanced', true);
    this.#activate(selected);
  }

  #addMissingTabs() {
    const { tablist } = this.refs;
    const controlled = new Set(this.#tabs.map((tab) => tab.getAttribute('aria-controls')));

    for (const panel of this.refs.panels ?? []) {
      if (!panel.id || controlled.has(panel.id)) continue;

      const label = panel.querySelector('.product-tabs__panel-heading')?.textContent?.trim();
      if (!label) continue;

      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'product-tabs__tab';
      tab.setAttribute('role', 'tab');
      tab.id = panel.getAttribute('aria-labelledby') || `${panel.id}-tab`;
      tab.setAttribute('aria-controls', panel.id);
      tab.setAttribute('aria-selected', 'false');
      tab.tabIndex = -1;
      tab.textContent = label;
      panel.setAttribute('aria-labelledby', tab.id);
      tablist.append(tab);
    }
  }

  /** @param {MouseEvent} event */
  #handleClick = (event) => {
    const tab = event.target instanceof Element ? event.target.closest('[role="tab"]') : null;
    if (tab instanceof HTMLButtonElement) this.#activate(tab);
  };

  /**
   * Arrow keys move between tabs, Home and End jump to the ends.
   * @param {KeyboardEvent} event
   */
  #handleKeydown = (event) => {
    const tabs = this.#tabs;
    const current = tabs.findIndex((tab) => tab === event.target);
    if (current === -1) return;

    const isRtl = getComputedStyle(this).direction === 'rtl';
    const forward = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const back = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let next = -1;
    if (event.key === forward) next = (current + 1) % tabs.length;
    else if (event.key === back) next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next === -1) return;

    event.preventDefault();
    const tab = tabs[next];
    if (!tab) return;
    this.#activate(tab);
    tab.focus();
  };

  /** @param {HTMLButtonElement} active */
  #activate(active) {
    for (const tab of this.#tabs) {
      const isActive = tab === active;
      tab.setAttribute('aria-selected', String(isActive));
      tab.tabIndex = isActive ? 0 : -1;

      const panelId = tab.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) panel.hidden = !isActive;
    }
  }
}

if (!customElements.get('product-tabs')) {
  customElements.define('product-tabs', ProductTabs);
}
