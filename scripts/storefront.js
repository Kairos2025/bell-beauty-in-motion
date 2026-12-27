/* Minimalist, quiet-luxury storefront logic for BELL — Beauty in Motion */
(function () {
  const S = window.BellStore;
  const esc = S.escapeHtml;

  const state = {
    category: 'All',
    sizeFilter: 'All',
    availability: 'All',
    selectedColorBySku: {},
    modalSku: null,
    modalColorId: null,
    modalSize: 'S'
  };

  let inventory = S.getInventory();
  let settings = S.getSettings();
  let bag = S.getBag();

  function syncDefaults() {
    inventory.forEach((p) => {
      if (!state.selectedColorBySku[p.sku] || !p.colors.some((c) => c.id === state.selectedColorBySku[p.sku])) {
        const firstInStock = p.colors.find((c) => S.getColorTotal(c) > 0);
        state.selectedColorBySku[p.sku] = (firstInStock || p.colors[0]).id;
      }
    });
  }

  function renderCategories() {
    const wrap = document.getElementById('category-chips');
    if (!wrap) return;
    const cats = ['All', ...new Set(inventory.map((p) => p.category))];
    wrap.innerHTML = cats
      .map(
        (cat) =>
          `<button type="button" class="chip-min ${state.category === cat ? 'active' : ''}" data-cat="${esc(cat)}">${esc(cat)}</button>`
      )
      .join('');
    wrap.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.cat;
        renderCategories();
        renderProducts();
      });
    });
  }

  function matchesFilters(p) {
    if (state.category !== 'All' && p.category !== state.category) return false;
    const total = S.getProductTotal(p);
    if (state.availability === 'In Stock') {
      if (total === 0) return false;
      if (state.sizeFilter !== 'All' && !p.colors.some((c) => Number(c.sizes[state.sizeFilter] || 0) > 0)) {
        return false;
      }
    }
    return true;
  }

  function renderProducts() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    syncDefaults();

    const filtered = inventory.filter(matchesFilters);
    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>Nothing available in this selection.</h3>
          <p style="color:var(--ink-muted);margin:0 0 1.2rem;font-size:0.88rem;">Try viewing all sizes or another category.</p>
          <button type="button" class="btn-secondary" id="clear-filters-btn">View All</button>
        </div>`;
      document.getElementById('clear-filters-btn')?.addEventListener('click', () => {
        state.category = 'All';
        state.sizeFilter = 'All';
        state.availability = 'All';
        const sf = document.getElementById('size-filter');
        const af = document.getElementById('availability-filter');
        if (sf) sf.value = 'All';
        if (af) af.value = 'All';
        renderCategories();
        renderProducts();
      });
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const total = S.getProductTotal(p);
        const selColor = p.colors.find((c) => c.id === state.selectedColorBySku[p.sku]) || p.colors[0];
        const colorTotal = S.getColorTotal(selColor);
        const isModelSoldOut = total === 0;
        const isColorSoldOut = !isModelSoldOut && colorTotal === 0;

        const cornerBadge = isModelSoldOut
          ? `<span class="min-badge out">Sold Out</span>`
          : isColorSoldOut
            ? `<span class="min-badge out">Shade Sold Out</span>`
            : '';

        const swatchesHtml = p.colors
          .map((c) => {
            const cTot = S.getColorTotal(c);
            return `<button type="button"
              class="swatch-min ${c.id === selColor.id ? 'active' : ''} ${cTot === 0 ? 'is-empty' : ''}"
              style="background:${esc(c.hex)};"
              title="${esc(c.name)}${cTot === 0 ? ' — Sold Out' : ''}"
              aria-label="Select shade ${esc(c.name)}"
              data-sku="${esc(p.sku)}"
              data-color="${esc(c.id)}"></button>`;
          })
          .join('');

        const sizesHtml = window.BELL_SIZES.map((sz) => {
          const qty = Math.max(0, Number(selColor.sizes[sz] || 0));
          const cls = qty === 0 ? 'empty' : '';
          return `<span class="size-dot ${cls}" title="${qty === 0 ? `Size ${sz} sold out` : `Size ${sz} available`}">${sz}</span>`;
        }).join('');

        return `
        <article class="product-card-min ${isModelSoldOut ? 'is-sold-out' : ''}">
          <div class="product-media-min" data-open-sku="${esc(p.sku)}">
            <img class="primary-img" src="${esc(p.catalogImage)}" alt="${esc(p.name)}" loading="lazy" />
            ${p.hoverImage ? `<img class="hover-img" src="${esc(p.hoverImage)}" alt="${esc(p.name)} look" loading="lazy" />` : ''}
            ${cornerBadge}
          </div>
          <div class="product-info-min">
            <div class="product-row-min">
              <h3 class="product-title-min" data-open-sku="${esc(p.sku)}">${esc(p.name)}</h3>
              <span class="product-price-min">${esc(S.formatMoney(p.price, settings))}</span>
            </div>
            <div class="product-sub-min">
              <span>${esc(selColor.name)}</span>
              <span class="size-inline-min">${sizesHtml}</span>
            </div>
            <div class="swatch-row-min">${swatchesHtml}</div>
          </div>
        </article>`;
      })
      .join('');

    grid.querySelectorAll('.swatch-min').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.selectedColorBySku[btn.dataset.sku] = btn.dataset.color;
        renderProducts();
      });
    });

    grid.querySelectorAll('[data-open-sku]').forEach((el) => {
      el.addEventListener('click', () => openModal(el.dataset.openSku));
    });
  }

  function openModal(sku) {
    const product = inventory.find((p) => p.sku === sku);
    if (!product) return;
    state.modalSku = sku;
    state.modalColorId = state.selectedColorBySku[sku] || product.colors[0].id;
    const color = product.colors.find((c) => c.id === state.modalColorId) || product.colors[0];
    state.modalSize = window.BELL_SIZES.find((sz) => Number(color.sizes[sz] || 0) > 0) || 'S';
    renderModal();
    document.getElementById('product-modal-backdrop').classList.add('open');
  }

  function closeModal() {
    document.getElementById('product-modal-backdrop').classList.remove('open');
  }

  function renderModal() {
    const product = inventory.find((p) => p.sku === state.modalSku);
    if (!product) return;
    const color = product.colors.find((c) => c.id === state.modalColorId) || product.colors[0];
    const qty = Math.max(0, Number(color.sizes[state.modalSize] || 0));

    document.getElementById('modal-img').src = product.catalogImage;
    document.getElementById('modal-img').alt = product.name;
    document.getElementById('modal-fabric').textContent = product.technology;
    document.getElementById('modal-title').textContent = product.name;
    document.getElementById('modal-price').textContent = S.formatMoney(product.price, settings);
    document.getElementById('modal-desc').textContent = product.description;

    const alertEl = document.getElementById('modal-stock-alert');
    if (qty === 0) {
      alertEl.className = 'modal-stock-alert out';
      alertEl.textContent = `Sold out in ${color.name}, Size ${state.modalSize}. Please choose another option.`;
    } else if (qty === 1) {
      alertEl.className = 'modal-stock-alert low';
      alertEl.textContent = `Only 1 piece left in ${color.name}, Size ${state.modalSize}.`;
    } else {
      alertEl.className = 'modal-stock-alert in';
      alertEl.textContent = `Available in ${color.name}, Size ${state.modalSize}.`;
    }

    const swatches = document.getElementById('modal-swatches');
    swatches.innerHTML = product.colors
      .map((c) => {
        const cTot = S.getColorTotal(c);
        return `<button type="button"
          class="swatch-min lg ${c.id === color.id ? 'active' : ''} ${cTot === 0 ? 'is-empty' : ''}"
          style="background:${esc(c.hex)};"
          title="${esc(c.name)}${cTot === 0 ? ' — Sold Out' : ''}"
          data-m-color="${esc(c.id)}"></button>`;
      })
      .join('');
    document.getElementById('modal-color-name').textContent =
      S.getColorTotal(color) === 0 ? `${color.name} (Sold Out)` : color.name;
    swatches.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.modalColorId = btn.dataset.mColor;
        state.selectedColorBySku[product.sku] = state.modalColorId;
        renderModal();
        renderProducts();
      });
    });

    const sizes = document.getElementById('modal-sizes');
    sizes.innerHTML = window.BELL_SIZES.map((sz) => {
      const sQty = Math.max(0, Number(color.sizes[sz] || 0));
      return `<button type="button"
        class="modal-size-btn ${state.modalSize === sz ? 'active' : ''} ${sQty === 0 ? 'empty' : ''}"
        data-m-size="${sz}">
        <span>${sz}</span>
        <small>${sQty === 0 ? 'Sold out' : sQty === 1 ? 'Last one' : 'Available'}</small>
      </button>`;
    }).join('');
    sizes.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.modalSize = btn.dataset.mSize;
        renderModal();
      });
    });

    const addBtn = document.getElementById('modal-add-btn');
    if (qty === 0) {
      addBtn.disabled = true;
      addBtn.textContent = 'Sold Out';
    } else {
      addBtn.disabled = false;
      addBtn.textContent = `Add to Bag · ${S.formatMoney(product.price, settings)}`;
    }
  }

  function addToBag(sku, colorId, size) {
    const avail = S.getStockQty(inventory, sku, colorId, size);
    if (avail <= 0) {
      S.showToast('This size is currently sold out.');
      return;
    }
    const existing = bag.find((i) => i.sku === sku && i.colorId === colorId && i.size === size);
    if (existing) {
      if (existing.qty >= avail) {
        S.showToast('Maximum available quantity added.');
        return;
      }
      existing.qty += 1;
    } else {
      bag.push({ sku, colorId, size, qty: 1 });
    }
    S.saveBag(bag);
    renderBag();
    closeModal();
    openBag();
  }

  function validateBagAgainstStock() {
    bag = bag
      .map((item) => {
        const avail = S.getStockQty(inventory, item.sku, item.colorId, item.size);
        return Object.assign({}, item, { qty: Math.min(item.qty, avail) });
      })
      .filter((item) => item.qty > 0);
    S.saveBag(bag);
  }

  function renderBag() {
    validateBagAgainstStock();
    const count = bag.reduce((sum, i) => sum + i.qty, 0);
    document.querySelectorAll('.bag-count').forEach((el) => (el.textContent = count));

    const container = document.getElementById('bag-items');
    if (!container) return;

    if (!bag.length) {
      container.innerHTML = `<div style="text-align:center;padding:3.5rem 1rem;color:var(--ink-muted);">
        <p style="font-family:var(--font-serif);font-style:italic;font-size:1.5rem;margin:0 0 0.4rem;">Your bag is empty.</p>
        <p style="font-size:0.82rem;margin:0;">Select a studio piece to begin.</p>
      </div>`;
      document.getElementById('bag-subtotal').textContent = S.formatMoney(0, settings);
      return;
    }

    let subtotal = 0;
    container.innerHTML = bag
      .map((item, idx) => {
        const product = inventory.find((p) => p.sku === item.sku);
        if (!product) return '';
        const color = product.colors.find((c) => c.id === item.colorId);
        subtotal += product.price * item.qty;
        return `
        <div class="bag-item">
          <img src="${esc(product.catalogImage)}" alt="${esc(product.name)}" />
          <div class="bag-item-meta">
            <h4>${esc(product.name)}</h4>
            <p>${esc(color ? color.name : item.colorId)} · Size ${esc(item.size)}</p>
            <p style="color:var(--ink-subtle);font-size:0.74rem;margin-top:2px;">${esc(S.formatMoney(product.price, settings))}</p>
            <div class="bag-qty-row">
              <div class="stepper">
                <button type="button" data-bag-dec="${idx}" aria-label="Decrease quantity">−</button>
                <span>${item.qty}</span>
                <button type="button" data-bag-inc="${idx}" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="btn-text" data-bag-rm="${idx}">Remove</button>
            </div>
          </div>
        </div>`;
      })
      .join('');

    document.getElementById('bag-subtotal').textContent = S.formatMoney(subtotal, settings);

    container.querySelectorAll('[data-bag-dec]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.bagDec);
        bag[idx].qty -= 1;
        if (bag[idx].qty <= 0) bag.splice(idx, 1);
        S.saveBag(bag);
        renderBag();
      });
    });

    container.querySelectorAll('[data-bag-inc]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.bagInc);
        const item = bag[idx];
        const avail = S.getStockQty(inventory, item.sku, item.colorId, item.size);
        if (item.qty >= avail) {
          S.showToast('Maximum available quantity added.');
          return;
        }
        item.qty += 1;
        S.saveBag(bag);
        renderBag();
      });
    });

    container.querySelectorAll('[data-bag-rm]').forEach((b) => {
      b.addEventListener('click', () => {
        bag.splice(Number(b.dataset.bagRm), 1);
        S.saveBag(bag);
        renderBag();
      });
    });
  }

  function buildOrderMessage() {
    let total = 0;
    const lines = ['Hi BELL — Beauty in Motion! I would like to reserve:'];
    bag.forEach((item) => {
      const p = inventory.find((x) => x.sku === item.sku);
      if (!p) return;
      const c = p.colors.find((x) => x.id === item.colorId);
      const lineTotal = p.price * item.qty;
      total += lineTotal;
      lines.push(`• ${p.name} (${p.sku}) | ${c ? c.name : item.colorId} | Size ${item.size} × ${item.qty} (${S.formatMoney(lineTotal, settings)})`);
    });
    lines.push(`Total: ${S.formatMoney(total, settings)}`);
    return lines.join('\n');
  }

  function openBag() {
    document.getElementById('bag-drawer-backdrop').classList.add('open');
  }

  function closeBag() {
    document.getElementById('bag-drawer-backdrop').classList.remove('open');
  }

  function renderLookbook() {
    const grid = document.getElementById('lookbook-grid');
    if (!grid) return;
    grid.innerHTML = window.BELL_LOOKBOOK.map(
      (item) => `
      <div class="lookbook-item ${item.wide ? 'wide' : ''}" data-lb-src="${esc(item.src)}" data-lb-cap="${esc(item.caption)}">
        <img src="${esc(item.src)}" alt="${esc(item.caption)}" loading="lazy" />
      </div>`
    ).join('');

    const lbBackdrop = document.getElementById('lightbox-backdrop');
    const lbImg = document.getElementById('lightbox-img');
    grid.querySelectorAll('.lookbook-item').forEach((el) => {
      el.addEventListener('click', () => {
        lbImg.src = el.dataset.lbSrc;
        lbImg.alt = el.dataset.lbCap;
        lbBackdrop.classList.add('open');
      });
    });
  }

  function wireEvents() {
    document.getElementById('size-filter')?.addEventListener('change', (e) => {
      state.sizeFilter = e.target.value;
      renderProducts();
    });
    document.getElementById('availability-filter')?.addEventListener('change', (e) => {
      state.availability = e.target.value;
      renderProducts();
    });

    document.getElementById('modal-close-btn')?.addEventListener('click', closeModal);
    document.getElementById('product-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'product-modal-backdrop') closeModal();
    });
    document.getElementById('modal-add-btn')?.addEventListener('click', () => {
      if (state.modalSku) addToBag(state.modalSku, state.modalColorId, state.modalSize);
    });

    document.getElementById('open-bag-btn')?.addEventListener('click', openBag);
    document.getElementById('close-bag-btn')?.addEventListener('click', closeBag);
    document.getElementById('bag-drawer-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'bag-drawer-backdrop') closeBag();
    });

    document.getElementById('copy-order-btn')?.addEventListener('click', () => {
      if (!bag.length) {
        S.showToast('Your bag is empty.');
        return;
      }
      const msg = buildOrderMessage();
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(msg).then(() => S.showToast('Order summary copied.'));
      } else {
        window.prompt('Copy your order summary:', msg);
      }
    });

    document.getElementById('whatsapp-order-btn')?.addEventListener('click', () => {
      if (!bag.length) {
        S.showToast('Your bag is empty.');
        return;
      }
      const msg = encodeURIComponent(buildOrderMessage());
      const cleanPhone = String(settings.whatsapp || '').replace(/[^\d]/g, '');
      const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${msg}` : `https://wa.me/?text=${msg}`;
      window.open(url, '_blank', 'noopener');
    });

    const lbBackdrop = document.getElementById('lightbox-backdrop');
    document.getElementById('lightbox-close')?.addEventListener('click', () => lbBackdrop.classList.remove('open'));
    lbBackdrop?.addEventListener('click', (e) => {
      if (e.target === lbBackdrop) lbBackdrop.classList.remove('open');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeBag();
        lbBackdrop?.classList.remove('open');
      }
    });

    window.addEventListener('storage', (e) => {
      if (e.key === S.KEYS.inventory || e.key === S.KEYS.settings) {
        inventory = S.getInventory();
        settings = S.getSettings();
        renderProducts();
        renderBag();
        if (document.getElementById('product-modal-backdrop').classList.contains('open')) {
          renderModal();
        }
      }
    });
  }

  renderCategories();
  renderProducts();
  renderBag();
  renderLookbook();
  wireEvents();
})();
