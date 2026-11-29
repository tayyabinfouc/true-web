(function (global) {
  'use strict';

  const CVApp = (global.CVApp = global.CVApp || {});
  let activeZoomTplId = null;

  /* ========================================================================
     1. ADAPTIVE A4 PREVIEW SCALER (Mobile, Tablet & Desktop)
     ======================================================================== */
  function updateAllScales() {
    const stages = document.querySelectorAll('.cv-preview-stage');
    stages.forEach((stage) => {
      const wrap = stage.querySelector('.cv-scale-wrap');
      const sheet = stage.querySelector('.cv-sheet');
      if (!wrap || !sheet) return;

      const availableWidth = stage.clientWidth;
      if (!availableWidth) return;

      const baseWidth = 794;
      const scale = Math.min(1, availableWidth / baseWidth);

      sheet.style.transform = `scale(${scale})`;
      wrap.style.width = `${Math.round(baseWidth * scale)}px`;
      wrap.style.height = `${Math.round(sheet.offsetHeight * scale)}px`;
    });
  }

  /* ========================================================================
     2. SINGLE-TEMPLATE A4 PDF / PRINT EXPORTER
     ======================================================================== */
  function printTemplate(templateId) {
    const card = document.querySelector(`.template-card[data-tpl-id="${templateId}"]`);
    if (!card) return;

    const data = CVApp.state.get();
    const tpl = CVApp.registry.getById(templateId);
    const prevTitle = document.title;
    const personName = (data.personal?.fullName || 'My CV').trim();
    const tplName = tpl ? tpl.name : 'CV';

    document.querySelectorAll('.template-card.is-print-target').forEach((el) => {
      el.classList.remove('is-print-target');
    });

    document.body.classList.add('is-printing-single');
    card.classList.add('is-print-target');
    document.title = `${personName} - ${tplName}`;

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      document.body.classList.remove('is-printing-single');
      card.classList.remove('is-print-target');
      document.title = prevTitle;
      window.removeEventListener('afterprint', cleanup);
      requestAnimationFrame(updateAllScales);
    };

    window.addEventListener('afterprint', cleanup);

    setTimeout(() => {
      window.print();
      setTimeout(cleanup, 1500);
    }, 60);
  }

  /* ========================================================================
     3. SHOWCASE RENDERING, THEMES & ZOOM MODAL
     ======================================================================== */
  function mixWithWhite(hex, whiteRatio = 0.86) {
    const clean = (hex || '').replace('#', '');
    if (clean.length !== 6) return '#edf6fc';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const mix = (c) => Math.round(c + (255 - c) * whiteRatio);
    return (
      '#' +
      [mix(r), mix(g), mix(b)]
        .map((v) => v.toString(16).padStart(2, '0'))
        .join('')
    );
  }

  function getActiveTheme(tpl) {
    const saved = CVApp.state.get().templateThemes?.[tpl.id];
    return saved || null;
  }

  function renderShowcase() {
    const data = CVApp.state.get();
    const templates = CVApp.registry.getAll();
    const jumpNav = document.getElementById('showcase-jump-nav');
    const feed = document.getElementById('templates-feed');
    const esc = CVApp.utils.escapeHtml;

    jumpNav.innerHTML = templates
      .map(
        (tpl) =>
          `<a href="#card-${esc(tpl.id)}" class="jump-pill">${esc(tpl.number)} &middot; ${esc(tpl.name)}</a>`
      )
      .join('');

    feed.innerHTML = templates
      .map((tpl) => {
        const activeTheme = getActiveTheme(tpl);
        const activeId = activeTheme?.id || 'original';
        const curPrimary = activeTheme?.primary || tpl.defaultColors.primary;
        const curAccent =
          activeTheme?.accent ||
          activeTheme?.accentLight ||
          tpl.defaultColors.accent ||
          tpl.defaultColors.accentLight;

        const swatchesHtml = tpl.themes
          .map((th) => {
            const c1 = th.primary;
            const c2 = th.accent || th.accentLight || '#ffffff';
            const isActive = activeId === th.id;
            return `
            <button
              type="button"
              class="swatch-btn ${isActive ? 'is-active' : ''}"
              title="${esc(th.label)}"
              aria-label="${esc(th.label)}"
              data-tpl-swatch="${esc(tpl.id)}"
              data-theme-id="${esc(th.id)}"
              style="background: linear-gradient(135deg, ${c1} 50%, ${c2} 50%);"
            ></button>`;
          })
          .join('');

        return `
        <article id="card-${esc(tpl.id)}" class="template-card" data-tpl-id="${esc(tpl.id)}">
          <div class="template-card-toolbar">
            <div class="tpl-meta">
              <h3>${esc(tpl.number)} &mdash; ${esc(tpl.name)}</h3>
              <span class="tpl-tag">${esc(tpl.tag)}</span>
            </div>

            <div class="tpl-controls-row">
              <div class="theme-swatches">
                <span class="theme-swatches-label">Theme:</span>
                ${swatchesHtml}
                <label class="custom-color-label" title="Custom Primary Color">
                  <span>Primary</span>
                  <input type="color" class="custom-color-input" data-custom-primary="${esc(tpl.id)}" value="${esc(curPrimary)}" />
                </label>
                <label class="custom-color-label" title="Custom Accent Color">
                  <span>Accent</span>
                  <input type="color" class="custom-color-input" data-custom-accent="${esc(tpl.id)}" value="${esc(curAccent)}" />
                </label>
              </div>

              <div class="tpl-action-btns">
                <button type="button" class="btn-secondary-sm" data-zoom-tpl="${esc(tpl.id)}">Zoom</button>
                <button type="button" class="btn-primary-sm" data-print-tpl="${esc(tpl.id)}">Download PDF</button>
              </div>
            </div>
          </div>

          <div class="cv-preview-stage">
            <div class="cv-scale-wrap">
              ${tpl.render(data, activeTheme)}
            </div>
          </div>
        </article>`;
      })
      .join('');

    bindShowcaseCardEvents();
    requestAnimationFrame(() => {
      updateAllScales();
      setTimeout(updateAllScales, 150);
    });
  }

  function refreshSingleTemplate(tplId) {
    const tpl = CVApp.registry.getById(tplId);
    const card = document.querySelector(`.template-card[data-tpl-id="${tplId}"]`);
    if (!tpl || !card) return;

    const data = CVApp.state.get();
    const activeTheme = getActiveTheme(tpl);
    const activeId = activeTheme?.id || 'original';

    const wrap = card.querySelector('.cv-scale-wrap');
    if (wrap) {
      wrap.innerHTML = tpl.render(data, activeTheme);
    }

    card.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.themeId === activeId);
    });

    const pInput = card.querySelector(`[data-custom-primary="${tplId}"]`);
    const aInput = card.querySelector(`[data-custom-accent="${tplId}"]`);
    if (pInput) pInput.value = activeTheme?.primary || tpl.defaultColors.primary;
    if (aInput) {
      aInput.value =
        activeTheme?.accent ||
        activeTheme?.accentLight ||
        tpl.defaultColors.accent ||
        tpl.defaultColors.accentLight;
    }

    requestAnimationFrame(updateAllScales);
  }

  function bindShowcaseCardEvents() {
    document.querySelectorAll('[data-tpl-swatch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tplId = btn.dataset.tplSwatch;
        const themeId = btn.dataset.themeId;
        const tpl = CVApp.registry.getById(tplId);
        if (!tpl) return;

        if (themeId === 'original') {
          CVApp.state.setTemplateTheme(tplId, 'original');
        } else {
          const found = tpl.themes.find((t) => t.id === themeId);
          if (found) CVApp.state.setTemplateTheme(tplId, { ...found });
        }
        refreshSingleTemplate(tplId);
      });
    });

    document.querySelectorAll('[data-custom-primary], [data-custom-accent]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const tplId = inp.dataset.customPrimary || inp.dataset.customAccent;
        const tpl = CVApp.registry.getById(tplId);
        if (!tpl) return;

        const pInput = document.querySelector(`[data-custom-primary="${tplId}"]`);
        const aInput = document.querySelector(`[data-custom-accent="${tplId}"]`);
        const primary = pInput ? pInput.value : tpl.defaultColors.primary;
        const accentRaw = aInput ? aInput.value : tpl.defaultColors.accent || '#edf6fc';

        const themeObj = {
          id: 'custom',
          primary,
          accent: accentRaw,
          accentLight:
            tplId === 'tpl-3'
              ? mixWithWhite(accentRaw, 0.86)
              : tplId === 'tpl-1'
                ? mixWithWhite(accentRaw, 0.22)
                : accentRaw
        };

        CVApp.state.setTemplateTheme(tplId, themeObj);
        refreshSingleTemplate(tplId);
      });
    });

    document.querySelectorAll('[data-print-tpl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        printTemplate(btn.dataset.printTpl);
      });
    });

    document.querySelectorAll('[data-zoom-tpl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openZoomModal(btn.dataset.zoomTpl);
      });
    });
  }

  function openZoomModal(tplId) {
    const tpl = CVApp.registry.getById(tplId);
    if (!tpl) return;

    activeZoomTplId = tplId;
    const modal = document.getElementById('zoom-modal');
    const titleEl = document.getElementById('zoom-modal-title');
    const bodyEl = document.getElementById('zoom-modal-body');

    titleEl.textContent = `${tpl.number} — ${tpl.name} (Full A4 Preview)`;
    bodyEl.innerHTML = tpl.render(CVApp.state.get(), getActiveTheme(tpl));
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeZoomModal() {
    const modal = document.getElementById('zoom-modal');
    modal.hidden = true;
    document.getElementById('zoom-modal-body').innerHTML = '';
    document.body.style.overflow = '';
    activeZoomTplId = null;
  }

  function showShowcase() {
    document.getElementById('stage-wizard').hidden = true;
    document.getElementById('stage-showcase').hidden = false;
    renderShowcase();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showWizard() {
    closeZoomModal();
    document.getElementById('stage-showcase').hidden = true;
    document.getElementById('stage-wizard').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ========================================================================
     4. APP INITIALIZATION
     ======================================================================== */
  function init() {
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateAllScales, 75);
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateAllScales);
    }

    CVApp.wizard.init(showShowcase);

    document.getElementById('btn-load-sample').addEventListener('click', () => {
      CVApp.state.setSample();
      CVApp.wizard.syncFormFromState();
      CVApp.utils.showToast('Sample CV loaded! Click Next or jump to Step 6.');
    });

    document.getElementById('btn-reset-all').addEventListener('click', () => {
      if (!window.confirm('Clear all your entered CV information?')) return;
      CVApp.state.resetAll();
      CVApp.wizard.syncFormFromState();
      CVApp.wizard.goToStep(1);
      CVApp.utils.showToast('All fields cleared.');
    });

    document.getElementById('btn-back-to-form').addEventListener('click', showWizard);

    document.getElementById('btn-reset-all-themes').addEventListener('click', () => {
      CVApp.state.resetAllThemes();
      renderShowcase();
      CVApp.utils.showToast('All 6 templates reset to original colors.');
    });

    document.getElementById('btn-close-zoom').addEventListener('click', closeZoomModal);

    document.getElementById('btn-zoom-print').addEventListener('click', () => {
      if (!activeZoomTplId) return;
      const targetId = activeZoomTplId;
      closeZoomModal();
      printTemplate(targetId);
    });

    document.getElementById('zoom-modal').addEventListener('click', (e) => {
      if (e.target.id === 'zoom-modal' || e.target.id === 'zoom-modal-body') {
        closeZoomModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !document.getElementById('zoom-modal').hidden) {
        closeZoomModal();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);