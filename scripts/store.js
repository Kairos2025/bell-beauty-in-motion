/* Shared localStorage state & stock utility functions for BELL storefront and Chief Admin */
(function () {
  const KEYS = {
    inventory: 'bell_inventory_v1',
    settings: 'bell_settings_v2',
    bag: 'bell_bag_v1'
  };

  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  function getInventory() {
    try {
      const raw = localStorage.getItem(KEYS.inventory);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {
      // Fallback to verified seed
    }
    return clone(window.BELL_SEED_INVENTORY);
  }

  function saveInventory(inventory) {
    localStorage.setItem(KEYS.inventory, JSON.stringify(inventory));
    const settings = getSettings();
    settings.lastUpdated = new Date().toISOString();
    saveSettings(settings);
  }

  function resetInventory() {
    const fresh = clone(window.BELL_SEED_INVENTORY);
    saveInventory(fresh);
    return fresh;
  }

  function getSettings() {
    try {
      const raw = localStorage.getItem(KEYS.settings);
      if (raw) return Object.assign({}, window.BELL_DEFAULT_SETTINGS, JSON.parse(raw));
    } catch (_) {
      // ignore
    }
    return clone(window.BELL_DEFAULT_SETTINGS);
  }

  function saveSettings(settings) {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
  }

  function getBag() {
    try {
      const raw = localStorage.getItem(KEYS.bag);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // ignore
    }
    return [];
  }

  function saveBag(bag) {
    localStorage.setItem(KEYS.bag, JSON.stringify(bag));
  }

  function getColorTotal(color) {
    return window.BELL_SIZES.reduce((sum, sz) => sum + Math.max(0, Number(color.sizes[sz] || 0)), 0);
  }

  function getProductTotal(product) {
    return product.colors.reduce((sum, c) => sum + getColorTotal(c), 0);
  }

  function getProductOutCount(product) {
    let out = 0;
    product.colors.forEach((c) => {
      window.BELL_SIZES.forEach((sz) => {
        if (Number(c.sizes[sz] || 0) <= 0) out += 1;
      });
    });
    return out;
  }

  function getStats(inventory) {
    let totalPieces = 0;
    let totalVariants = 0;
    let inStockVariants = 0;
    let lowStockVariants = 0;
    let outOfStockVariants = 0;
    let soldOutModels = 0;

    inventory.forEach((p) => {
      const modelTotal = getProductTotal(p);
      if (modelTotal === 0) soldOutModels += 1;
      p.colors.forEach((c) => {
        window.BELL_SIZES.forEach((sz) => {
          const qty = Math.max(0, Number(c.sizes[sz] || 0));
          totalVariants += 1;
          totalPieces += qty;
          if (qty === 0) outOfStockVariants += 1;
          else if (qty === 1) {
            lowStockVariants += 1;
            inStockVariants += 1;
          } else {
            inStockVariants += 1;
          }
        });
      });
    });

    return {
      models: inventory.length,
      totalPieces,
      totalVariants,
      inStockVariants,
      lowStockVariants,
      outOfStockVariants,
      soldOutModels
    };
  }

  function formatMoney(amount, settings) {
    const s = settings || getSettings();
    const num = Number(amount || 0);
    if (s.currency.length > 2) return `${num.toFixed(0)} ${s.currency}`;
    return `${s.currency}${num.toFixed(2).replace(/\.00$/, '')}`;
  }

  function getStockQty(inventory, sku, colorId, size) {
    const product = inventory.find((p) => p.sku === sku);
    if (!product) return 0;
    const color = product.colors.find((c) => c.id === colorId);
    if (!color) return 0;
    return Math.max(0, Number(color.sizes[size] || 0));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    let el = document.getElementById('bell-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'bell-toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  window.BellStore = {
    KEYS,
    getInventory,
    saveInventory,
    resetInventory,
    getSettings,
    saveSettings,
    getBag,
    saveBag,
    getColorTotal,
    getProductTotal,
    getProductOutCount,
    getStats,
    getStockQty,
    formatMoney,
    escapeHtml,
    showToast
  };
})();
