(function (global) {
  'use strict';

  const CVApp = (global.CVApp = global.CVApp || {});

  /* ========================================================================
     1. UTILITIES
     ======================================================================== */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeId(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function splitLines(text) {
    if (!text) return [];
    return String(text)
      .split(/\r?\n/)
      .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
      .filter(Boolean);
  }

  function splitName(fullName) {
    const clean = (fullName || 'Your Name').trim();
    const parts = clean.split(/\s+/);
    if (parts.length === 1) return { first: parts[0], rest: '' };
    const last = parts.pop();
    return { first: parts.join(' '), rest: last };
  }

  function formatDateRange(start, end, isCurrent) {
    const s = (start || '').trim();
    const e = isCurrent ? 'Current' : (end || '').trim();
    if (s && e) return `${s} - ${e}`;
    return s || e || '';
  }

  function compressImageFile(file, maxSize = 480, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          let { width, height } = img;
          if (width > height && width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function iconSvg(name, size = 14) {
    const icons = {
      phone: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
      mail: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
      pin: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
      globe: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
      linkedin: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.21 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z"/></svg>`,
      edu: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
      work: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
      star: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
      music: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
      book: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
      pen: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
      plane: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`,
      camera: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
      gamepad: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="15" x2="15.01" y1="13" y2="13"/><line x1="18" x2="18.01" y1="11" y2="11"/><rect width="20" height="12" x="2" y="6" rx="2"/></svg>`,
      palette: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
      code: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`
    };
    return icons[name] || icons.star;
  }

  function hobbyIcon(hobbyLabel, size = 18) {
    const low = (hobbyLabel || '').toLowerCase();
    if (low.includes('music') || low.includes('sing')) return iconSvg('music', size);
    if (low.includes('read') || low.includes('book')) return iconSvg('book', size);
    if (low.includes('writ') || low.includes('blog') || low.includes('sketch')) return iconSvg('pen', size);
    if (low.includes('travel') || low.includes('trip')) return iconSvg('plane', size);
    if (low.includes('photo') || low.includes('camera')) return iconSvg('camera', size);
    if (low.includes('gam')) return iconSvg('gamepad', size);
    if (low.includes('paint') || low.includes('art') || low.includes('design')) return iconSvg('palette', size);
    if (low.includes('cod') || low.includes('tech')) return iconSvg('code', size);
    return iconSvg('star', size);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  CVApp.utils = {
    escapeHtml,
    makeId,
    splitLines,
    splitName,
    formatDateRange,
    compressImageFile,
    iconSvg,
    hobbyIcon,
    showToast
  };

  /* ========================================================================
     2. STATE & LOCALSTORAGE PERSISTENCE
     ======================================================================== */
  const STORAGE_KEY = 'tayyabinfo_cv_maker_v1';

  function createEmptyState() {
    return {
      photo: '',
      personal: {
        fullName: '',
        jobTitle: '',
        email: '',
        phone: '',
        location: '',
        website: '',
        linkedin: ''
      },
      summary: '',
      experience: [
        {
          id: makeId('exp'),
          title: '',
          company: '',
          location: '',
          startDate: '',
          endDate: '',
          current: false,
          description: ''
        }
      ],
      education: [
        {
          id: makeId('edu'),
          degree: '',
          institution: '',
          location: '',
          startYear: '',
          endYear: '',
          details: ''
        }
      ],
      skills: [
        { id: makeId('sk'), name: 'Project Management', level: 90 },
        { id: makeId('sk'), name: 'UI / Web Design', level: 85 },
        { id: makeId('sk'), name: 'Problem Solving', level: 88 },
        { id: makeId('sk'), name: 'Communication', level: 82 }
      ],
      languages: [
        { id: makeId('lg'), name: 'English', levelLabel: 'Fluent', percent: 95 },
        { id: makeId('lg'), name: 'Urdu', levelLabel: 'Native', percent: 100 }
      ],
      hobbies: ['Writing', 'Photography', 'Traveling'],
      reference: {
        name: '',
        role: '',
        phone: '',
        email: ''
      },
      templateThemes: {}
    };
  }

  function createSampleState() {
    return {
      photo: '',
      personal: {
        fullName: 'Alex Morgan',
        jobTitle: 'Senior Product & Web Designer',
        email: 'alex.morgan@tayyabinfo.com',
        phone: '+92 300 456 7890',
        location: 'Lahore, Pakistan',
        website: 'tayyabinfo.com',
        linkedin: '/in/alexmorgan'
      },
      summary:
        'Creative and results-driven digital specialist with 6+ years of experience crafting high-converting websites, intuitive interfaces, and scalable brand experiences for international clients.',
      experience: [
        {
          id: makeId('exp'),
          title: 'Lead Web Designer',
          company: 'Digital Craft Studio',
          location: 'Remote',
          startDate: 'Jan 2022',
          endDate: '',
          current: true,
          description:
            'Led responsive UI/UX architecture across 35+ client web applications.\nImproved mobile conversion rate by 38% through mobile-first redesigns.\nCollaborated closely with engineering teams to maintain design systems.'
        },
        {
          id: makeId('exp'),
          title: 'Front-End Developer',
          company: 'PixelWave Solutions',
          location: 'Lahore',
          startDate: 'Mar 2019',
          endDate: 'Dec 2021',
          current: false,
          description:
            'Built fast static and dynamic business websites with clean semantic HTML/CSS.\nOptimized page speed scores above 95/100 across desktop and mobile.'
        }
      ],
      education: [
        {
          id: makeId('edu'),
          degree: 'BS Computer Science',
          institution: 'University of Central Punjab',
          location: 'Lahore',
          startYear: '2015',
          endYear: '2019',
          details: 'Focused on Human-Computer Interaction, Web Engineering, and Software Design.'
        },
        {
          id: makeId('edu'),
          degree: 'Certified UX Specialist',
          institution: 'Google Career Certificates',
          location: 'Online',
          startYear: '2020',
          endYear: '2020',
          details: 'End-to-end UX research, wireframing, and accessibility compliance.'
        }
      ],
      skills: [
        { id: makeId('sk'), name: 'Web Design', level: 94 },
        { id: makeId('sk'), name: 'HTML & CSS', level: 92 },
        { id: makeId('sk'), name: 'JavaScript', level: 84 },
        { id: makeId('sk'), name: 'Figma', level: 90 },
        { id: makeId('sk'), name: 'SEO Strategy', level: 78 },
        { id: makeId('sk'), name: 'Branding', level: 86 }
      ],
      languages: [
        { id: makeId('lg'), name: 'English', levelLabel: 'C1', percent: 92 },
        { id: makeId('lg'), name: 'Urdu', levelLabel: 'Native', percent: 100 },
        { id: makeId('lg'), name: 'Arabic', levelLabel: 'B1', percent: 65 }
      ],
      hobbies: ['Writing', 'Photography', 'Traveling', 'Gaming'],
      reference: {
        name: 'Mirza Tayyab',
        role: 'Director, Digital Operations',
        phone: '+92 321 987 6543',
        email: 'contact@tayyabinfo.com'
      },
      templateThemes: {}
    };
  }

  let data = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw);
      return { ...createEmptyState(), ...parsed };
    } catch {
      return createEmptyState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.warn('Could not save CV state locally:', err);
    }
  }

  CVApp.state = {
    get: () => data,
    save: saveState,
    setSample: () => {
      const keepThemes = data.templateThemes || {};
      data = createSampleState();
      data.templateThemes = keepThemes;
      saveState();
      return data;
    },
    resetAll: () => {
      data = createEmptyState();
      saveState();
      return data;
    },
    setTemplateTheme: (templateId, themeConfig) => {
      data.templateThemes = data.templateThemes || {};
      if (!themeConfig || themeConfig === 'original') {
        delete data.templateThemes[templateId];
      } else {
        data.templateThemes[templateId] = themeConfig;
      }
      saveState();
    },
    resetAllThemes: () => {
      data.templateThemes = {};
      saveState();
    }
  };

  /* ========================================================================
     3. STEP-BY-STEP WIZARD CONTROLLER
     ======================================================================== */
  const TOTAL_STEPS = 6;
  const STEP_NAMES = {
    1: 'Personal Info',
    2: 'About Me / Summary',
    3: 'Work Experience',
    4: 'Education',
    5: 'Skills & Languages',
    6: 'Hobbies & Extra Details'
  };

  let currentStep = 1;
  let onCompleteCallback = null;

  function initWizard(onComplete) {
    onCompleteCallback = onComplete;
    bindWizardEvents();
    syncFormFromState();
    goToStep(1, false);
  }

  function bindWizardEvents() {
    const inpPhoto = document.getElementById('inp-photo');
    const btnRemovePhoto = document.getElementById('btn-remove-photo');

    inpPhoto.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const compressed = await compressImageFile(file);
        CVApp.state.get().photo = compressed;
        saveState();
        renderPhotoPreview();
        showToast('Photo uploaded & optimized!');
      } catch {
        showToast('Could not read that image file.');
      }
      inpPhoto.value = '';
    });

    btnRemovePhoto.addEventListener('click', () => {
      CVApp.state.get().photo = '';
      saveState();
      renderPhotoPreview();
      showToast('Photo removed — templates will blend cleanly.');
    });

    [
      ['inp-fullName', 'fullName'],
      ['inp-jobTitle', 'jobTitle'],
      ['inp-email', 'email'],
      ['inp-phone', 'phone'],
      ['inp-location', 'location'],
      ['inp-website', 'website'],
      ['inp-linkedin', 'linkedin']
    ].forEach(([id, key]) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        el.classList.remove('input-error');
        CVApp.state.get().personal[key] = el.value;
        saveState();
      });
    });

    const inpSummary = document.getElementById('inp-summary');
    inpSummary.addEventListener('input', () => {
      CVApp.state.get().summary = inpSummary.value;
      saveState();
    });

    [
      ['inp-ref-name', 'name'],
      ['inp-ref-role', 'role'],
      ['inp-ref-phone', 'phone'],
      ['inp-ref-email', 'email']
    ].forEach(([id, key]) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        CVApp.state.get().reference[key] = el.value;
        saveState();
      });
    });

    document.getElementById('btn-add-experience').addEventListener('click', () => {
      CVApp.state.get().experience.push({
        id: makeId('exp'),
        title: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ''
      });
      saveState();
      renderExperienceList();
    });

    document.getElementById('btn-add-education').addEventListener('click', () => {
      CVApp.state.get().education.push({
        id: makeId('edu'),
        degree: '',
        institution: '',
        location: '',
        startYear: '',
        endYear: '',
        details: ''
      });
      saveState();
      renderEducationList();
    });

    const quickSkillInp = document.getElementById('skill-quick-input');
    const addQuickSkill = () => {
      const val = quickSkillInp.value.trim();
      if (!val) return;
      CVApp.state.get().skills.push({ id: makeId('sk'), name: val, level: 85 });
      quickSkillInp.value = '';
      saveState();
      renderSkillsList();
    };
    document.getElementById('btn-quick-add-skill').addEventListener('click', addQuickSkill);
    quickSkillInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addQuickSkill();
      }
    });

    document.getElementById('btn-add-skill').addEventListener('click', () => {
      CVApp.state.get().skills.push({ id: makeId('sk'), name: '', level: 80 });
      saveState();
      renderSkillsList();
    });

    document.getElementById('btn-add-language').addEventListener('click', () => {
      CVApp.state.get().languages.push({
        id: makeId('lg'),
        name: '',
        levelLabel: 'Intermediate',
        percent: 75
      });
      saveState();
      renderLanguagesList();
    });

    document.getElementById('hobby-presets').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-hobby]');
      if (!btn) return;
      const hobby = btn.dataset.hobby;
      const hobbies = CVApp.state.get().hobbies;
      const idx = hobbies.findIndex((h) => h.toLowerCase() === hobby.toLowerCase());
      if (idx >= 0) hobbies.splice(idx, 1);
      else hobbies.push(hobby);
      saveState();
      renderHobbies();
    });

    const customHobbyInp = document.getElementById('inp-hobby-custom');
    const addCustomHobby = () => {
      const val = customHobbyInp.value.trim();
      if (!val) return;
      const hobbies = CVApp.state.get().hobbies;
      if (!hobbies.some((h) => h.toLowerCase() === val.toLowerCase())) {
        hobbies.push(val);
      }
      customHobbyInp.value = '';
      saveState();
      renderHobbies();
    };
    document.getElementById('btn-add-hobby').addEventListener('click', addCustomHobby);
    customHobbyInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCustomHobby();
      }
    });

    document.getElementById('wizard-step-dots').addEventListener('click', (e) => {
      const dot = e.target.closest('[data-goto-step]');
      if (!dot) return;
      const target = Number(dot.dataset.gotoStep);
      if (target > 1 && !validateStep1(false)) {
        showToast('Please enter your Full Name and Job Title first.');
        goToStep(1);
        return;
      }
      goToStep(target);
    });

    document.getElementById('btn-prev-step').addEventListener('click', () => {
      if (currentStep > 1) goToStep(currentStep - 1);
    });

    document.getElementById('btn-next-step').addEventListener('click', () => {
      if (currentStep === 1 && !validateStep1(true)) return;
      if (currentStep < TOTAL_STEPS) goToStep(currentStep + 1);
    });

    document.getElementById('btn-skip-step').addEventListener('click', () => {
      if (currentStep < TOTAL_STEPS) goToStep(currentStep + 1);
    });

    document.getElementById('cv-wizard-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateStep1(true)) {
        goToStep(1);
        return;
      }
      if (typeof onCompleteCallback === 'function') {
        onCompleteCallback();
      }
    });
  }

  function validateStep1(showError) {
    const nameEl = document.getElementById('inp-fullName');
    const roleEl = document.getElementById('inp-jobTitle');
    const nameOk = nameEl.value.trim().length > 0;
    const roleOk = roleEl.value.trim().length > 0;

    if (showError) {
      nameEl.classList.toggle('input-error', !nameOk);
      roleEl.classList.toggle('input-error', !roleOk);
      if (!nameOk || !roleOk) {
        showToast('Please enter at least your Full Name and Job Title.');
      }
    }
    return nameOk && roleOk;
  }

  function goToStep(step, scrollIntoView = true) {
    currentStep = Math.max(1, Math.min(TOTAL_STEPS, step));

    document.querySelectorAll('.wizard-step').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.step) === currentStep);
    });

    const pct = Math.round((currentStep / TOTAL_STEPS) * 100);
    document.getElementById('wizard-progress-bar').style.width = `${pct}%`;
    document.getElementById('wizard-progress-track')?.setAttribute('aria-valuenow', String(currentStep));
    document.getElementById('wizard-step-label').textContent = `Step ${currentStep} of ${TOTAL_STEPS} — ${STEP_NAMES[currentStep]}`;
    document.getElementById('wizard-percent-label').textContent = `${pct}%`;

    document.querySelectorAll('.step-dot').forEach((dot) => {
      const s = Number(dot.dataset.gotoStep);
      dot.classList.toggle('is-active', s === currentStep);
      dot.classList.toggle('is-done', s < currentStep);
    });

    document.getElementById('btn-prev-step').hidden = currentStep === 1;
    document.getElementById('btn-skip-step').hidden = currentStep === 1 || currentStep === TOTAL_STEPS;
    document.getElementById('btn-next-step').hidden = currentStep === TOTAL_STEPS;
    document.getElementById('btn-generate-cvs').hidden = currentStep !== TOTAL_STEPS;

    if (scrollIntoView) {
      document.querySelector('.wizard-progress-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function syncFormFromState() {
    const d = CVApp.state.get();
    document.getElementById('inp-fullName').value = d.personal.fullName || '';
    document.getElementById('inp-jobTitle').value = d.personal.jobTitle || '';
    document.getElementById('inp-email').value = d.personal.email || '';
    document.getElementById('inp-phone').value = d.personal.phone || '';
    document.getElementById('inp-location').value = d.personal.location || '';
    document.getElementById('inp-website').value = d.personal.website || '';
    document.getElementById('inp-linkedin').value = d.personal.linkedin || '';
    document.getElementById('inp-summary').value = d.summary || '';
    document.getElementById('inp-ref-name').value = d.reference?.name || '';
    document.getElementById('inp-ref-role').value = d.reference?.role || '';
    document.getElementById('inp-ref-phone').value = d.reference?.phone || '';
    document.getElementById('inp-ref-email').value = d.reference?.email || '';

    renderPhotoPreview();
    renderExperienceList();
    renderEducationList();
    renderSkillsList();
    renderLanguagesList();
    renderHobbies();
  }

  function renderPhotoPreview() {
    const photo = CVApp.state.get().photo;
    const img = document.getElementById('photo-preview-img');
    const ph = document.getElementById('photo-placeholder-box');
    const rmBtn = document.getElementById('btn-remove-photo');

    if (photo) {
      img.src = photo;
      img.hidden = false;
      ph.hidden = true;
      rmBtn.hidden = false;
    } else {
      img.src = '';
      img.hidden = true;
      ph.hidden = false;
      rmBtn.hidden = true;
    }
  }

  function renderExperienceList() {
    const list = CVApp.state.get().experience;
    const wrap = document.getElementById('experience-list');

    if (!list.length) {
      wrap.innerHTML = '<p class="field-hint">No experience entries yet. Click below to add one or skip this step.</p>';
      return;
    }

    wrap.innerHTML = list
      .map(
        (item, idx) => `
      <div class="repeater-card" data-exp-id="${escapeHtml(item.id)}">
        <div class="repeater-card-head">
          <span class="repeater-title">Experience #${idx + 1}</span>
          <button type="button" class="btn-ghost-sm btn-danger-text" data-remove-exp="${escapeHtml(item.id)}">Remove</button>
        </div>
        <div class="form-grid">
          <div class="field-group">
            <label class="field-label">Job Title</label>
            <input type="text" data-exp-field="title" value="${escapeHtml(item.title)}" placeholder="e.g. Web Developer" />
          </div>
          <div class="field-group">
            <label class="field-label">Company Name</label>
            <input type="text" data-exp-field="company" value="${escapeHtml(item.company)}" placeholder="e.g. Tech Studio" />
          </div>
          <div class="field-group">
            <label class="field-label">Location</label>
            <input type="text" data-exp-field="location" value="${escapeHtml(item.location)}" placeholder="e.g. London / Remote" />
          </div>
          <div class="field-group">
            <label class="field-label">Start Date</label>
            <input type="text" data-exp-field="startDate" value="${escapeHtml(item.startDate)}" placeholder="e.g. Jan 2021" />
          </div>
          <div class="field-group">
            <label class="field-label">End Date</label>
            <input type="text" data-exp-field="endDate" value="${escapeHtml(item.endDate)}" placeholder="e.g. Dec 2024" ${item.current ? 'disabled' : ''} />
            <label class="checkbox-row">
              <input type="checkbox" data-exp-field="current" ${item.current ? 'checked' : ''} />
              Currently working here
            </label>
          </div>
          <div class="field-group field-span-2">
            <label class="field-label">Responsibilities &amp; Achievements <span class="opt-tag">One bullet per line</span></label>
            <textarea rows="3" data-exp-field="description" placeholder="Managed client websites&#10;Increased traffic by 35%">${escapeHtml(item.description)}</textarea>
          </div>
        </div>
      </div>`
      )
      .join('');

    wrap.querySelectorAll('[data-remove-exp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const arr = CVApp.state.get().experience;
        const idx = arr.findIndex((x) => x.id === btn.dataset.removeExp);
        if (idx >= 0) arr.splice(idx, 1);
        saveState();
        renderExperienceList();
      });
    });

    wrap.querySelectorAll('[data-exp-id]').forEach((card) => {
      const item = CVApp.state.get().experience.find((x) => x.id === card.dataset.expId);
      if (!item) return;

      card.querySelectorAll('[data-exp-field]').forEach((inp) => {
        const field = inp.dataset.expField;
        inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => {
          if (inp.type === 'checkbox') {
            item[field] = inp.checked;
            const endEl = card.querySelector('[data-exp-field="endDate"]');
            if (endEl) endEl.disabled = inp.checked;
          } else {
            item[field] = inp.value;
          }
          saveState();
        });
      });
    });
  }

  function renderEducationList() {
    const list = CVApp.state.get().education;
    const wrap = document.getElementById('education-list');

    if (!list.length) {
      wrap.innerHTML = '<p class="field-hint">No education entries yet. Click below to add one.</p>';
      return;
    }

    wrap.innerHTML = list
      .map(
        (item, idx) => `
      <div class="repeater-card" data-edu-id="${escapeHtml(item.id)}">
        <div class="repeater-card-head">
          <span class="repeater-title">Education #${idx + 1}</span>
          <button type="button" class="btn-ghost-sm btn-danger-text" data-remove-edu="${escapeHtml(item.id)}">Remove</button>
        </div>
        <div class="form-grid">
          <div class="field-group">
            <label class="field-label">Degree / Certificate</label>
            <input type="text" data-edu-field="degree" value="${escapeHtml(item.degree)}" placeholder="e.g. BS Computer Science" />
          </div>
          <div class="field-group">
            <label class="field-label">University / School</label>
            <input type="text" data-edu-field="institution" value="${escapeHtml(item.institution)}" placeholder="e.g. Columbia University" />
          </div>
          <div class="field-group">
            <label class="field-label">Start Year</label>
            <input type="text" data-edu-field="startYear" value="${escapeHtml(item.startYear)}" placeholder="e.g. 2016" />
          </div>
          <div class="field-group">
            <label class="field-label">End Year / Graduation</label>
            <input type="text" data-edu-field="endYear" value="${escapeHtml(item.endYear)}" placeholder="e.g. 2020" />
          </div>
          <div class="field-group field-span-2">
            <label class="field-label">Short Details <span class="opt-tag">Optional</span></label>
            <input type="text" data-edu-field="details" value="${escapeHtml(item.details)}" placeholder="e.g. Honours / Major coursework" />
          </div>
        </div>
      </div>`
      )
      .join('');

    wrap.querySelectorAll('[data-remove-edu]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const arr = CVApp.state.get().education;
        const idx = arr.findIndex((x) => x.id === btn.dataset.removeEdu);
        if (idx >= 0) arr.splice(idx, 1);
        saveState();
        renderEducationList();
      });
    });

    wrap.querySelectorAll('[data-edu-id]').forEach((card) => {
      const item = CVApp.state.get().education.find((x) => x.id === card.dataset.eduId);
      if (!item) return;

      card.querySelectorAll('[data-edu-field]').forEach((inp) => {
        inp.addEventListener('input', () => {
          item[inp.dataset.eduField] = inp.value;
          saveState();
        });
      });
    });
  }

  function renderSkillsList() {
    const list = CVApp.state.get().skills;
    const wrap = document.getElementById('skills-list');

    wrap.innerHTML = list
      .map(
        (sk) => `
      <div class="skill-row-card" data-sk-id="${escapeHtml(sk.id)}">
        <input type="text" data-sk-field="name" value="${escapeHtml(sk.name)}" placeholder="Skill name" />
        <div class="range-wrap">
          <input type="range" min="20" max="100" step="5" data-sk-field="level" value="${Number(sk.level) || 80}" />
          <span class="range-val">${Number(sk.level) || 80}%</span>
        </div>
        <button type="button" class="btn-ghost-sm btn-danger-text" data-remove-sk="${escapeHtml(sk.id)}">&#10005;</button>
      </div>`
      )
      .join('');

    wrap.querySelectorAll('[data-remove-sk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const arr = CVApp.state.get().skills;
        const idx = arr.findIndex((x) => x.id === btn.dataset.removeSk);
        if (idx >= 0) arr.splice(idx, 1);
        saveState();
        renderSkillsList();
      });
    });

    wrap.querySelectorAll('[data-sk-id]').forEach((row) => {
      const item = CVApp.state.get().skills.find((x) => x.id === row.dataset.skId);
      if (!item) return;

      const nameInp = row.querySelector('[data-sk-field="name"]');
      const rangeInp = row.querySelector('[data-sk-field="level"]');
      const valSpan = row.querySelector('.range-val');

      nameInp.addEventListener('input', () => {
        item.name = nameInp.value;
        saveState();
      });
      rangeInp.addEventListener('input', () => {
        item.level = Number(rangeInp.value);
        valSpan.textContent = `${item.level}%`;
        saveState();
      });
    });
  }

  function renderLanguagesList() {
    const list = CVApp.state.get().languages;
    const wrap = document.getElementById('languages-list');

    wrap.innerHTML = list
      .map(
        (lg) => `
      <div class="lang-row-card" data-lg-id="${escapeHtml(lg.id)}">
        <input type="text" data-lg-field="name" value="${escapeHtml(lg.name)}" placeholder="Language (e.g. English)" />
        <input type="text" data-lg-field="levelLabel" value="${escapeHtml(lg.levelLabel)}" placeholder="Level (e.g. C2)" />
        <div class="range-wrap">
          <input type="range" min="20" max="100" step="5" data-lg-field="percent" value="${Number(lg.percent) || 80}" />
          <span class="range-val">${Number(lg.percent) || 80}%</span>
        </div>
        <button type="button" class="btn-ghost-sm btn-danger-text" data-remove-lg="${escapeHtml(lg.id)}">&#10005;</button>
      </div>`
      )
      .join('');

    wrap.querySelectorAll('[data-remove-lg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const arr = CVApp.state.get().languages;
        const idx = arr.findIndex((x) => x.id === btn.dataset.removeLg);
        if (idx >= 0) arr.splice(idx, 1);
        saveState();
        renderLanguagesList();
      });
    });

    wrap.querySelectorAll('[data-lg-id]').forEach((row) => {
      const item = CVApp.state.get().languages.find((x) => x.id === row.dataset.lgId);
      if (!item) return;

      const nameInp = row.querySelector('[data-lg-field="name"]');
      const lblInp = row.querySelector('[data-lg-field="levelLabel"]');
      const rangeInp = row.querySelector('[data-lg-field="percent"]');
      const valSpan = row.querySelector('.range-val');

      nameInp.addEventListener('input', () => {
        item.name = nameInp.value;
        saveState();
      });
      lblInp.addEventListener('input', () => {
        item.levelLabel = lblInp.value;
        saveState();
      });
      rangeInp.addEventListener('input', () => {
        item.percent = Number(rangeInp.value);
        valSpan.textContent = `${item.percent}%`;
        saveState();
      });
    });
  }

  function renderHobbies() {
    const hobbies = CVApp.state.get().hobbies || [];

    document.querySelectorAll('#hobby-presets .preset-chip').forEach((chip) => {
      const val = chip.dataset.hobby.toLowerCase();
      chip.classList.toggle(
        'is-selected',
        hobbies.some((h) => h.toLowerCase() === val)
      );
    });

    const wrap = document.getElementById('selected-hobbies-list');
    wrap.innerHTML = hobbies
      .map(
        (h, i) => `
      <span class="hobby-pill">
        ${escapeHtml(h)}
        <button type="button" data-del-hobby="${i}" aria-label="Remove ${escapeHtml(h)}">&times;</button>
      </span>`
      )
      .join('');

    wrap.querySelectorAll('[data-del-hobby]').forEach((btn) => {
      btn.addEventListener('click', () => {
        hobbies.splice(Number(btn.dataset.delHobby), 1);
        saveState();
        renderHobbies();
      });
    });
  }

  CVApp.wizard = {
    init: initWizard,
    syncFormFromState,
    goToStep
  };
})(window);