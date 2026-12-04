import { Component } from '@theme/component';

/**
 * "See it in Action" steps: WAI-ARIA tabs (automatic activation) plus a "Next step" button in
 * each panel. Without this script every step stays visible in order and the tabs are hidden.
 * The active step's video plays (muted, looping) only while the section is on screen and
 * motion is allowed; hidden steps and off-screen videos are paused, and nothing downloads
 * until a video is needed (preload="none").
 *
 * @typedef {object} Refs
 * @property {HTMLElement} tablist
 *
 * @extends {Component<Refs>}
 */
class ActionSteps extends Component {
  requiredRefs = ['tablist'];

  /** @type {AbortController | null} */
  #controller = null;

  /** @type {IntersectionObserver | null} */
  #observer = null;

  #onScreen = false;

  #reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
    this.#observer?.disconnect();
    this.#observer = null;
  }

  /** @returns {HTMLButtonElement[]} */
  get #tabs() {
    return Array.from(this.refs.tablist.querySelectorAll('button[role="tab"]'));
  }

  #enhance() {
    this.#controller?.abort();
    this.#controller = new AbortController();
    const { signal } = this.#controller;

    const tabs = this.#tabs;
    if (tabs.length === 0) return;

    this.addEventListener('click', this.#handleClick, { signal });
    this.refs.tablist.addEventListener('keydown', this.#handleKeydown, { signal });

    this.toggleAttribute('data-enhanced', true);
    const selected = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') ?? tabs[0];
    if (selected) this.#activate(selected, false);

    this.#observer?.disconnect();
    this.#observer = new IntersectionObserver(
      ([entry]) => {
        this.#onScreen = Boolean(entry && entry.intersectionRatio >= 0.35);
        this.#syncVideos();
      },
      { threshold: [0, 0.35] }
    );
    this.#observer.observe(this);
  }

  /** Play the active step's video while on screen; pause every other one. */
  #syncVideos() {
    const canPlay = this.#onScreen && !this.#reducedMotion.matches;
    for (const video of this.querySelectorAll('video')) {
      const panel = video.closest('[role="tabpanel"]');
      const isActive = panel instanceof HTMLElement && !panel.hidden;
      if (isActive && canPlay) {
        video.muted = true;
        video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    }
  }

  /** @param {MouseEvent} event */
  #handleClick = (event) => {
    if (!(event.target instanceof Element)) return;
    const tabs = this.#tabs;

    const tab = event.target.closest('[role="tab"]');
    if (tab instanceof HTMLButtonElement) {
      this.#activate(tab, false);
      return;
    }

    if (event.target.closest('[data-action-next]')) {
      const current = tabs.findIndex((item) => item.getAttribute('aria-selected') === 'true');
      const next = tabs[current + 1];
      if (next) this.#activate(next, true);
    }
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
    this.#activate(tab, false);
    tab.focus();
  };

  /**
   * @param {HTMLButtonElement} active
   * @param {boolean} moveFocus - Move focus to the new panel ("Next step" clicks)
   */
  #activate(active, moveFocus) {
    const tabs = this.#tabs;
    const lastIndex = tabs.length - 1;

    tabs.forEach((tab, index) => {
      const isActive = tab === active;
      tab.setAttribute('aria-selected', String(isActive));
      tab.tabIndex = isActive ? 0 : -1;

      const panelId = tab.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      panel.hidden = !isActive;
      const nextButton = panel.querySelector('[data-action-next]');
      if (nextButton instanceof HTMLElement) nextButton.hidden = index === lastIndex;

      if (isActive && moveFocus) panel.focus({ preventScroll: true });
    });

    if (moveFocus) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    this.#syncVideos();
  }
}

if (!customElements.get('action-steps')) {
  customElements.define('action-steps', ActionSteps);
}
