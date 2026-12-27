/* Chief Admin Dashboard logic for BELL — Beauty in Motion */
(function () {
  const S = window.BellStore;
  const esc = S.escapeHtml;

  let inventory = S.getInventory();
  let settings = S.getSettings();
  let filterMode = 'All';
  let search = '';

  const AUTH_KEY = 'bell_admin_session_ok';

  function isAuthed() {
    return sessionStorage.getItem(AUTH_KEY) === '1';
  }

  function renderAuthGate() {
    const loginView = document.getElementById('admin-login-view');
    const appView = document.getElementById('admin-app-view');
    if (isAuthed()) {
      loginView.style.display = 'none';
      appView.style.display = 'block';
      renderAll();
    } else {
      loginView.style.display = 'flex';
      appView.style.display = 'none';
    }
  }

  function renderKpis() {
    const stats = S.getStats(inventory);
    document.getElementById('kpi-total').textContent = stats.totalPieces;
    document.getElementById('kpi-in').textContent = stats.inStockVariants;
    document.getElementById('kpi-low').textContent = stats.lowStockVariants;
    document.getElementById('kpi-out').textContent = stats.outOfStockVariants;
    const upd = document.getElementById('last-updated-label');
    if (upd && settings.lastUpdated) {
      upd.textContent = `Dernière mise à jour : ${new Date(settings.lastUpdated).toLocaleString('fr-FR')}`;
    }
  }

  function renderSettings() {
    document.getElementById('set-currency').value = settings.currency || '$';
    document.getElementById('set-whatsapp').value = settings.whatsapp || '';
    document.getElementById('set-pin').value = settings.adminPin || '2026';
    document.getElementById('set-announcement').value = settings.announcement || '';
  }

  function rowMatches(product, color) {
    const cTot = S.getColorTotal(color);
    const hasOut = window.BELL_SIZES.some((sz) => Number(color.sizes[sz] || 0) === 0);
    const hasLow = window.BELL_SIZES.some((sz) => Number(color.sizes[sz] || 0) === 1);

    if (filterMode === 'HasOut' && !hasOut) return false;
    if (filterMode === 'HasLow' && !hasLow) return false;
    if (filterMode === 'SoldOut' && cTot > 0) return false;

    const q = search.trim().toLowerCase();
    if (q) {
      const hay = `${product.sku} ${product.name} ${color.name} ${product.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function renderModels() {
    const container = document.getElementById('admin-models-list');
    let html = '';

    inventory.forEach((product, pIdx) => {
      const matchingColors = product.colors
        .map((color, cIdx) => ({ color, cIdx }))
        .filter(({ color }) => rowMatches(product, color));

      if (!matchingColors.length) return;

      const pTotal = S.getProductTotal(product);
      const badgeCls = pTotal === 0 ? 'badge-out' : pTotal <= 4 ? 'badge-low' : 'badge-in';

      const rowsHtml = matchingColors
        .map(({ color, cIdx }) => {
          const cTot = S.getColorTotal(color);
          const cells = window.BELL_SIZES.map((sz) => {
            const qty = Math.max(0, Number(color.sizes[sz] || 0));
            return `
            <td class="${qty === 0 ? 'qty-cell-zero' : ''}">
              <div class="stepper">
                <button type="button" data-step="${pIdx}:${cIdx}:${sz}:-1" aria-label="Decrease ${esc(color.name)} ${sz}">−</button>
                <input type="number" min="0" value="${qty}" data-input="${pIdx}:${cIdx}:${sz}" aria-label="${esc(color.name)} ${sz} quantity" />
                <button type="button" data-step="${pIdx}:${cIdx}:${sz}:1" aria-label="Increase ${esc(color.name)} ${sz}">+</button>
              </div>
            </td>`;
          }).join('');

          return `
          <tr>
            <td>
              <div class="admin-color-cell">
                <span class="color-dot" style="background:${esc(color.hex)};"></span>
                <span>${esc(color.name)}</span>
              </div>
            </td>
            ${cells}
            <td>
              <span class="badge ${cTot === 0 ? 'badge-out' : cTot <= 2 ? 'badge-low' : 'badge-in'}">
                ${cTot === 0 ? 'Épuisé' : `${cTot} pcs`}
              </span>
            </td>
            <td>
              <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                <button type="button" class="btn-sm" data-restock="${pIdx}:${cIdx}">+1 Tout</button>
                <button type="button" class="btn-sm danger" data-zero="${pIdx}:${cIdx}">Épuisé (0)</button>
              </div>
            </td>
          </tr>`;
        })
        .join('');

      html += `
      <section class="admin-model-card">
        <div class="admin-model-head">
          <img class="admin-model-thumb" src="${esc(product.catalogImage)}" alt="${esc(product.name)}" />
          <div class="admin-model-meta">
            <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">
              <span class="badge badge-sku">${esc(product.sku)}</span>
              <span class="badge ${badgeCls}">${pTotal === 0 ? 'Modèle Épuisé' : `${pTotal} pcs`}</span>
              <span style="font-size:0.76rem;color:var(--ink-subtle);">${esc(product.technology)}</span>
            </div>
            <div class="admin-meta-inputs">
              <input class="input-field" style="min-width:210px;font-weight:700;" data-edit-name="${pIdx}" value="${esc(product.name)}" aria-label="Nom du modèle" />
              <label style="font-size:0.76rem;color:var(--ink-muted);display:flex;align-items:center;gap:0.35rem;">
                Prix (${esc(settings.currency)})
                <input class="input-field" type="number" min="0" step="0.5" style="width:92px;" data-edit-price="${pIdx}" value="${Number(product.price)}" />
              </label>
            </div>
          </div>
          <div>
            <button type="button" class="btn-sm danger" data-zero-model="${pIdx}">Tout à 0</button>
          </div>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Couleur</th>
                <th>Taille S</th>
                <th>Taille M</th>
                <th>Taille L</th>
                <th>Taille XL</th>
                <th>Statut</th>
                <th>Actions rapides</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </section>`;
    });

    container.innerHTML =
      html ||
      `<div class="empty-state"><h3>No colorways match this filter.</h3><p style="color:var(--ink-muted);margin:0;">Switch back to "All Models" or clear your search.</p></div>`;

    wireModelEvents(container);
  }

  function persist(toastMsg) {
    S.saveInventory(inventory);
    renderKpis();
    renderModels();
    if (toastMsg) S.showToast(toastMsg);
  }

  function wireModelEvents(container) {
    container.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [pIdx, cIdx, sz, delta] = btn.dataset.step.split(':');
        const cur = Number(inventory[pIdx].colors[cIdx].sizes[sz] || 0);
        inventory[pIdx].colors[cIdx].sizes[sz] = Math.max(0, cur + Number(delta));
        persist('Stock updated & synced to storefront.');
      });
    });

    container.querySelectorAll('[data-input]').forEach((input) => {
      input.addEventListener('change', () => {
        const [pIdx, cIdx, sz] = input.dataset.input.split(':');
        const val = Math.max(0, parseInt(input.value || '0', 10) || 0);
        inventory[pIdx].colors[cIdx].sizes[sz] = val;
        persist('Stock updated.');
      });
    });

    container.querySelectorAll('[data-restock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [pIdx, cIdx] = btn.dataset.restock.split(':');
        window.BELL_SIZES.forEach((sz) => {
          inventory[pIdx].colors[cIdx].sizes[sz] = Number(inventory[pIdx].colors[cIdx].sizes[sz] || 0) + 1;
        });
        persist('Added +1 to all sizes.');
      });
    });

    container.querySelectorAll('[data-zero]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [pIdx, cIdx] = btn.dataset.zero.split(':');
        const cName = inventory[pIdx].colors[cIdx].name;
        window.BELL_SIZES.forEach((sz) => (inventory[pIdx].colors[cIdx].sizes[sz] = 0));
        persist(`${cName} marked Sold Out (0 left).`);
      });
    });

    container.querySelectorAll('[data-zero-model]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pIdx = Number(btn.dataset.zeroModel);
        const sku = inventory[pIdx].sku;
        if (!window.confirm(`Mark ALL colors & sizes of ${sku} as Sold Out (0)?`)) return;
        inventory[pIdx].colors.forEach((c) => window.BELL_SIZES.forEach((sz) => (c.sizes[sz] = 0)));
        persist(`${sku} marked completely Sold Out.`);
      });
    });

    container.querySelectorAll('[data-edit-name]').forEach((input) => {
      input.addEventListener('change', () => {
        inventory[Number(input.dataset.editName)].name = input.value.trim() || 'Untitled Style';
        persist('Product name updated.');
      });
    });

    container.querySelectorAll('[data-edit-price]').forEach((input) => {
      input.addEventListener('change', () => {
        inventory[Number(input.dataset.editPrice)].price = Math.max(0, Number(input.value) || 0);
        persist('Price updated.');
      });
    });
  }

  function checkInviteBackend() {
    const badge = document.getElementById('invite-mode-badge');
    if (!badge) return;
    fetch('/api/invite', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d.persistent) {
          badge.className = 'badge badge-in';
          badge.textContent = 'Persistance globale active (Redis)';
        } else {
          badge.className = 'badge badge-low';
          badge.textContent = 'Mode mémoire (connecter Upstash Redis pour 100% permanent)';
        }
      })
      .catch(() => {
        badge.className = 'badge badge-out';
        badge.textContent = 'API indisponible en local';
      });
  }

  function renderAll() {
    renderKpis();
    renderSettings();
    renderModels();
    checkInviteBackend();
  }

  function wireStatic() {
    document.getElementById('admin-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = document.getElementById('admin-pin-field').value.trim();
      if (entered === String(settings.adminPin || '2026')) {
        sessionStorage.setItem(AUTH_KEY, '1');
        renderAuthGate();
        S.showToast('Welcome back, Chief.');
      } else {
        document.getElementById('login-error').textContent = 'Code PIN incorrect. Veuillez réessayer.';
      }
    });

    document.getElementById('admin-logout-btn').addEventListener('click', () => {
      sessionStorage.removeItem(AUTH_KEY);
      renderAuthGate();
    });

    document.getElementById('admin-search').addEventListener('input', (e) => {
      search = e.target.value;
      renderModels();
    });

    document.querySelectorAll('[data-admin-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-admin-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        filterMode = btn.dataset.adminFilter;
        renderModels();
      });
    });

    document.getElementById('save-settings-btn').addEventListener('click', () => {
      settings.currency = document.getElementById('set-currency').value.trim() || '$';
      settings.whatsapp = document.getElementById('set-whatsapp').value.trim();
      settings.adminPin = document.getElementById('set-pin').value.trim() || '2026';
      settings.announcement = document.getElementById('set-announcement').value.trim();
      S.saveSettings(settings);
      renderModels();
      S.showToast('Settings saved & synced.');
    });

    document.getElementById('export-json-btn').addEventListener('click', () => {
      const payload = JSON.stringify({ exportedAt: new Date().toISOString(), settings, inventory }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bell-inventory-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      S.showToast('Inventory JSON backup downloaded.');
    });

    document.getElementById('import-json-input').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const list = Array.isArray(parsed) ? parsed : parsed.inventory;
          if (!Array.isArray(list) || !list.length) throw new Error('Invalid inventory format');
          inventory = list;
          if (parsed.settings) {
            settings = Object.assign({}, settings, parsed.settings);
            S.saveSettings(settings);
          }
          persist('Backup imported & synced to storefront.');
          renderSettings();
        } catch (err) {
          S.showToast(`Import failed: ${err.message}`);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('generate-invite-btn')?.addEventListener('click', async () => {
      const label = (document.getElementById('invite-label-input')?.value || '').trim();
      const btn = document.getElementById('generate-invite-btn');
      btn.disabled = true;
      btn.textContent = 'Génération…';
      try {
        const res = await fetch('/api/invite', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-pin': String(settings.adminPin || '2026')
          },
          body: JSON.stringify({ label })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Erreur lors de la génération');
        document.getElementById('invite-url-output').value = data.url;
        const msg = label
          ? `Bonjour ${label} ✨ Voici votre lien privé BELL (valable pour 1 seule visite) :\n${data.url}`
          : `Bonjour ✨ Voici votre lien privé BELL (valable pour 1 seule visite) :\n${data.url}`;
        document.getElementById('wa-invite-btn').href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
        document.getElementById('invite-result-box').style.display = 'block';
        S.showToast('Lien unique prêt à partager !');
      } catch (err) {
        S.showToast(err.message || 'Impossible de générer le lien.');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Générer un lien unique';
      }
    });

    document.getElementById('copy-invite-btn')?.addEventListener('click', () => {
      const val = document.getElementById('invite-url-output')?.value || '';
      if (!val) return;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(val).then(() => S.showToast('Lien unique copié !'));
      } else {
        window.prompt('Copiez ce lien unique :', val);
      }
    });

    document.getElementById('reset-pdf-btn').addEventListener('click', () => {
      if (!window.confirm('Reset ALL stock counts back to the original verified PDF ledger (101 pieces)?')) return;
      inventory = S.resetInventory();
      renderKpis();
      renderModels();
      S.showToast('Reset to original PDF stock (101 pcs).');
    });
  }

  wireStatic();
  renderAuthGate();
})();
