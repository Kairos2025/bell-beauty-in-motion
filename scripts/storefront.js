/* Fenty Beauty-Inspired Minimalist Storefront Logic — BELL Beauty in Motion */
(function () {
  const S = window.BellStore;
  const esc = S.escapeHtml;
  const DEFAULT_WA = '243844430769';

  const state = {
    category: 'Tout',
    sizeFilter: 'All',
    availability: 'All',
    selectedColorBySku: {},
    selectedSizeBySku: {},
    modalSku: null,
    modalColorId: null,
    modalSize: 'S'
  };

  let inventory = S.getInventory();
  let settings = S.getSettings();
  let bag = S.getBag();

  function getWaNumber() {
    const clean = String(settings.whatsapp || '').replace(/[^\d]/g, '');
    return clean || DEFAULT_WA;
  }

  function syncDefaults() {
    inventory.forEach((p) => {
      if (!state.selectedColorBySku[p.sku] || !p.colors.some((c) => c.id === state.selectedColorBySku[p.sku])) {
        const firstInStock = p.colors.find((c) => S.getColorTotal(c) > 0);
        state.selectedColorBySku[p.sku] = (firstInStock || p.colors[0]).id;
      }
      const selColor = p.colors.find((c) => c.id === state.selectedColorBySku[p.sku]) || p.colors[0];
      const curSz = state.selectedSizeBySku[p.sku];
      if (!curSz || Number(selColor.sizes[curSz] || 0) <= 0) {
        state.selectedSizeBySku[p.sku] = window.BELL_SIZES.find((sz) => Number(selColor.sizes[sz] || 0) > 0) || 'S';
      }
    });
  }

  function initDeliveryDateDefault() {
    const dateInput = document.getElementById('del-date');
    if (!dateInput) return;
    const today = new Date();
    dateInput.min = today.toISOString().slice(0, 10);
    if (!dateInput.value) {
      dateInput.value = new Date(today.getTime() + 86400000).toISOString().slice(0, 10);
    }
  }

  function renderCategories() {
    const wrap = document.getElementById('category-chips');
    if (!wrap) return;
    const cats = ['Tout', ...new Set(inventory.map((p) => p.category))];
    wrap.innerHTML = cats
      .map(
        (cat) =>
          `<button type="button" class="fb-tab ${state.category === cat ? 'active' : ''}" data-cat="${esc(cat)}">${esc(cat)}</button>`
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
    if (state.category !== 'Tout' && p.category !== state.category) return false;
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
    const pill = document.getElementById('boutique-count-pill');
    if (pill) pill.textContent = `${filtered.length} ${filtered.length > 1 ? 'modèles' : 'modèle'}`;
    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <p style="margin:0 0 1rem;font-size:0.9rem;color:var(--muted);">Aucun article dans cette sélection.</p>
          <button type="button" class="btn-fb outline" id="clear-filters-btn">Tout voir</button>
        </div>`;
      document.getElementById('clear-filters-btn')?.addEventListener('click', () => {
        state.category = 'Tout';
        state.sizeFilter = 'All';
        state.availability = 'All';
        document.getElementById('size-filter').value = 'All';
        document.getElementById('availability-filter').value = 'All';
        renderCategories();
        renderProducts();
      });
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const total = S.getProductTotal(p);
        const selColor = p.colors.find((c) => c.id === state.selectedColorBySku[p.sku]) || p.colors[0];
        const selSize = state.selectedSizeBySku[p.sku];
        const selQty = Math.max(0, Number(selColor.sizes[selSize] || 0));
        const isModelSoldOut = total === 0;
        const isColorSoldOut = !isModelSoldOut && S.getColorTotal(selColor) === 0;

        const tagHtml = isModelSoldOut || isColorSoldOut
          ? `<span class="btq-sold-tag">Épuisé</span>`
          : '';

        const swatchesHtml = p.colors
          .map((c) => {
            const cTot = S.getColorTotal(c);
            return `<button type="button"
              class="btq-swatch ${c.id === selColor.id ? 'active' : ''} ${cTot === 0 ? 'is-empty' : ''}"
              style="background:${esc(c.hex)};"
              title="${esc(c.name)}${cTot === 0 ? ' — Épuisé' : ''}"
              aria-label="Choisir la couleur ${esc(c.name)}"
              data-sku="${esc(p.sku)}"
              data-color="${esc(c.id)}"></button>`;
          })
          .join('');

        const sizesHtml = window.BELL_SIZES.map((sz) => {
          const qty = Math.max(0, Number(selColor.sizes[sz] || 0));
          const isEmpty = qty === 0;
          return `<button type="button"
            class="btq-size ${selSize === sz && !isEmpty ? 'active' : ''} ${isEmpty ? 'empty' : ''}"
            data-pick-sku="${esc(p.sku)}"
            data-pick-size="${sz}"
            ${isEmpty ? 'disabled' : ''}
            title="${isEmpty ? `Taille ${sz} épuisée` : `Taille ${sz}`}">${sz}</button>`;
        }).join('');

        return `
        <article class="btq-card ${isModelSoldOut ? 'is-sold-out' : ''}" style="--d:${(filtered.indexOf(p) % 3) * 70}ms;">
          <div class="btq-media-stage">
            <div class="btq-media" data-open-sku="${esc(p.sku)}">
              <img class="primary-img" src="${esc(p.catalogImage)}" alt="${esc(p.name)}" loading="lazy" />
              ${p.hoverImage ? `<img class="hover-img" src="${esc(p.hoverImage)}" alt="" aria-hidden="true" loading="lazy" />` : ''}
              ${tagHtml}
            </div>
          </div>
          <div class="btq-body">
            <div class="btq-row-title">
              <h3 class="btq-name" data-open-sku="${esc(p.sku)}">${esc(p.name)}</h3>
              <span class="btq-price">${esc(S.formatMoney(p.price, settings))}</span>
            </div>
            <div class="btq-row-shade">
              <div class="btq-swatches">${swatchesHtml}</div>
              <span class="btq-shade-name">${esc(selColor.name)}</span>
            </div>
            <div class="btq-row-size">
              <div class="btq-sizes">${sizesHtml}</div>
              <button type="button"
                class="btq-add"
                data-quick-add="${esc(p.sku)}"
                ${selQty === 0 ? 'disabled' : ''}>
                ${selQty === 0 ? 'Épuisé' : 'Ajouter'}
              </button>
            </div>
          </div>
        </article>`;
      })
      .join('');

    grid.querySelectorAll('.btq-swatch').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.selectedColorBySku[btn.dataset.sku] = btn.dataset.color;
        renderProducts();
      });
    });

    grid.querySelectorAll('[data-pick-size]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.selectedSizeBySku[btn.dataset.pickSku] = btn.dataset.pickSize;
        renderProducts();
      });
    });

    grid.querySelectorAll('[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sku = btn.dataset.quickAdd;
        addToBag(sku, state.selectedColorBySku[sku], state.selectedSizeBySku[sku]);
      });
    });

    grid.querySelectorAll('[data-open-sku]').forEach((el) => {
      el.addEventListener('click', () => openModal(el.dataset.openSku));
    });

    const cards = grid.querySelectorAll('.btq-card');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      cards.forEach((c) => io.observe(c));
    } else {
      cards.forEach((c) => c.classList.add('in-view'));
    }
  }

  function openModal(sku) {
    const product = inventory.find((p) => p.sku === sku);
    if (!product) return;
    state.modalSku = sku;
    state.modalColorId = state.selectedColorBySku[sku] || product.colors[0].id;
    state.modalSize = state.selectedSizeBySku[sku] || 'S';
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
    document.getElementById('modal-price').textContent = `${S.formatMoney(product.price, settings)} USD`;
    document.getElementById('modal-desc').textContent = product.description;

    const alertEl = document.getElementById('modal-stock-alert');
    if (qty === 0) {
      alertEl.className = 'modal-stock-alert out';
      alertEl.textContent = `Épuisé en ${color.name}, taille ${state.modalSize}.`;
    } else if (qty === 1) {
      alertEl.className = 'modal-stock-alert low';
      alertEl.textContent = `Dernière pièce disponible en ${color.name}, taille ${state.modalSize}.`;
    } else {
      alertEl.className = 'modal-stock-alert in';
      alertEl.textContent = `Disponible en ${color.name}, taille ${state.modalSize}.`;
    }

    const swatches = document.getElementById('modal-swatches');
    swatches.innerHTML = product.colors
      .map((c) => {
        const cTot = S.getColorTotal(c);
        return `<button type="button"
          class="fb-swatch lg ${c.id === color.id ? 'active' : ''} ${cTot === 0 ? 'is-empty' : ''}"
          style="background:${esc(c.hex)};"
          title="${esc(c.name)}"
          data-m-color="${esc(c.id)}"></button>`;
      })
      .join('');
    document.getElementById('modal-color-name').textContent = color.name;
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
        <small>${sQty === 0 ? 'Épuisé' : sQty === 1 ? 'Dernière' : 'Dispo'}</small>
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
      addBtn.textContent = 'Épuisé';
    } else {
      addBtn.disabled = false;
      addBtn.textContent = `Ajouter au panier · ${S.formatMoney(product.price, settings)}`;
    }
  }

  function addToBag(sku, colorId, size) {
    const avail = S.getStockQty(inventory, sku, colorId, size);
    if (avail <= 0) {
      S.showToast('Cette taille est épuisée.');
      return;
    }
    const existing = bag.find((i) => i.sku === sku && i.colorId === colorId && i.size === size);
    if (existing) {
      if (existing.qty >= avail) {
        S.showToast('Quantité maximale disponible ajoutée.');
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
    document.getElementById('floating-bag-bar')?.classList.toggle('show', count > 0);
    const delSec = document.getElementById('delivery-section');
    if (delSec) delSec.style.display = bag.length ? 'block' : 'none';

    const container = document.getElementById('bag-items');
    if (!container) return;

    if (!bag.length) {
      container.innerHTML = `<div style="text-align:center;padding:3rem 1rem;color:var(--muted);font-size:0.86rem;">Votre panier est vide.</div>`;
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
            <p>${esc(color ? color.name : item.colorId)} · Taille ${esc(item.size)}</p>
            <p style="font-weight:600;color:var(--black);margin-top:2px;">${esc(S.formatMoney(product.price, settings))} USD</p>
            <div class="bag-qty-row">
              <div class="stepper">
                <button type="button" data-bag-dec="${idx}" aria-label="Diminuer">−</button>
                <span>${item.qty}</span>
                <button type="button" data-bag-inc="${idx}" aria-label="Augmenter">+</button>
              </div>
              <button type="button" class="btn-text" data-bag-rm="${idx}">Retirer</button>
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
          S.showToast('Quantité maximale disponible ajoutée.');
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

  function getDeliveryDetails() {
    return {
      name: (document.getElementById('del-name')?.value || '').trim(),
      phone: (document.getElementById('del-phone')?.value || '').trim(),
      address: (document.getElementById('del-address')?.value || '').trim(),
      date: (document.getElementById('del-date')?.value || '').trim(),
      time: (document.getElementById('del-time')?.value || '').trim(),
      note: (document.getElementById('del-note')?.value || '').trim()
    };
  }

  function generateOrderRef() {
    return `BELL-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  function buildOrderMessage(ref, d) {
    let total = 0;
    const lines = [
      `NOUVELLE COMMANDE BELL — ${ref}`,
      'BELL — Beauty in Motion',
      '────────────────────'
    ];
    bag.forEach((item) => {
      const p = inventory.find((x) => x.sku === item.sku);
      if (!p) return;
      const c = p.colors.find((x) => x.id === item.colorId);
      const lineTotal = p.price * item.qty;
      total += lineTotal;
      lines.push(`• ${p.name} (${p.sku})`);
      lines.push(`  ${c ? c.name : item.colorId} | Taille ${item.size} × ${item.qty} — ${S.formatMoney(lineTotal, settings)} USD`);
    });
    lines.push('────────────────────');
    lines.push(`Sous-total : ${S.formatMoney(total, settings)} USD`);
    if (d && (d.name || d.address)) {
      lines.push('');
      lines.push('LIVRAISON');
      if (d.name) lines.push(`Nom : ${d.name}`);
      if (d.phone) lines.push(`Téléphone : ${d.phone}`);
      if (d.address) lines.push(`Où : ${d.address}`);
      if (d.date) lines.push(`Quand : ${d.date} · ${d.time}`);
      if (d.note) lines.push(`Note : ${d.note}`);
    }
    return lines.join('\n');
  }

  function openBag() {
    initDeliveryDateDefault();
    document.getElementById('bag-drawer-backdrop').classList.add('open');
  }

  function closeBag() {
    document.getElementById('bag-drawer-backdrop').classList.remove('open');
  }

  let currentLbIndex = 0;

  function showLightboxAt(idx) {
    const list = window.BELL_LOOKBOOK;
    if (!list.length) return;
    currentLbIndex = (idx + list.length) % list.length;
    const item = list[currentLbIndex];
    const lbImg = document.getElementById('lightbox-img');
    const lbCap = document.getElementById('lb-caption');
    const lbBio = document.getElementById('lb-bio');
    const lbCount = document.getElementById('lb-counter');
    if (lbImg) { lbImg.src = item.src; lbImg.alt = item.caption; }
    if (lbCap) lbCap.textContent = item.caption;
    if (lbBio) lbBio.textContent = item.bio || '';
    if (lbCount) lbCount.textContent = `${String(currentLbIndex + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
  }

  function setRunwayLook(idx) {
    const list = window.BELL_LOOKBOOK;
    if (!list.length) return;
    currentLbIndex = (idx + list.length) % list.length;
    const item = list[currentLbIndex];

    const mainImg = document.getElementById('runway-main-img');
    if (mainImg) {
      mainImg.classList.add('is-switching');
      setTimeout(() => {
        mainImg.src = item.src;
        mainImg.alt = item.caption;
        mainImg.classList.remove('is-switching');
      }, 140);
    }

    const idxEl = document.getElementById('runway-index');
    const capEl = document.getElementById('runway-caption');
    const bioEl = document.getElementById('runway-bio');
    const cntEl = document.getElementById('runway-count');
    const fillEl = document.getElementById('runway-progress-fill');
    if (idxEl) idxEl.textContent = String(currentLbIndex + 1).padStart(2, '0');
    if (capEl) capEl.textContent = item.caption;
    if (bioEl) bioEl.textContent = item.bio || '';
    if (cntEl) cntEl.textContent = `LOOK ${String(currentLbIndex + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
    if (fillEl) fillEl.style.width = `${((currentLbIndex + 1) / list.length) * 100}%`;

    document.querySelectorAll('.runway-thumb').forEach((btn, i) => {
      btn.classList.toggle('active', i === currentLbIndex);
      if (i === currentLbIndex) btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
  }

  function renderLookbook() {
    const strip = document.getElementById('lookbook-grid');
    if (!strip) return;
    strip.innerHTML = window.BELL_LOOKBOOK
      .map(
        (item, idx) => `
        <button type="button" class="runway-thumb ${idx === 0 ? 'active' : ''}" data-rw-idx="${idx}" aria-label="${esc(item.caption)}">
          <img src="${esc(item.src)}" alt="${esc(item.caption)}" loading="lazy" />
        </button>`
      )
      .join('');

    strip.querySelectorAll('.runway-thumb').forEach((btn) => {
      btn.addEventListener('click', () => setRunwayLook(Number(btn.dataset.rwIdx)));
    });

    document.getElementById('runway-prev')?.addEventListener('click', () => setRunwayLook(currentLbIndex - 1));
    document.getElementById('runway-next')?.addEventListener('click', () => setRunwayLook(currentLbIndex + 1));
    document.getElementById('runway-open-full')?.addEventListener('click', () => {
      showLightboxAt(currentLbIndex);
      document.getElementById('lightbox-backdrop')?.classList.add('open');
    });

    setRunwayLook(0);
  }

  function wireEvents() {
    const mBackdrop = document.getElementById('mobile-nav-backdrop');
    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => mBackdrop?.classList.add('open'));
    document.getElementById('mobile-nav-close')?.addEventListener('click', () => mBackdrop?.classList.remove('open'));
    mBackdrop?.addEventListener('click', (e) => { if (e.target === mBackdrop) mBackdrop.classList.remove('open'); });
    document.querySelectorAll('.m-nav-link').forEach((a) => a.addEventListener('click', () => mBackdrop?.classList.remove('open')));

    document.getElementById('size-filter')?.addEventListener('change', (e) => { state.sizeFilter = e.target.value; renderProducts(); });
    document.getElementById('availability-filter')?.addEventListener('change', (e) => { state.availability = e.target.value; renderProducts(); });

    document.getElementById('modal-close-btn')?.addEventListener('click', closeModal);
    document.getElementById('product-modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'product-modal-backdrop') closeModal(); });
    document.getElementById('modal-add-btn')?.addEventListener('click', () => { if (state.modalSku) addToBag(state.modalSku, state.modalColorId, state.modalSize); });

    document.getElementById('open-bag-btn')?.addEventListener('click', openBag);
    document.getElementById('floating-bag-bar')?.addEventListener('click', openBag);
    document.getElementById('close-bag-btn')?.addEventListener('click', closeBag);
    document.getElementById('bag-drawer-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'bag-drawer-backdrop') closeBag(); });

    document.getElementById('copy-order-btn')?.addEventListener('click', () => {
      if (!bag.length) return S.showToast('Votre panier est vide.');
      const msg = buildOrderMessage(generateOrderRef(), getDeliveryDetails());
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).then(() => S.showToast('Récapitulatif copié.'));
      else window.prompt('Copiez votre commande :', msg);
    });

    document.getElementById('whatsapp-order-btn')?.addEventListener('click', () => {
      if (!bag.length) return S.showToast('Votre panier est vide.');
      const d = getDeliveryDetails();
      if (!d.name || !d.phone || !d.address || !d.date) {
        S.showToast('Veuillez renseigner nom, téléphone, adresse et date.');
        document.getElementById('delivery-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const ref = generateOrderRef();
      const msg = buildOrderMessage(ref, d);
      const waUrl = `https://wa.me/${getWaNumber()}?text=${encodeURIComponent(msg)}`;
      document.getElementById('confirm-ref').textContent = ref;
      document.getElementById('confirm-name').textContent = d.name.split(' ')[0];
      document.getElementById('confirm-wa-link').href = waUrl;
      document.getElementById('confirm-details').innerHTML = `
        <div><strong>Où :</strong> ${esc(d.address)}</div>
        <div><strong>Quand :</strong> ${esc(d.date)} · ${esc(d.time)}</div>
        <div><strong>Contact :</strong> ${esc(d.phone)}</div>
        ${d.note ? `<div><strong>Note :</strong> ${esc(d.note)}</div>` : ''}`;
      closeBag();
      document.getElementById('order-confirm-backdrop').classList.add('open');
      window.open(waUrl, '_blank', 'noopener');
    });

    const confirmBackdrop = document.getElementById('order-confirm-backdrop');
    document.getElementById('confirm-close-btn')?.addEventListener('click', () => confirmBackdrop?.classList.remove('open'));
    confirmBackdrop?.addEventListener('click', (e) => { if (e.target === confirmBackdrop) confirmBackdrop.classList.remove('open'); });

    const lbBackdrop = document.getElementById('lightbox-backdrop');
    document.getElementById('lightbox-close')?.addEventListener('click', () => lbBackdrop.classList.remove('open'));
    document.getElementById('lb-prev')?.addEventListener('click', (e) => { e.stopPropagation(); showLightboxAt(currentLbIndex - 1); });
    document.getElementById('lb-next')?.addEventListener('click', (e) => { e.stopPropagation(); showLightboxAt(currentLbIndex + 1); });
    lbBackdrop?.addEventListener('click', (e) => { if (e.target === lbBackdrop) lbBackdrop.classList.remove('open'); });

    document.addEventListener('keydown', (e) => {
      if (lbBackdrop?.classList.contains('open')) {
        if (e.key === 'ArrowLeft') showLightboxAt(currentLbIndex - 1);
        if (e.key === 'ArrowRight') showLightboxAt(currentLbIndex + 1);
      }
      if (e.key === 'Escape') {
        closeModal(); closeBag();
        mBackdrop?.classList.remove('open');
        confirmBackdrop?.classList.remove('open');
        lbBackdrop?.classList.remove('open');
      }
    });

    window.addEventListener('storage', (e) => {
      if (e.key === S.KEYS.inventory || e.key === S.KEYS.settings) {
        inventory = S.getInventory();
        settings = S.getSettings();
        renderProducts();
        renderBag();
      }
    });
  }

  function initSignatureReveal() {
    const els = document.querySelectorAll('.sig-reveal, .pres-reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in-view'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );
    els.forEach((el) => io.observe(el));
  }

  // Always start from the hero at the very top whenever opened or refreshed
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  window.addEventListener('load', () => window.scrollTo(0, 0));
  window.addEventListener('beforeunload', () => window.scrollTo(0, 0));

  initDeliveryDateDefault();
  renderCategories();
  renderProducts();
  renderBag();
  renderLookbook();
  initSignatureReveal();
  wireEvents();
})();
