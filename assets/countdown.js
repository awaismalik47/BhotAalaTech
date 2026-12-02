/**
 * Ticks a deal countdown to `data-end` (Unix seconds). Removes itself at zero so an expired
 * deal never shows a stale or fake timer. Updates once per second, paused while hidden.
 */
class DealCountdown extends HTMLElement {
  /** @type {number | undefined} */
  #timer;

  connectedCallback() {
    this.end = Number(this.dataset.end) * 1000;
    this.units = Object.fromEntries(
      Array.from(this.querySelectorAll('[data-unit]'), (el) => [/** @type {HTMLElement} */ (el).dataset.unit, el])
    );
    this.#tick();
    this.#timer = window.setInterval(() => this.#tick(), 1000);
  }

  disconnectedCallback() {
    window.clearInterval(this.#timer);
  }

  #tick() {
    if (document.hidden) return;
    const remaining = Math.max(0, this.end - Date.now());
    if (remaining === 0) {
      window.clearInterval(this.#timer);
      this.remove();
      return;
    }
    const total = Math.floor(remaining / 1000);
    const values = {
      days: Math.floor(total / 86400),
      hours: Math.floor((total % 86400) / 3600),
      minutes: Math.floor((total % 3600) / 60),
      seconds: total % 60,
    };
    for (const [unit, value] of Object.entries(values)) {
      const el = this.units[unit];
      if (el) el.textContent = String(value).padStart(2, '0');
    }
  }
}

if (!customElements.get('deal-countdown')) {
  customElements.define('deal-countdown', DealCountdown);
}
