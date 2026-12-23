/* ==========================================================================
   Pompompurin's Pixel Art Corner — Main App Controller
   Supports shared persistence for Corkboard Letters & Gallery Drawings via:
   1. Supabase Cloud REST API (if configured in js/config.js)
   2. Built-in Shared Server API (`python server.py` -> /api/notes & /api/gallery)
   3. Automatic localStorage fallback (when opened directly via file://)
   ========================================================================== */

(() => {
  'use strict';

  // Only featured picture in Gallery by default
  const FEATURED_GALLERY = [
    {
      id: 'eli-featured',
      src: 'assets/blue-haired-eli.jpg',
      caption: 'blue-haired eli',
      date: 'march 17, 2026',
      isPixel: false,
      pinned: true
    }
  ];

  const GALLERY_STORAGE_KEY = 'purin_gallery_drawings';
  const GUESTBOOK_STORAGE_KEY = 'purin_guestbook_v2';

  const THEMES = ['day', 'sunset', 'night'];
  const THEME_LABELS = { day: '☀️ DAY', sunset: '🌇 SUNSET', night: '🌙 NIGHT' };

  const state = {
    themeIndex: 0,
    sparklesEnabled: true,
    selectedSticker: '🍮',
    storageMode: 'local', // 'supabase' | 'server' | 'local'
    notes: [],
    drawings: []
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function showToast(message) {
    const container = $('#toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'pixel-toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 350);
    }, 2800);
  }

  // ---- Shared Persistence Adapter (Supabase -> Server API -> localStorage) ----
  const SharedStore = {
    getSupaConfig() {
      const cfg = window.PURIN_CONFIG || {};
      const url = (cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
      const key = (cfg.supabaseAnonKey || '').trim();
      return url && key ? { url, key } : null;
    },

    supaHeaders(key) {
      return {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json'
      };
    },

    async detectMode() {
      if (this.getSupaConfig()) {
        state.storageMode = 'supabase';
        return 'supabase';
      }
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        try {
          const res = await fetch('/api/health', { cache: 'no-store' });
          if (res.ok) {
            const data = await res.json();
            if (data && data.ok) {
              state.storageMode = 'server';
              return 'server';
            }
          }
        } catch (_) {}
      }
      state.storageMode = 'local';
      return 'local';
    },

    // --- Notes ---
    async fetchNotes() {
      if (state.storageMode === 'supabase') {
        const { url, key } = this.getSupaConfig();
        const res = await fetch(`${url}/rest/v1/corkboard_notes?select=*&order=created_at.desc&limit=100`, {
          headers: this.supaHeaders(key)
        });
        if (!res.ok) throw new Error('Supabase fetch notes failed');
        return await res.json();
      }
      if (state.storageMode === 'server') {
        const res = await fetch('/api/notes', { cache: 'no-store' });
        if (!res.ok) throw new Error('Server fetch notes failed');
        const data = await res.json();
        return Array.isArray(data.notes) ? data.notes : [];
      }
      try {
        const parsed = JSON.parse(localStorage.getItem(GUESTBOOK_STORAGE_KEY) || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    },

    async addNote(note) {
      if (state.storageMode === 'supabase') {
        const { url, key } = this.getSupaConfig();
        const res = await fetch(`${url}/rest/v1/corkboard_notes`, {
          method: 'POST',
          headers: { ...this.supaHeaders(key), Prefer: 'return=representation' },
          body: JSON.stringify(note)
        });
        if (!res.ok) throw new Error('Supabase insert note failed');
        return await this.fetchNotes();
      }
      if (state.storageMode === 'server') {
        const res = await fetch('/api/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(note)
        });
        if (!res.ok) throw new Error('Server insert note failed');
        const data = await res.json();
        return Array.isArray(data.notes) ? data.notes : [];
      }
      const next = [note, ...state.notes].slice(0, 40);
      try {
        localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(next));
      } catch (_) {}
      return next;
    },

    async deleteNote(id) {
      if (state.storageMode === 'supabase') {
        const { url, key } = this.getSupaConfig();
        await fetch(`${url}/rest/v1/corkboard_notes?id=eq.${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: this.supaHeaders(key)
        });
        return await this.fetchNotes();
      }
      if (state.storageMode === 'server') {
        const res = await fetch(`/api/notes/${encodeURIComponent(id)}`, { method: 'DELETE' });
        const data = await res.json();
        return Array.isArray(data.notes) ? data.notes : [];
      }
      const next = state.notes.filter((n) => n.id !== id);
      try {
        localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(next));
      } catch (_) {}
      return next;
    },

    async clearNotes() {
      if (state.storageMode === 'supabase') {
        const { url, key } = this.getSupaConfig();
        await fetch(`${url}/rest/v1/corkboard_notes?id=not.is.null`, {
          method: 'DELETE',
          headers: this.supaHeaders(key)
        });
        return [];
      }
      if (state.storageMode === 'server') {
        await fetch('/api/notes', { method: 'DELETE' });
        return [];
      }
      try {
        localStorage.removeItem(GUESTBOOK_STORAGE_KEY);
      } catch (_) {}
      return [];
    },

    // --- Gallery Drawings ---
    async fetchDrawings() {
      if (state.storageMode === 'supabase') {
        const { url, key } = this.getSupaConfig();
        const res = await fetch(`${url}/rest/v1/gallery_drawings?select=*&order=created_at.desc&limit=50`, {
          headers: this.supaHeaders(key)
        });
        if (!res.ok) throw new Error('Supabase fetch drawings failed');
        const rows = await res.json();
        return rows.map((r) => ({
          id: r.id,
          src: r.src,
          caption: r.caption,
          date: r.date,
          isPixel: Boolean(r.is_pixel),
          pinned: false
        }));
      }
      if (state.storageMode === 'server') {
        const res = await fetch('/api/gallery', { cache: 'no-store' });
        if (!res.ok) throw new Error('Server fetch gallery failed');
        const data = await res.json();
        return Array.isArray(data.items) ? data.items : [];
      }
      try {
        const parsed = JSON.parse(localStorage.getItem(GALLERY_STORAGE_KEY) || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    },

    async addDrawing(item) {
      if (state.storageMode === 'supabase') {
        const { url, key } = this.getSupaConfig();
        const res = await fetch(`${url}/rest/v1/gallery_drawings`, {
          method: 'POST',
          headers: { ...this.supaHeaders(key), Prefer: 'return=representation' },
          body: JSON.stringify({
            id: item.id,
            src: item.src,
            caption: item.caption,
            date: item.date,
            is_pixel: Boolean(item.isPixel)
          })
        });
        if (!res.ok) throw new Error('Supabase insert drawing failed');
        return await this.fetchDrawings();
      }
      if (state.storageMode === 'server') {
        const res = await fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item)
        });
        if (!res.ok) throw new Error('Server insert drawing failed');
        const data = await res.json();
        return Array.isArray(data.items) ? data.items : [];
      }
      const next = [item, ...state.drawings].slice(0, 24);
      try {
        localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(next));
      } catch (_) {
        showToast('Local storage is full — try deleting an older drawing first!');
      }
      return next;
    },

    async deleteDrawing(id) {
      if (state.storageMode === 'supabase') {
        const { url, key } = this.getSupaConfig();
        await fetch(`${url}/rest/v1/gallery_drawings?id=eq.${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: this.supaHeaders(key)
        });
        return await this.fetchDrawings();
      }
      if (state.storageMode === 'server') {
        const res = await fetch(`/api/gallery/${encodeURIComponent(id)}`, { method: 'DELETE' });
        const data = await res.json();
        return Array.isArray(data.items) ? data.items : [];
      }
      const next = state.drawings.filter((d) => d.id !== id);
      try {
        localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(next));
      } catch (_) {}
      return next;
    }
  };

  function updateSyncBadge() {
    const badge = $('#sync-status-badge');
    if (!badge) return;
    if (state.storageMode === 'supabase') {
      badge.textContent = '☁️ SHARED CLOUD';
      badge.title = 'Everyone sees saved letters & drawings in real time!';
      badge.classList.add('is-shared');
    } else if (state.storageMode === 'server') {
      badge.textContent = '🌐 SHARED LIVE';
      badge.title = 'Connected to shared server — everyone sees each other\'s letters & drawings!';
      badge.classList.add('is-shared');
    } else {
      badge.textContent = '💾 LOCAL ONLY';
      badge.title = 'Run "python server.py" or configure Supabase in js/config.js so everyone sees each other\'s letters!';
      badge.classList.remove('is-shared');
    }
  }

  // ---- Live Clock & Brand Sprite / Favicon ----
  function initClock() {
    const el = $('#live-cafe-clock');
    if (!el) return;
    const update = () => {
      const now = new Date();
      el.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };
    update();
    setInterval(update, 15000);
  }

  function initBrandAndFavicon() {
    const brandCanvas = $('#brand-sprite');
    if (brandCanvas && window.PurinSprites) {
      window.PurinSprites.renderToCanvas(brandCanvas, 'friend_purin', 0, { pixelSize: 2 });
    }
    if (window.PurinSprites?.toDataURL) {
      try {
        const iconUrl = window.PurinSprites.toDataURL('friend_purin', 4, 0);
        if (iconUrl) {
          let link = document.querySelector("link[rel~='icon']");
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.head.appendChild(link);
          }
          link.href = iconUrl;
        }
      } catch (_) {}
    }
  }

  // ---- Background Floating Pixel Shapes ----
  function initBgFloaters() {
    const host = $('#bg-floaters');
    if (!host) return;
    const icons = ['🍮', '💛', '✨', '💖', '🐾', '🍒', '⭐'];
    for (let i = 0; i < 14; i++) {
      const span = document.createElement('span');
      span.className = 'floater-item';
      span.textContent = icons[i % icons.length];
      span.style.left = `${(i * 7.3 + 3) % 96}%`;
      span.style.top = `${(i * 13.7 + 5) % 92}%`;
      span.style.animationDelay = `${(i * 0.7) % 6}s`;
      span.style.animationDuration = `${7 + (i % 5) * 1.8}s`;
      host.appendChild(span);
    }
  }

  // ---- Navbar Controls: Theme, BGM, SFX, Sparkles ----
  function initNavControls() {
    const btnTheme = $('#btn-theme');
    const btnBgm = $('#btn-bgm');
    const btnSfx = $('#btn-sfx');
    const btnSparkles = $('#btn-sparkles');

    try {
      const savedTheme = localStorage.getItem('purin_theme');
      const idx = THEMES.indexOf(savedTheme);
      if (idx >= 0) state.themeIndex = idx;
    } catch (_) {}
    applyTheme();

    btnTheme?.addEventListener('click', () => {
      state.themeIndex = (state.themeIndex + 1) % THEMES.length;
      applyTheme();
      window.PurinAudio?.playPop();
      showToast(`Switched to ${THEMES[state.themeIndex].toUpperCase()} theme!`);
    });

    btnBgm?.addEventListener('click', () => {
      if (!window.PurinAudio) return;
      const playing = window.PurinAudio.toggleBgm();
      btnBgm.textContent = playing ? '♪ BGM: ON' : '♪ BGM: OFF';
      btnBgm.classList.toggle('is-active', playing);
      showToast(playing ? '🎵 Playing Cozy 8-Bit Melody!' : '🎵 Music Box Paused');
    });

    btnSfx?.addEventListener('click', () => {
      if (!window.PurinAudio) return;
      const muted = window.PurinAudio.toggleMute();
      btnSfx.textContent = muted ? '🔇 MUTE' : '🔊 SFX';
      if (muted && btnBgm) {
        btnBgm.textContent = '♪ BGM: OFF';
        btnBgm.classList.remove('is-active');
      } else {
        window.PurinAudio.playClick();
      }
    });

    btnSparkles?.addEventListener('click', () => {
      state.sparklesEnabled = !state.sparklesEnabled;
      btnSparkles.textContent = state.sparklesEnabled ? '✨ ON' : '✨ OFF';
      window.PurinAudio?.playClick();
    });
  }

  function applyTheme() {
    const theme = THEMES[state.themeIndex];
    document.body.dataset.theme = theme;
    const btnTheme = $('#btn-theme');
    if (btnTheme) btnTheme.textContent = THEME_LABELS[theme];
    try {
      localStorage.setItem('purin_theme', theme);
    } catch (_) {}
  }

  // ---- Pixel Sparkle Cursor Trail ----
  function initSparkleTrail() {
    let lastTime = 0;
    const colors = ['#FFF099', '#F7A9BC', '#F5B841', '#FFFFFF', '#C97E56'];
    document.addEventListener('pointermove', (e) => {
      if (!state.sparklesEnabled) return;
      const now = performance.now();
      if (now - lastTime < 55) return;
      lastTime = now;

      const dot = document.createElement('span');
      dot.className = 'cursor-sparkle';
      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
      dot.style.background = pick(colors);
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 620);
    });
  }

  // ---- Drawing Place Mode Switcher ----
  function initDrawingTabs() {
    const tabs = $$('[data-draw-mode]');
    const padPanel = $('#mode-drawpad');
    const pixelPanel = $('#mode-pixel');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.dataset.drawMode;
        tabs.forEach((t) => {
          const isActive = t.dataset.drawMode === mode;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', String(isActive));
        });
        if (padPanel) padPanel.hidden = mode !== 'drawpad';
        if (pixelPanel) pixelPanel.hidden = mode !== 'pixel';
        window.PurinAudio?.playClick?.();
      });
    });
  }

  // ---- Gallery (Featured Photo + Shared Drawings) ----
  async function addDrawingToGallery({ dataUrl, caption, date, isPixel }) {
    const item = {
      id: `draw-${Date.now()}`,
      src: dataUrl,
      caption: caption || 'my drawing',
      date:
        date ||
        new Date()
          .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
          .toLowerCase(),
      isPixel: Boolean(isPixel),
      pinned: false
    };
    try {
      state.drawings = await SharedStore.addDrawing(item);
      renderGallery();
      showToast(`🎨 Saved "${item.caption}" to the Gallery!`);
      document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (_) {
      showToast('Could not save drawing — please try again.');
    }
  }

  async function deleteDrawing(id) {
    try {
      state.drawings = await SharedStore.deleteDrawing(id);
      renderGallery();
      window.PurinAudio?.playClick?.();
      showToast('Removed drawing from Gallery.');
    } catch (_) {
      showToast('Could not delete drawing.');
    }
  }

  function renderGallery() {
    const grid = $('#gallery-grid');
    if (!grid) return;

    const allItems = [...FEATURED_GALLERY, ...state.drawings];
    grid.innerHTML = '';

    allItems.forEach((item) => {
      const fig = document.createElement('figure');
      fig.className = 'polaroid-card pixel-card';

      const frame = document.createElement('div');
      frame.className = 'polaroid-frame';

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.caption;
      img.className = item.isPixel ? 'pixel-img' : 'gallery-photo';
      img.addEventListener('click', () => openLightbox(item));
      frame.appendChild(img);

      if (!item.pinned) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'polaroid-delete';
        delBtn.title = 'Remove drawing';
        delBtn.setAttribute('aria-label', `Remove ${item.caption}`);
        delBtn.textContent = '✕';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteDrawing(item.id);
        });
        frame.appendChild(delBtn);
      }

      const cap = document.createElement('figcaption');
      const titleEl = document.createElement('strong');
      titleEl.textContent = item.caption;
      const dateEl = document.createElement('span');
      dateEl.className = 'polaroid-date';
      dateEl.textContent = item.date;
      cap.append(titleEl, dateEl);

      fig.append(frame, cap);
      grid.appendChild(fig);
    });
  }

  function initGalleryEvents() {
    window.addEventListener('purin-drawing-saved', (e) => {
      const detail = e.detail;
      if (!detail?.dataUrl) return;
      addDrawingToGallery(detail);
    });

    window.addEventListener('purin-studio-saved', (e) => {
      const dataUrl = e.detail?.dataUrl;
      if (!dataUrl) return;
      const capInput = $('#studio-caption');
      const caption = (capInput?.value || '').trim() || 'pixel art drawing';
      if (capInput) capInput.value = '';
      addDrawingToGallery({
        dataUrl,
        caption,
        date: new Date()
          .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
          .toLowerCase(),
        isPixel: true
      });
    });
  }

  // ---- Polaroid Lightbox & Corkboard Note Preview Modal ----
  function openLightbox(item) {
    const modal = $('#pixel-modal');
    const modalBox = modal?.querySelector('.modal-box');
    const body = $('#modal-body');
    if (!modal || !body) return;

    modalBox?.classList.remove('is-note-preview');
    body.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'lightbox-content';

    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.caption;
    img.className = item.isPixel ? 'pixel-img lightbox-img' : 'lightbox-img';

    const title = document.createElement('h3');
    title.className = 'modal-title';
    title.textContent = item.caption;

    const date = document.createElement('p');
    date.className = 'modal-sub';
    date.textContent = item.date;

    wrap.append(img, title, date);
    body.appendChild(wrap);

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    window.PurinAudio?.playPop?.();
  }

  function openNotePreview(note, color = 'butter') {
    const modal = $('#pixel-modal');
    const modalBox = modal?.querySelector('.modal-box');
    const body = $('#modal-body');
    if (!modal || !body) return;

    modalBox?.classList.add('is-note-preview');
    if (modalBox) modalBox.dataset.color = color;
    body.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'note-preview-header';

    const author = document.createElement('strong');
    author.className = 'note-preview-author';
    author.textContent = `${note.sticker} ${note.name}`;

    const date = document.createElement('span');
    date.className = 'note-preview-date';
    date.textContent = note.date;

    header.append(author, date);

    const msg = document.createElement('p');
    msg.className = 'note-preview-body';
    msg.textContent = note.message;

    const footer = document.createElement('div');
    footer.className = 'note-preview-footer';
    footer.textContent = '📌 Pinned on Basket Corkboard';

    body.append(header, msg, footer);

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    window.PurinAudio?.playPop?.();
  }

  function closeModal() {
    const modal = $('#pixel-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    window.PurinAudio?.playClick?.();
  }

  function initModalListeners() {
    $('#modal-close')?.addEventListener('click', closeModal);
    $('#pixel-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'pixel-modal') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('#pixel-modal')?.classList.contains('open')) {
        closeModal();
      }
    });
  }

  // ---- Shared Guestbook Corkboard ----
  function initGuestbook() {
    const form = $('#guestbook-form');
    const picker = $('#sticker-picker');

    // Clear legacy guestbook storage
    try {
      localStorage.removeItem('purin_guestbook');
    } catch (_) {}

    picker?.addEventListener('click', (e) => {
      const btn = e.target.closest('.sticker-opt');
      if (!btn) return;
      $$('.sticker-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedSticker = btn.dataset.sticker || '🍮';
      window.PurinAudio?.playClick();
    });

    $('#btn-clear-notes')?.addEventListener('click', async () => {
      try {
        state.notes = await SharedStore.clearNotes();
        renderNotes();
        window.PurinAudio?.playClick?.();
        showToast('Cleared all letters from the corkboard.');
      } catch (_) {
        showToast('Could not clear letters.');
      }
    });

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameInput = $('#guest-name');
      const msgInput = $('#guest-message');
      const name = nameInput.value.trim();
      const message = msgInput.value.trim();
      if (!name || !message) return;

      const note = {
        id: `note-${Date.now()}`,
        name,
        sticker: state.selectedSticker,
        message,
        date: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' })
      };

      try {
        state.notes = await SharedStore.addNote(note);
        nameInput.value = '';
        msgInput.value = '';
        renderNotes();
        window.PurinAudio?.playHappy();
        showToast(`📌 Saved ${name}'s letter to the Corkboard!`);
      } catch (_) {
        showToast('Could not save letter — please try again.');
      }
    });
  }

  async function deleteNote(id) {
    try {
      state.notes = await SharedStore.deleteNote(id);
      renderNotes();
      window.PurinAudio?.playClick?.();
    } catch (_) {
      showToast('Could not delete letter.');
    }
  }

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createRng(seed) {
    let s = seed || 1;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  let topNoteZ = 10;
  const NOTE_COLORS = ['butter', 'pink', 'mint', 'sky', 'lavender', 'peach'];

  function layoutNotesRandomly(host) {
    const cards = Array.from(host.querySelectorAll('.note-card'));
    if (cards.length === 0) {
      host.style.minHeight = '360px';
      return;
    }

    const boardW = Math.max(host.clientWidth || 640, 260);
    const padX = 10;
    const padY = 14;
    const estCardW = Math.min(270, boardW - padX * 2);
    const cols = Math.max(1, Math.floor(boardW / (estCardW + 18)));
    const boardH = Math.max(400, 190 + Math.ceil(cards.length / cols) * 225);
    host.style.minHeight = `${boardH}px`;

    const placed = [];

    cards.forEach((card, idx) => {
      const cardW = card.offsetWidth || estCardW;
      const cardH = card.offsetHeight || 175;
      const maxX = Math.max(padX, boardW - cardW - padX);
      const maxY = Math.max(padY, boardH - cardH - padY);

      const rng = createRng(hashSeed(card.dataset.noteSeed || `note-${idx}`));
      const rot = (rng() * 9 - 4.5).toFixed(2);
      card.style.setProperty('--note-rot', `${rot}deg`);

      // Try several random spots and pick the one with the best spacing from other notes
      let bestX = padX + rng() * (maxX - padX);
      let bestY = padY + rng() * (maxY - padY);
      let bestClearance = -1;

      const attempts = placed.length === 0 ? 1 : 22;
      for (let a = 0; a < attempts; a++) {
        const cx = padX + rng() * (maxX - padX);
        const cy = padY + rng() * (maxY - padY);

        let minDist = Infinity;
        for (const p of placed) {
          const dx = cx + cardW / 2 - (p.x + p.w / 2);
          const dy = cy + cardH / 2 - (p.y + p.h / 2);
          const dist = Math.hypot(dx, dy);
          if (dist < minDist) minDist = dist;
        }

        if (minDist > bestClearance) {
          bestClearance = minDist;
          bestX = cx;
          bestY = cy;
        }
      }

      card.style.left = `${Math.round(bestX)}px`;
      card.style.top = `${Math.round(bestY)}px`;
      card.style.zIndex = String(idx + 1);

      placed.push({ x: bestX, y: bestY, w: cardW, h: cardH });
    });
  }

  function renderNotes() {
    const host = $('#guestbook-notes');
    if (!host) return;
    host.innerHTML = '';

    state.notes.forEach((n, idx) => {
      const card = document.createElement('article');
      card.className = 'note-card';
      card.dataset.noteSeed = `${n.id || idx}-${n.name}-${n.message}`;
      const noteColor = NOTE_COLORS[hashSeed(card.dataset.noteSeed) % NOTE_COLORS.length];
      card.dataset.color = noteColor;
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Preview letter from ${n.name}`);
      card.style.animationDelay = `${Math.min(idx * 55, 320)}ms`;

      const header = document.createElement('div');
      header.className = 'note-header';
      const author = document.createElement('strong');
      author.textContent = `${n.sticker} ${n.name}`;
      const date = document.createElement('span');
      date.className = 'note-date';
      date.textContent = n.date;
      header.append(author, date);

      const body = document.createElement('p');
      body.className = 'note-body';
      body.textContent = n.message;

      card.append(header, body);
      card.addEventListener('click', () => {
        topNoteZ += 1;
        card.style.zIndex = String(topNoteZ);
        openNotePreview(n, noteColor);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openNotePreview(n, noteColor);
        }
      });

      host.appendChild(card);
    });

    layoutNotesRandomly(host);
  }

  async function syncFromStore() {
    try {
      const [notes, drawings] = await Promise.all([
        SharedStore.fetchNotes(),
        SharedStore.fetchDrawings()
      ]);
      const notesChanged = JSON.stringify(notes) !== JSON.stringify(state.notes);
      const drawingsChanged = JSON.stringify(drawings) !== JSON.stringify(state.drawings);
      if (notesChanged) {
        state.notes = notes;
        renderNotes();
      }
      if (drawingsChanged) {
        state.drawings = drawings;
        renderGallery();
      }
    } catch (_) {}
  }

  // ---- Boot ----
  document.addEventListener('DOMContentLoaded', async () => {
    initClock();
    initBrandAndFavicon();
    initBgFloaters();
    initNavControls();
    initSparkleTrail();
    initDrawingTabs();
    initModalListeners();
    initGalleryEvents();
    initGuestbook();

    window.DrawPad?.init();
    window.PixelStudio?.init();

    await SharedStore.detectMode();
    updateSyncBadge();
    renderGallery();
    renderNotes();
    await syncFromStore();

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const host = $('#guestbook-notes');
        if (host) layoutNotesRandomly(host);
      }, 120);
    });

    // Auto-refresh shared notes & drawings every 8s when connected to a shared backend
    if (state.storageMode !== 'local') {
      setInterval(syncFromStore, 8000);
    }
  });
})();
