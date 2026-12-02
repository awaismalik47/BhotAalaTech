import { Component } from '@theme/component';
import { StandardEvents, ProductSelectEvent } from '@shopify/events';

/**
 * Re-renders a server-built fragment when the shopper changes variant.
 * The variant picker fetches the re-rendered section; this element copies the
 * markup of its twin (same `data-block-id`) from that response, so pricing,
 * savings and prefilled WhatsApp links are always formatted by Liquid.
 *
 * Usage: wrap block output in `<variant-refresh data-block-id="{{ block.id }}">`.
 */
class VariantRefresh extends Component {
  /** @type {HTMLElement | null} */
  #target = null;

  connectedCallback() {
    super.connectedCallback();
    this.#target = this.closest('[id*="ProductInformation-"], [id*="QuickAdd-"]');
    this.#target?.addEventListener(StandardEvents.productSelect, this.#handleProductSelect);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#target?.removeEventListener(StandardEvents.productSelect, this.#handleProductSelect);
    this.#target = null;
  }

  /**
   * @param {ProductSelectEvent} event
   */
  #handleProductSelect = (event) => {
    event.promise
      .then(({ detail }) => {
        if (!(detail?.html instanceof Document)) return;

        const blockId = CSS.escape(this.dataset.blockId ?? '');
        const fresh = detail.html.querySelector(`variant-refresh[data-block-id="${blockId}"]`);
        if (!fresh) return;

        this.replaceChildren(...Array.from(fresh.childNodes, (node) => document.importNode(node, true)));
        this.hidden = fresh.hasAttribute('hidden');
      })
      .catch((error) => {
        if (error?.name !== 'AbortError') console.warn('[variant-refresh] Event promise rejected:', error);
      });
  };
}

if (!customElements.get('variant-refresh')) {
  customElements.define('variant-refresh', VariantRefresh);
}
