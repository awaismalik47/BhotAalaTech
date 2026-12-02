import { Component } from '@theme/component';
import { StandardEvents, ProductSelectEvent } from '@shopify/events';

/**
 * Keeps the "Order on WhatsApp" link in sync with the selected variant.
 * The variant picker fetches the re-rendered section; this copies the freshly
 * built wa.me URL for the same block out of that response.
 *
 * @typedef {{ link: HTMLAnchorElement }} Refs
 * @extends {Component<Refs>}
 */
class WhatsAppOrder extends Component {
  requiredRefs = ['link'];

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
        if (!detail?.html) return;
        if (detail.productId && !detail.newProduct && detail.productId !== this.dataset.productId) return;

        const blockId = CSS.escape(this.dataset.blockId ?? '');
        const fresh = detail.html.querySelector(`whatsapp-order[data-block-id="${blockId}"] a`);
        if (fresh instanceof HTMLAnchorElement && fresh.href) {
          this.refs.link.href = fresh.href;
        }
      })
      .catch((error) => {
        if (error?.name !== 'AbortError') console.warn('[whatsapp-order] Event promise rejected:', error);
      });
  };
}

if (!customElements.get('whatsapp-order')) {
  customElements.define('whatsapp-order', WhatsAppOrder);
}
