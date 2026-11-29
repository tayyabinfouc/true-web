(function (global) {
  'use strict';

  const CVApp = (global.CVApp = global.CVApp || {});
  const { escapeHtml, splitLines, splitName, formatDateRange, iconSvg, hobbyIcon } = CVApp.utils;

  /* ========================================================================
     TEMPLATE 1: Executive Gold Ribbon (Base Design #1)
     ======================================================================== */
  const tpl1 = {
    id: 'tpl-1',
    number: '01',
    name: 'Executive Gold Ribbon',
    tag: 'Corporate & Classic',
    defaultColors: { primary: '#1a3c48', accent: '#b59254', accentLight: '#d5b476' },
    themes: [
      { id: 'original', label: 'Original Teal & Gold', primary: '#1a3c48', accent: '#b59254', accentLight: '#d5b476' },
      { id: 'navy-gold', label: 'Midnight & Amber', primary: '#0f2544', accent: '#c98a3a', accentLight: '#e3ac63' },
      { id: 'emerald', label: 'Forest & Champagne', primary: '#143a2e', accent: '#a88f56', accentLight: '#d1ba83' },
      { id: 'charcoal', label: 'Obsidian & Silver', primary: '#22262e', accent: '#64748b', accentLight: '#94a3b8' },
      { id: 'burgundy', label: 'Burgundy & Gold', primary: '#4a192c', accent: '#b68c4c', accentLight: '#d8b477' }
    ],
    render(data, themeVars) {
      const p = data.personal || {};
      const hasPhoto = Boolean(data.photo);
      const { first, rest } = splitName(p.fullName);
      const styleAttr = themeVars
        ? `--t1-dark:${themeVars.primary}; --t1-accent:${themeVars.accent}; --t1-accent-light:${themeVars.accentLight || themeVars.accent};`
        : '';

      const skills = (data.skills || []).filter((s) => s.name && s.name.trim());
      const langs = (data.languages || []).filter((l) => l.name && l.name.trim());
      const hobbies = (data.hobbies || []).filter(Boolean);
      const exps = (data.experience || []).filter((e) => e.title || e.company);
      const edus = (data.education || []).filter((e) => e.degree || e.institution);

      const contacts = [
        p.phone && { icon: 'phone', text: p.phone },
        p.email && { icon: 'mail', text: p.email },
        p.location && { icon: 'pin', text: p.location },
        (p.linkedin || p.website) && { icon: p.linkedin ? 'linkedin' : 'globe', text: p.linkedin || p.website }
      ].filter(Boolean);

      return `
      <div class="cv-sheet tpl-1 ${hasPhoto ? 'has-photo' : 'no-photo'}" style="${styleAttr}">
        <header class="tpl-1-header">
          ${hasPhoto ? `<div class="tpl-1-photo-wrap"><img src="${data.photo}" alt="${escapeHtml(p.fullName)}" /></div>` : ''}
          <div class="tpl-1-header-info">
            <h1 class="tpl-1-name">
              <span class="tpl-1-name-first">${escapeHtml(first)}</span>
              ${rest ? ` <span class="tpl-1-name-last">${escapeHtml(rest)}</span>` : ''}
            </h1>
            ${p.jobTitle ? `<p class="tpl-1-jobtitle">${escapeHtml(p.jobTitle)}</p>` : ''}
            ${data.summary ? `<p class="tpl-1-summary">${escapeHtml(data.summary)}</p>` : ''}
          </div>
        </header>

        <div class="tpl-1-ribbon-wrap" aria-hidden="true">
          <svg viewBox="0 0 794 56" preserveAspectRatio="none">
            <path d="M0,16 L220,38 L315,52 L315,28 L195,4 Z" style="fill: var(--t1-accent, #b59254); opacity:0.85;" />
            <path d="M195,4 C340,38 560,36 794,14 L794,30 C560,54 335,52 195,28 Z" style="fill: var(--t1-accent-light, #d5b476);" />
          </svg>
        </div>

        <div class="tpl-1-body">
          <aside class="tpl-1-sidebar">
            ${
              contacts.length
                ? `<div class="tpl-1-contacts">
                    ${contacts
                      .map(
                        (c) => `
                      <div class="tpl-1-contact-item">
                        <span class="tpl-1-contact-icon">${iconSvg(c.icon, 15)}</span>
                        <span>${escapeHtml(c.text)}</span>
                      </div>`
                      )
                      .join('')}
                  </div>`
                : ''
            }
            ${
              skills.length
                ? `<div>
                    <div class="tpl-1-pill-outline">Skills</div>
                    <ul class="tpl-1-side-list">${skills.map((s) => `<li>${escapeHtml(s.name)}</li>`).join('')}</ul>
                  </div>`
                : ''
            }
            ${
              langs.length
                ? `<div>
                    <div class="tpl-1-pill-outline">Languages</div>
                    <ul class="tpl-1-side-list">${langs
                      .map((l) => `<li>${escapeHtml(l.name)}${l.levelLabel ? ` &ndash; ${escapeHtml(l.levelLabel)}` : ''}</li>`)
                      .join('')}</ul>
                  </div>`
                : ''
            }
            ${
              hobbies.length
                ? `<div>
                    <div class="tpl-1-pill-outline">Hobbies</div>
                    <ul class="tpl-1-side-list">${hobbies.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
                  </div>`
                : ''
            }
          </aside>

          <main class="tpl-1-main">
            ${
              exps.length
                ? `<section>
                    <div class="tpl-1-pill-solid">Experience</div>
                    <div class="tpl-1-exp-list">
                      ${exps
                        .map((e) => {
                          const dates = formatDateRange(e.startDate, e.endDate, e.current);
                          const meta = [e.company, e.location].filter(Boolean).join(', ');
                          const bullets = splitLines(e.description);
                          return `
                          <article>
                            <h4 class="tpl-1-exp-title">${escapeHtml(e.title || 'Position')}</h4>
                            <p class="tpl-1-exp-sub">${escapeHtml(meta)}${meta && dates ? ' | ' : ''}${escapeHtml(dates)}</p>
                            ${bullets.length ? `<ul class="tpl-1-bullets">${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
                          </article>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
            ${
              edus.length
                ? `<section>
                    <div class="tpl-1-pill-solid">Education</div>
                    <div class="tpl-1-edu-list">
                      ${edus
                        .map((ed) => {
                          const yr = ed.endYear || ed.startYear;
                          return `
                          <article>
                            <p class="tpl-1-edu-deg">${escapeHtml(ed.degree)}${yr ? ` | ${escapeHtml(yr)}` : ''}</p>
                            <p class="tpl-1-edu-inst">${escapeHtml(ed.institution)}${ed.details ? ` — ${escapeHtml(ed.details)}` : ''}</p>
                          </article>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
          </main>
        </div>

        <div class="tpl-1-footer-bar"></div>
      </div>`;
    }
  };

  /* ========================================================================
     TEMPLATE 2: Organic Wave Creative (Base Design #2)
     ======================================================================== */
  const BLOB_SVG_SIDE = `<svg viewBox="0 0 230 42" preserveAspectRatio="none"><path d="M18,12 C62,0 132,12 182,4 C216,-1 232,10 226,24 C220,38 168,42 104,38 C46,35 4,40 2,26 C0,16 8,15 18,12 Z" style="fill: var(--t2-primary);" /></svg>`;
  const BLOB_SVG_MAIN = `<svg viewBox="0 0 280 44" preserveAspectRatio="none"><path d="M22,13 C78,0 158,12 222,3 C262,-2 280,10 274,25 C268,40 202,44 126,39 C58,36 6,41 3,27 C0,17 10,16 22,13 Z" style="fill: var(--t2-navy);" /></svg>`;

  const tpl2 = {
    id: 'tpl-2',
    number: '02',
    name: 'Organic Wave Creative',
    tag: 'Warm & Artistic',
    defaultColors: { primary: '#24273e', accent: '#be7a70' },
    themes: [
      { id: 'original', label: 'Original Terracotta & Navy', primary: '#24273e', accent: '#be7a70' },
      { id: 'sage-charcoal', label: 'Sage & Slate', primary: '#1e293b', accent: '#6c9a8b' },
      { id: 'plum-coral', label: 'Plum & Coral', primary: '#352242', accent: '#d97b66' },
      { id: 'ocean-sky', label: 'Deep Ocean & Sky', primary: '#0f2b46', accent: '#5390b8' },
      { id: 'olive-rust', label: 'Olive & Rust', primary: '#2c362a', accent: '#b86c4b' }
    ],
    render(data, themeVars) {
      const p = data.personal || {};
      const hasPhoto = Boolean(data.photo);
      const styleAttr = themeVars ? `--t2-primary:${themeVars.accent}; --t2-navy:${themeVars.primary};` : '';

      const skills = (data.skills || []).filter((s) => s.name && s.name.trim());
      const langs = (data.languages || []).filter((l) => l.name && l.name.trim());
      const hobbies = (data.hobbies || []).filter(Boolean);
      const exps = (data.experience || []).filter((e) => e.title || e.company);
      const edus = (data.education || []).filter((e) => e.degree || e.institution);

      const contacts = [
        p.phone && { icon: 'phone', text: p.phone },
        p.email && { icon: 'mail', text: p.email },
        p.location && { icon: 'pin', text: p.location },
        (p.linkedin || p.website) && { icon: p.linkedin ? 'linkedin' : 'globe', text: p.linkedin || p.website }
      ].filter(Boolean);

      return `
      <div class="cv-sheet tpl-2 ${hasPhoto ? 'has-photo' : 'no-photo'}" style="${styleAttr}">
        <header class="tpl-2-top-wave">
          <svg class="tpl-2-wave-svg" viewBox="0 0 794 225" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0,0 L794,0 L794,162 C645,105 510,108 360,152 C215,195 100,208 0,175 Z" style="fill: var(--t2-primary);" />
          </svg>
          ${hasPhoto ? `<div class="tpl-2-photo-wrap"><img src="${data.photo}" alt="${escapeHtml(p.fullName)}" /></div>` : ''}
          <div class="tpl-2-header-text">
            <h1 class="tpl-2-name">${escapeHtml(p.fullName || 'Your Name')}</h1>
            ${p.jobTitle ? `<p class="tpl-2-jobtitle">${escapeHtml(p.jobTitle)}</p>` : ''}
          </div>
        </header>

        <div class="tpl-2-body">
          <aside class="tpl-2-sidebar">
            ${
              contacts.length
                ? `<div class="tpl-2-contacts">
                    ${contacts
                      .map(
                        (c) => `
                      <div class="tpl-2-contact-item">
                        <span class="tpl-2-contact-badge">${iconSvg(c.icon, 14)}</span>
                        <span>${escapeHtml(c.text)}</span>
                      </div>`
                      )
                      .join('')}
                  </div>`
                : ''
            }
            ${
              skills.length
                ? `<div>
                    <div class="tpl-2-blob-title">${BLOB_SVG_SIDE}<span>Skills</span></div>
                    <ul class="tpl-2-list">${skills.map((s) => `<li>${escapeHtml(s.name)}</li>`).join('')}</ul>
                  </div>`
                : ''
            }
            ${
              langs.length
                ? `<div>
                    <div class="tpl-2-blob-title">${BLOB_SVG_SIDE}<span>Languages</span></div>
                    <ul class="tpl-2-list">${langs
                      .map((l) => `<li>${escapeHtml(l.name)}${l.levelLabel ? ` &ndash; ${escapeHtml(l.levelLabel)}` : ''}</li>`)
                      .join('')}</ul>
                  </div>`
                : ''
            }
            ${
              hobbies.length
                ? `<div>
                    <div class="tpl-2-blob-title">${BLOB_SVG_SIDE}<span>Hobbies</span></div>
                    <ul class="tpl-2-list">${hobbies.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
                  </div>`
                : ''
            }
          </aside>

          <main class="tpl-2-main">
            ${
              data.summary
                ? `<section>
                    <div class="tpl-2-blob-title">${BLOB_SVG_MAIN}<span>Objective</span></div>
                    <p class="tpl-2-summary">${escapeHtml(data.summary)}</p>
                  </section>`
                : ''
            }
            ${
              exps.length
                ? `<section>
                    <div class="tpl-2-blob-title">${BLOB_SVG_MAIN}<span>Experience</span></div>
                    <div class="tpl-2-exp-list">
                      ${exps
                        .map((e) => {
                          const dates = formatDateRange(e.startDate, e.endDate, e.current);
                          const meta = [e.company, e.location].filter(Boolean).join(', ');
                          const bullets = splitLines(e.description);
                          return `
                          <article>
                            <h4 class="tpl-2-exp-title">${escapeHtml(e.title || 'Position')}</h4>
                            <p class="tpl-2-exp-sub">${escapeHtml(meta)}${meta && dates ? ' | ' : ''}${escapeHtml(dates)}</p>
                            ${bullets.length ? `<ul class="tpl-2-list">${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
                          </article>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
            ${
              edus.length
                ? `<section>
                    <div class="tpl-2-blob-title">${BLOB_SVG_MAIN}<span>Education</span></div>
                    <div class="tpl-2-edu-list">
                      ${edus
                        .map((ed) => {
                          const yr = ed.endYear || ed.startYear;
                          return `
                          <article>
                            <p class="tpl-2-edu-deg">${escapeHtml(ed.degree)}${yr ? ` | ${escapeHtml(yr)}` : ''}</p>
                            <p class="tpl-2-edu-inst">${escapeHtml(ed.institution)}${ed.details ? ` — ${escapeHtml(ed.details)}` : ''}</p>
                          </article>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
          </main>
        </div>

        <div class="tpl-2-bottom-wave" aria-hidden="true">
          <svg viewBox="0 0 794 90" preserveAspectRatio="none">
            <path d="M0,45 C140,95 280,90 420,42 C565,-8 690,0 794,28 L794,90 L0,90 Z" style="fill: var(--t2-navy);" />
          </svg>
        </div>
      </div>`;
    }
  };

  /* ========================================================================
     TEMPLATE 3: Tech Geometric Rings (Base Design #3)
     ======================================================================== */
  const tpl3 = {
    id: 'tpl-3',
    number: '03',
    name: 'Tech Geometric Rings',
    tag: 'Modern & Developer',
    defaultColors: { primary: '#0b2c43', accentLight: '#edf6fc' },
    themes: [
      { id: 'original', label: 'Original Navy & Ice', primary: '#0b2c43', accentLight: '#edf6fc' },
      { id: 'indigo-mist', label: 'Deep Indigo & Mist', primary: '#1e1b4b', accentLight: '#eef2ff' },
      { id: 'teal-mint', label: 'Teal & Mint Ice', primary: '#0f3d3e', accentLight: '#ecf7f6' },
      { id: 'slate-silver', label: 'Slate & Cloud', primary: '#1e293b', accentLight: '#f1f5f9' },
      { id: 'plum-blush', label: 'Royal Plum & Lilac', primary: '#3b1c4a', accentLight: '#f7f0fa' }
    ],
    render(data, themeVars) {
      const p = data.personal || {};
      const hasPhoto = Boolean(data.photo);
      const styleAttr = themeVars ? `--t3-navy:${themeVars.primary}; --t3-ice:${themeVars.accentLight || '#edf6fc'};` : '';

      const skills = (data.skills || []).filter((s) => s.name && s.name.trim()).slice(0, 6);
      const langs = (data.languages || []).filter((l) => l.name && l.name.trim());
      const exps = (data.experience || []).filter((e) => e.title || e.company);
      const edus = (data.education || []).filter((e) => e.degree || e.institution);

      const handles = [p.linkedin, p.website, p.location].filter(Boolean).slice(0, 3);
      const contacts = [
        p.email && { icon: 'mail', text: p.email },
        p.location && { icon: 'pin', text: p.location },
        p.phone && { icon: 'phone', text: p.phone },
        (p.website || p.linkedin) && { icon: 'globe', text: p.website || p.linkedin }
      ].filter(Boolean);

      const R = 32;
      const CIRC = 2 * Math.PI * R;

      return `
      <div class="cv-sheet tpl-3 ${hasPhoto ? 'has-photo' : 'no-photo'}" style="${styleAttr}">
        <svg class="tpl-3-top-bg-svg" viewBox="0 0 794 310" preserveAspectRatio="none" aria-hidden="true">
          <path d="M620,0 L794,0 L794,310 L395,310 C430,220 510,145 620,0 Z" style="fill: var(--t3-ice);" />
          <path d="M0,185 L285,185 C385,185 460,120 545,0 L562,0 C475,130 398,198 285,198 L0,198 Z" fill="#ffffff" />
        </svg>

        <header class="tpl-3-header">
          <div class="tpl-3-head-left">
            <h1 class="tpl-3-name">${escapeHtml(p.fullName || 'Your Name')}</h1>
            ${p.jobTitle ? `<p class="tpl-3-jobtitle">${escapeHtml(p.jobTitle)}</p>` : ''}
            <span class="tpl-3-code-mark">&lt; &gt;</span>
          </div>
          ${hasPhoto ? `<div class="tpl-3-diamond-photo"><img src="${data.photo}" alt="${escapeHtml(p.fullName)}" /></div>` : ''}
        </header>

        ${
          handles.length
            ? `<div class="tpl-3-handles-bar">
                ${handles
                  .map(
                    (h, i) => `
                  <span class="tpl-3-handle-item">
                    <span class="tpl-3-handle-dot">${i === 0 ? 'in' : i === 1 ? 'W' : '@'}</span>
                    <span>${escapeHtml(h)}</span>
                  </span>`
                  )
                  .join('')}
              </div>`
            : ''
        }

        <div class="tpl-3-body">
          <div class="tpl-3-left">
            ${
              data.summary
                ? `<section>
                    <div class="tpl-3-tab-head">About Me</div>
                    <div class="tpl-3-left-content"><p>${escapeHtml(data.summary)}</p></div>
                  </section>`
                : ''
            }
            ${
              edus.length
                ? `<section>
                    <div class="tpl-3-tab-head">Education</div>
                    <div class="tpl-3-left-content">
                      ${edus
                        .map((ed) => {
                          const yr = ed.endYear || ed.startYear;
                          return `
                          <div class="tpl-3-left-entry">
                            <h4>${escapeHtml(ed.institution)}${ed.degree ? ` - ${escapeHtml(ed.degree)}` : ''}</h4>
                            ${ed.details ? `<p>${escapeHtml(ed.details)}</p>` : ''}
                            ${yr ? `<div class="tpl-3-year-bold">${escapeHtml(yr)}</div>` : ''}
                          </div>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
            ${
              exps.length
                ? `<section>
                    <div class="tpl-3-tab-head">Experience</div>
                    <div class="tpl-3-left-content">
                      ${exps
                        .map((e) => {
                          const yr = formatDateRange(e.startDate, e.endDate, e.current);
                          return `
                          <div class="tpl-3-left-entry">
                            <h4>${escapeHtml(e.company)}${e.title ? ` - ${escapeHtml(e.title)}` : ''}</h4>
                            ${e.description ? `<p>${escapeHtml(e.description.replace(/\n/g, ' '))}</p>` : ''}
                            ${yr ? `<div class="tpl-3-year-bold">${escapeHtml(yr)}</div>` : ''}
                          </div>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
          </div>

          <aside class="tpl-3-right-card">
            ${
              contacts.length
                ? `<section>
                    <h3 class="tpl-3-right-title">Contact</h3>
                    <div class="tpl-3-contacts">
                      ${contacts
                        .map(
                          (c) => `
                        <div class="tpl-3-contact-item">
                          <span class="tpl-3-contact-ico">${iconSvg(c.icon, 13)}</span>
                          <span>${escapeHtml(c.text)}</span>
                        </div>`
                        )
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
            ${
              skills.length
                ? `<section>
                    <h3 class="tpl-3-right-title">Skills</h3>
                    <div class="tpl-3-rings-grid">
                      ${skills
                        .map((s) => {
                          const pct = Math.max(10, Math.min(100, Number(s.level) || 80));
                          const offset = CIRC - (pct / 100) * CIRC;
                          return `
                          <div class="tpl-3-ring-item">
                            <svg viewBox="0 0 78 78">
                              <circle cx="39" cy="39" r="${R}" fill="none" stroke="#c8dbe9" stroke-width="7"></circle>
                              <circle cx="39" cy="39" r="${R}" fill="none" style="stroke: var(--t3-navy);" stroke-width="7" stroke-dasharray="${CIRC.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" stroke-linecap="round"></circle>
                            </svg>
                            <span class="tpl-3-ring-label">${escapeHtml(s.name)}</span>
                          </div>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
            ${
              langs.length
                ? `<section>
                    <h3 class="tpl-3-right-title">Language</h3>
                    <div class="tpl-3-lang-list">
                      ${langs
                        .map((l) => {
                          const pct = Math.max(15, Math.min(100, Number(l.percent) || 80));
                          return `
                          <div class="tpl-3-lang-item">
                            <span>${escapeHtml(l.name)}</span>
                            <div class="tpl-3-lang-track"><div class="tpl-3-lang-fill" style="width:${pct}%"></div></div>
                          </div>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
          </aside>
        </div>
      </div>`;
    }
  };

  /* ========================================================================
     TEMPLATE 4: Corporate Timeline (Base Design #4)
     ======================================================================== */
  const tpl4 = {
    id: 'tpl-4',
    number: '04',
    name: 'Corporate Timeline',
    tag: 'Structured & Clean',
    defaultColors: { primary: '#0b3354', accent: '#5ba4e6' },
    themes: [
      { id: 'original', label: 'Original Navy & Cyan', primary: '#0b3354', accent: '#5ba4e6' },
      { id: 'slate-emerald', label: 'Slate & Emerald', primary: '#1e293b', accent: '#34d399' },
      { id: 'indigo-sky', label: 'Indigo & Sky', primary: '#1e1b4b', accent: '#818cf8' },
      { id: 'forest-lime', label: 'Forest & Mint', primary: '#133a2c', accent: '#6ee7b7' },
      { id: 'charcoal-gold', label: 'Charcoal & Gold', primary: '#262626', accent: '#fbbf24' }
    ],
    render(data, themeVars) {
      const p = data.personal || {};
      const hasPhoto = Boolean(data.photo);
      const styleAttr = themeVars ? `--t4-navy:${themeVars.primary}; --t4-accent:${themeVars.accent};` : '';

      const skills = (data.skills || []).filter((s) => s.name && s.name.trim());
      const langs = (data.languages || []).filter((l) => l.name && l.name.trim());
      const hobbies = (data.hobbies || []).filter(Boolean);
      const exps = (data.experience || []).filter((e) => e.title || e.company);
      const edus = (data.education || []).filter((e) => e.degree || e.institution);

      const contacts = [
        p.website && { icon: 'globe', text: p.website },
        p.location && { icon: 'pin', text: p.location },
        p.phone && { icon: 'phone', text: p.phone },
        p.email && { icon: 'mail', text: p.email }
      ].filter(Boolean);

      return `
      <div class="cv-sheet tpl-4 ${hasPhoto ? 'has-photo' : 'no-photo'}" style="${styleAttr}">
        <aside class="tpl-4-sidebar">
          ${hasPhoto ? `<div class="tpl-4-avatar"><img src="${data.photo}" alt="${escapeHtml(p.fullName)}" /></div>` : ''}
          <div class="tpl-4-identity">
            <h1 class="tpl-4-name">${escapeHtml(p.fullName || 'Your Name')}</h1>
            ${p.jobTitle ? `<p class="tpl-4-jobtitle">${escapeHtml(p.jobTitle)}</p>` : ''}
          </div>
          ${
            data.summary
              ? `<section><h3 class="tpl-4-side-head">About Me</h3><p class="tpl-4-about-txt">${escapeHtml(data.summary)}</p></section>`
              : ''
          }
          ${
            contacts.length
              ? `<section>
                  <h3 class="tpl-4-side-head">Contact</h3>
                  <div class="tpl-4-contacts">
                    ${contacts
                      .map(
                        (c) => `
                      <div class="tpl-4-contact-row">
                        <span class="tpl-4-contact-ico">${iconSvg(c.icon, 12)}</span>
                        <span>${escapeHtml(c.text)}</span>
                      </div>`
                      )
                      .join('')}
                  </div>
                </section>`
              : ''
          }
          ${
            skills.length
              ? `<section>
                  <h3 class="tpl-4-side-head">Professional Skills</h3>
                  <div class="tpl-4-meter-list">
                    ${skills
                      .map((s) => {
                        const pct = Math.max(15, Math.min(100, Number(s.level) || 80));
                        return `
                        <div class="tpl-4-meter-row">
                          <span class="tpl-4-meter-name">${escapeHtml(s.name)}</span>
                          <div class="tpl-4-meter-track"><div class="tpl-4-meter-fill" style="width:${pct}%"></div></div>
                        </div>`;
                      })
                      .join('')}
                  </div>
                </section>`
              : ''
          }
          ${
            langs.length
              ? `<section>
                  <h3 class="tpl-4-side-head">Language</h3>
                  <div class="tpl-4-meter-list">
                    ${langs
                      .map((l) => {
                        const pct = Math.max(15, Math.min(100, Number(l.percent) || 80));
                        return `
                        <div class="tpl-4-meter-row">
                          <span class="tpl-4-meter-name">${escapeHtml(l.name)}</span>
                          <div class="tpl-4-meter-track"><div class="tpl-4-meter-fill" style="width:${pct}%"></div></div>
                        </div>`;
                      })
                      .join('')}
                  </div>
                </section>`
              : ''
          }
        </aside>

        <main class="tpl-4-main">
          <div class="tpl-4-timeline">
            ${
              edus.length
                ? `<section>
                    <div class="tpl-4-sec-head"><span class="tpl-4-sec-badge">${iconSvg('edu', 16)}</span><h3>Formal Education</h3></div>
                    <div class="tpl-4-entries">
                      ${edus
                        .map((ed) => {
                          const dates = formatDateRange(ed.startYear, ed.endYear, false);
                          return `
                          <article class="tpl-4-entry">
                            <div class="tpl-4-entry-date">${escapeHtml(dates)}</div>
                            <div>
                              <h4 class="tpl-4-entry-title">${escapeHtml(ed.degree)}</h4>
                              <p class="tpl-4-entry-sub">${escapeHtml(ed.institution)}</p>
                              ${ed.details ? `<p class="tpl-4-entry-desc">${escapeHtml(ed.details)}</p>` : ''}
                            </div>
                          </article>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
            ${
              exps.length
                ? `<section>
                    <div class="tpl-4-sec-head"><span class="tpl-4-sec-badge">${iconSvg('work', 16)}</span><h3>Professional Experience</h3></div>
                    <div class="tpl-4-entries">
                      ${exps
                        .map((e) => {
                          const dates = formatDateRange(e.startDate, e.endDate, e.current);
                          return `
                          <article class="tpl-4-entry">
                            <div class="tpl-4-entry-date">${escapeHtml(dates)}</div>
                            <div>
                              <h4 class="tpl-4-entry-title">${escapeHtml(e.title)}</h4>
                              <p class="tpl-4-entry-sub">${escapeHtml(e.company)}${e.location ? ` &bull; ${escapeHtml(e.location)}` : ''}</p>
                              ${e.description ? `<p class="tpl-4-entry-desc">${escapeHtml(e.description.replace(/\n/g, ' '))}</p>` : ''}
                            </div>
                          </article>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
            ${
              hobbies.length
                ? `<section>
                    <div class="tpl-4-sec-head"><span class="tpl-4-sec-badge">${iconSvg('star', 16)}</span><h3>Hobbies</h3></div>
                    <div class="tpl-4-hobbies-row">
                      ${hobbies.map((h) => `<div class="tpl-4-hobby-item">${hobbyIcon(h, 22)}<span>${escapeHtml(h)}</span></div>`).join('')}
                    </div>
                  </section>`
                : ''
            }
          </div>
        </main>
      </div>`;
    }
  };

  /* ========================================================================
     TEMPLATE 5: Executive Copper Cards (Base Design #5)
     ======================================================================== */
  const tpl5 = {
    id: 'tpl-5',
    number: '05',
    name: 'Executive Copper Cards',
    tag: 'Bold & Dynamic',
    defaultColors: { primary: '#0b3158', accent: '#b0784e' },
    themes: [
      { id: 'original', label: 'Original Navy & Copper', primary: '#0b3158', accent: '#b0784e' },
      { id: 'forest-bronze', label: 'Forest & Bronze', primary: '#13382c', accent: '#c08552' },
      { id: 'charcoal-coral', label: 'Charcoal & Terracotta', primary: '#1f242d', accent: '#c76d53' },
      { id: 'royal-gold', label: 'Midnight & Gold', primary: '#1b1d3c', accent: '#c59b43' },
      { id: 'ocean-teal', label: 'Deep Blue & Teal', primary: '#0f2d4a', accent: '#2b8a88' }
    ],
    render(data, themeVars) {
      const p = data.personal || {};
      const hasPhoto = Boolean(data.photo);
      const { first, rest } = splitName(p.fullName);
      const styleAttr = themeVars ? `--t5-navy:${themeVars.primary}; --t5-copper:${themeVars.accent};` : '';

      const skills = (data.skills || []).filter((s) => s.name && s.name.trim()).slice(0, 6);
      const langs = (data.languages || []).filter((l) => l.name && l.name.trim()).slice(0, 3);
      const hobbies = (data.hobbies || []).filter(Boolean).slice(0, 5);
      const exps = (data.experience || []).filter((e) => e.title || e.company);
      const edus = (data.education || []).filter((e) => e.degree || e.institution);
      const ref = data.reference || {};
      const hasRef = Boolean(ref.name || ref.email || ref.phone);

      const contacts = [
        p.phone && { icon: 'phone', text: p.phone },
        (p.website || p.email) && { icon: p.website ? 'globe' : 'mail', text: p.website || p.email },
        p.location && { icon: 'pin', text: p.location }
      ].filter(Boolean);

      const R = 24;
      const CIRC = 2 * Math.PI * R;

      return `
      <div class="cv-sheet tpl-5 ${hasPhoto ? 'has-photo' : 'no-photo'}" style="${styleAttr}">
        <div class="tpl-5-top">
          <div class="tpl-5-top-left">
            <div class="tpl-5-name-block">
              <h1 class="tpl-5-name">
                <span class="tpl-5-name-first">${escapeHtml(first)}</span>
                ${rest ? ` <span class="tpl-5-name-rest">${escapeHtml(rest)}</span>` : ''}
              </h1>
              ${p.jobTitle ? `<span class="tpl-5-role-pill">${escapeHtml(p.jobTitle)}</span>` : ''}
            </div>
            ${data.summary ? `<div class="tpl-5-bio-capsule">${escapeHtml(data.summary)}</div>` : ''}
          </div>
          ${hasPhoto ? `<div class="tpl-5-photo-card"><img src="${data.photo}" alt="${escapeHtml(p.fullName)}" /></div>` : ''}
        </div>

        <div class="tpl-5-mid">
          <div class="tpl-5-contact-pills">
            ${contacts
              .map(
                (c) => `
              <div class="tpl-5-contact-pill">
                <span class="tpl-5-contact-ico">${iconSvg(c.icon, 12)}</span>
                <span>${escapeHtml(c.text)}</span>
              </div>`
              )
              .join('')}
          </div>

          ${
            skills.length
              ? `<div class="tpl-5-skills-card">
                  <h3>Skills</h3>
                  <div class="tpl-5-skills-grid">
                    ${skills
                      .map((s) => {
                        const pct = Math.max(15, Math.min(100, Number(s.level) || 80));
                        return `
                        <div class="tpl-5-skill-item">
                          <label>${escapeHtml(s.name)}</label>
                          <div class="tpl-5-skill-track"><div class="tpl-5-skill-fill" style="width:${pct}%"></div></div>
                        </div>`;
                      })
                      .join('')}
                  </div>
                </div>`
              : '<div></div>'
          }
        </div>

        <div class="tpl-5-bottom">
          <aside class="tpl-5-bot-left">
            ${
              edus.length
                ? `<section>
                    <h3 class="tpl-5-left-sec-head">Education</h3>
                    <div class="tpl-5-pill-entries">
                      ${edus
                        .map((ed) => {
                          const yr = formatDateRange(ed.startYear, ed.endYear, false) || 'Grad';
                          return `
                          <div class="tpl-5-pill-row">
                            <span class="tpl-5-date-pill">${escapeHtml(yr)}</span>
                            <div class="tpl-5-row-body">
                              <h4>${escapeHtml(ed.degree)}</h4>
                              <p class="tpl-5-row-sub">${escapeHtml(ed.institution)}</p>
                              ${ed.details ? `<p class="tpl-5-row-desc">${escapeHtml(ed.details)}</p>` : ''}
                            </div>
                          </div>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
            ${
              hasRef
                ? `<section>
                    <h3 class="tpl-5-left-sec-head">References</h3>
                    <div class="tpl-5-ref-box">
                      ${ref.name ? `<strong>${escapeHtml(ref.name)}</strong>` : ''}
                      ${ref.role ? `<div>${escapeHtml(ref.role)}</div>` : ''}
                      ${ref.phone ? `<div>Tel: ${escapeHtml(ref.phone)}</div>` : ''}
                      ${ref.email ? `<div>Email: ${escapeHtml(ref.email)}</div>` : ''}
                    </div>
                  </section>`
                : ''
            }
            ${
              langs.length
                ? `<section>
                    <h3 class="tpl-5-left-sec-head">Languages</h3>
                    <div class="tpl-5-lang-rings">
                      ${langs
                        .map((l) => {
                          const pct = Math.max(15, Math.min(100, Number(l.percent) || 80));
                          const offset = CIRC - (pct / 100) * CIRC;
                          return `
                          <div class="tpl-5-lang-ring">
                            <div class="tpl-5-lang-circle">
                              <svg viewBox="0 0 58 58">
                                <circle cx="29" cy="29" r="${R}" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="5"></circle>
                                <circle cx="29" cy="29" r="${R}" fill="none" style="stroke: var(--t5-copper);" stroke-width="5" stroke-dasharray="${CIRC.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" stroke-linecap="round"></circle>
                              </svg>
                              <span class="tpl-5-lang-pct">${pct}%</span>
                            </div>
                            <span class="tpl-5-lang-name">${escapeHtml(l.name)}</span>
                          </div>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
          </aside>

          <main class="tpl-5-bot-right">
            ${
              exps.length
                ? `<section>
                    <h3 class="tpl-5-right-sec-head">Job Experience</h3>
                    <div class="tpl-5-pill-entries">
                      ${exps
                        .map((e) => {
                          const yr = formatDateRange(e.startDate, e.endDate, e.current) || 'Exp';
                          return `
                          <div class="tpl-5-pill-row">
                            <span class="tpl-5-date-pill">${escapeHtml(yr)}</span>
                            <div class="tpl-5-row-body" style="flex:1">
                              <div class="tpl-5-exp-top">
                                <h4>${escapeHtml(e.title)}</h4>
                                ${e.location ? `<span class="tpl-5-exp-loc">${escapeHtml(e.location)}</span>` : ''}
                              </div>
                              <p class="tpl-5-row-sub">${escapeHtml(e.company)}</p>
                              ${e.description ? `<p class="tpl-5-row-desc">${escapeHtml(e.description.replace(/\n/g, ' '))}</p>` : ''}
                            </div>
                          </div>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
            ${
              hobbies.length
                ? `<section>
                    <h3 class="tpl-5-right-sec-head">Hobbies</h3>
                    <div class="tpl-5-hobbies-grid">
                      ${hobbies
                        .map(
                          (h) => `
                        <div class="tpl-5-hobby-badge">
                          <div class="tpl-5-hobby-circle">${hobbyIcon(h, 19)}</div>
                          <span>${escapeHtml(h)}</span>
                        </div>`
                        )
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
          </main>
        </div>
      </div>`;
    }
  };

  /* ========================================================================
     TEMPLATE 6: Editorial Highlight (Base Design #6)
     ======================================================================== */
  const tpl6 = {
    id: 'tpl-6',
    number: '06',
    name: 'Editorial Highlight',
    tag: 'Minimalist Swiss',
    defaultColors: { primary: '#262626', accent: '#f7e818' },
    themes: [
      { id: 'original', label: 'Original Charcoal & Yellow', primary: '#262626', accent: '#f7e818' },
      { id: 'black-mint', label: 'Ink & Mint Highlight', primary: '#171717', accent: '#6ee7b7' },
      { id: 'navy-sky', label: 'Slate & Ice Cyan', primary: '#1e293b', accent: '#7dd3fc' },
      { id: 'plum-peach', label: 'Charcoal & Peach', primary: '#2b252c', accent: '#fdba74' },
      { id: 'olive-lime', label: 'Deep Olive & Lime', primary: '#252d24', accent: '#bef264' }
    ],
    render(data, themeVars) {
      const p = data.personal || {};
      const hasPhoto = Boolean(data.photo);
      const styleAttr = themeVars ? `--t6-dark:${themeVars.primary}; --t6-highlight:${themeVars.accent};` : '';

      const skills = (data.skills || []).filter((s) => s.name && s.name.trim());
      const exps = (data.experience || []).filter((e) => e.title || e.company);
      const edus = (data.education || []).filter((e) => e.degree || e.institution);

      return `
      <div class="cv-sheet tpl-6 ${hasPhoto ? 'has-photo' : 'no-photo'}" style="${styleAttr}">
        <aside class="tpl-6-sidebar">
          ${hasPhoto ? `<div class="tpl-6-photo"><img src="${data.photo}" alt="${escapeHtml(p.fullName)}" /></div>` : ''}
          <div class="tpl-6-side-inner">
            ${
              data.summary
                ? `<section><h3 class="tpl-6-side-head">About Me</h3><p class="tpl-6-about">${escapeHtml(data.summary)}</p></section>`
                : ''
            }
            ${
              skills.length
                ? `<section>
                    <h3 class="tpl-6-side-head">Skills</h3>
                    <div class="tpl-6-skills">
                      ${skills
                        .map((s) => {
                          const pct = Math.max(15, Math.min(100, Number(s.level) || 80));
                          return `
                          <div class="tpl-6-skill-row">
                            <span>${escapeHtml(s.name)}:</span>
                            <div class="tpl-6-skill-bar"><div class="tpl-6-skill-fill" style="width:${pct}%"></div></div>
                          </div>`;
                        })
                        .join('')}
                    </div>
                  </section>`
                : ''
            }
          </div>
        </aside>

        <main class="tpl-6-main">
          <header class="tpl-6-header">
            <div class="tpl-6-name-wrap">
              <span class="tpl-6-highlight-bar" aria-hidden="true"></span>
              <h1 class="tpl-6-name">${escapeHtml(p.fullName || 'Your Name')}</h1>
            </div>
            ${p.jobTitle ? `<p class="tpl-6-subrole">${escapeHtml(p.jobTitle)}</p>` : ''}
            <div class="tpl-6-contact-lines">
              ${p.location ? `<div>${escapeHtml(p.location)}</div>` : ''}
              ${p.phone ? `<div>phone: ${escapeHtml(p.phone)}</div>` : ''}
              ${p.email ? `<div>email: ${escapeHtml(p.email)}</div>` : ''}
              ${p.website ? `<div>web: ${escapeHtml(p.website)}</div>` : ''}
            </div>
          </header>

          ${
            exps.length
              ? `<section>
                  <h2 class="tpl-6-main-head">Experience</h2>
                  <div class="tpl-6-entries">
                    ${exps
                      .map((e) => {
                        const dates = formatDateRange(e.startDate, e.endDate, e.current);
                        const head = [e.title || e.company, dates ? `(${dates})` : ''].filter(Boolean).join(' ');
                        return `
                        <article>
                          <h3 class="tpl-6-entry-title">${escapeHtml(head)}</h3>
                          ${
                            e.company && e.title
                              ? `<p class="tpl-6-entry-desc" style="font-weight:600;color:#404040;margin-bottom:3px;">${escapeHtml(e.company)}${e.location ? ` — ${escapeHtml(e.location)}` : ''}</p>`
                              : ''
                          }
                          ${e.description ? `<p class="tpl-6-entry-desc">${escapeHtml(e.description.replace(/\n/g, ' '))}</p>` : ''}
                        </article>`;
                      })
                      .join('')}
                  </div>
                </section>`
              : ''
          }
          ${
            edus.length
              ? `<section>
                  <h2 class="tpl-6-main-head">Education</h2>
                  <div class="tpl-6-entries">
                    ${edus
                      .map((ed) => {
                        const dates = formatDateRange(ed.startYear, ed.endYear, false);
                        const title = [ed.institution || ed.degree, dates ? `(${dates})` : ''].filter(Boolean).join(' ');
                        return `
                        <article>
                          <h3 class="tpl-6-entry-title">${escapeHtml(title)}</h3>
                          ${ed.degree && ed.institution ? `<p class="tpl-6-entry-desc" style="font-weight:600;color:#404040;margin-bottom:2px;">${escapeHtml(ed.degree)}</p>` : ''}
                          ${ed.details ? `<p class="tpl-6-entry-desc">${escapeHtml(ed.details)}</p>` : ''}
                        </article>`;
                      })
                      .join('')}
                  </div>
                </section>`
              : ''
          }
        </main>
      </div>`;
    }
  };

  /* ========================================================================
     TEMPLATE REGISTRY (Add Template 7+ here to expand anytime)
     ======================================================================== */
  const REGISTRY = [tpl1, tpl2, tpl3, tpl4, tpl5, tpl6];

  CVApp.registry = {
    getAll: () => REGISTRY,
    getById: (id) => REGISTRY.find((t) => t.id === id) || null
  };
})(window);