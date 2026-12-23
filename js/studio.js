/**
 * Pompompurin 16x16 Pixel Art Studio ("Draw Your Own Purin!")
 * Exposes `window.PixelStudio` with init(), loadTemplate(name), exportPNG(), getDataURL().
 */
(function () {
  'use strict';

  const GRID_SIZE = 16;
  const CELL_SIZE = 24; // 16 * 24 = 384px canvas
  const EXPORT_SIZE = 512; // 16 * 32 = 512px crisp PNG
  const MAX_UNDO = 30;
  const BACKGROUND_COLOR = '#FAF4E1';
  const AUDIO_THROTTLE_MS = 55;

  const PALETTE = [
    { hex: '#4B2117', name: 'Cocoa Outline' },
    { hex: '#FFF099', name: 'Butter Yellow' },
    { hex: '#F5C761', name: 'Honey Shade' },
    { hex: '#FFF9C8', name: 'Cream Highlight' },
    { hex: '#A65D3B', name: 'Caramel Beret' },
    { hex: '#C97E56', name: 'Light Caramel' },
    { hex: '#F7A9BC', name: 'Strawberry Pink' },
    { hex: '#E64855', name: 'Cherry Red' },
    { hex: '#FFFFFF', name: 'Cream White' },
    { hex: '#FAF4E1', name: 'Paper Cream' },
    { hex: '#B6D7A8', name: 'Matcha Mint' },
    { hex: '#8AC4E8', name: 'Sky Blue' },
    { hex: '#C9B6E4', name: 'Lavender' },
    { hex: '#F5B841', name: 'Sparkle Gold' },
    { hex: '#D99B52', name: 'Muffin Fur' },
    { hex: '#231D33', name: 'Night Navy' },
  ];

  const TEMPLATE_CHAR_MAP = {
    '.': null,
    O: '#4B2117',
    Y: '#FFF099',
    H: '#F5C761',
    C: '#FFF9C8',
    B: '#A65D3B',
    L: '#C97E56',
    P: '#F7A9BC',
    R: '#E64855',
    W: '#FFFFFF',
    E: '#FAF4E1',
    M: '#B6D7A8',
    S: '#8AC4E8',
    V: '#C9B6E4',
    G: '#F5B841',
    F: '#D99B52',
    N: '#231D33',
  };

  const TEMPLATES = {
    purin: [
      '.......OO.......',
      '.....OOBBOO.....',
      '...OOBBLLBBOO...',
      '...OBBBBBBBBO...',
      '...OOOOOOOOOO...',
      '..OYYCCCCCCYYO..',
      '.OYYOYYYYYYOYYO.',
      'OHOYPYYYYYYPYOHO',
      'OHOYYOYOOYOYYOHO',
      'OHOYYYOYYOYYYOHO',
      '.OOYYYYYYYYYYOO.',
      '..OYYHHHHHHYYO..',
      '.OYYOYYYYYYOYYO.',
      '.OOHYYYYYYYYHOO.',
      '..OOOHHHHHHOOO..',
      '....OOOOOOOO....',
    ],
    pudding: [
      '................',
      '......OOOO......',
      '.....ORWRRO.....',
      '.....ORRRRO.....',
      '....OOBBBBOO....',
      '...OBBLLLLBBO...',
      '...OBBBBBBBBO...',
      '..OYBBYBBYBBYO..',
      '..OYYCYYYYCYYO..',
      '.OYYYYYYYYYYYYO.',
      '.OYYYCYYYYCYYYO.',
      '.OYYYYYYYYYYYYO.',
      'OOHHHHHHHHHHHHOO',
      'OWWWWWWWWWWWWWWO',
      '.OSSSSSSSSSSSSO.',
      '..OOOOOOOOOOOO..',
    ],
    heart: [
      '................',
      '..OOOO....OOOO..',
      '.OPPPPO..OPPPPO.',
      'OPWWPPPOOPPPPPRO',
      'OPWPPPPPPPPPPPRO',
      'OPWPPPPPPPPPPPRO',
      'OPPPPPPPPPPPPPRO',
      'OPPPPPPPPPPPPPRO',
      '.OPPPPPPPPPPPRO.',
      '..OPPPPPPPPPRO..',
      '...OPPPPPPPRO...',
      '....OPPPPPRO....',
      '.....OPPPPO.....',
      '......OPPO......',
      '.......OO.......',
      '................',
    ],
    muffin: [
      '................',
      '...OOO....OOO...',
      '..OFPFO..OFPFO..',
      '..OFFFFOOFFFFO..',
      '.OFFFFFFFFFFFFO.',
      '.OFFFFCCCCFFFFO.',
      'OFFFFCCCCCCFFFFO',
      'OFFFOCCCCCCOFFFO',
      'OFFPCCCWWCCCPFFO',
      'OFFFCCWOOWCCFFFO',
      '.OFFFFWWWWFFFFO.',
      '.OFFFWWWWWWFFFO.',
      '.OOWWWWWWWWWWOO.',
      '..OFWWWWWWWWFO..',
      '...OOWWWWWWOO...',
      '.....OOOOOO.....',
    ],
    blank: Array.from({ length: GRID_SIZE }, () => '.'.repeat(GRID_SIZE)),
  };

  function createEmptyGrid() {
    return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
  }

  function cloneGrid(grid) {
    return grid.map((row) => row.slice());
  }

  function parseTemplate(name) {
    const rows = TEMPLATES[name] || TEMPLATES.blank;
    return Array.from({ length: GRID_SIZE }, (_, r) => {
      const rowStr = rows[r] || '';
      return Array.from({ length: GRID_SIZE }, (__, c) => {
        const ch = rowStr[c] || '.';
        return TEMPLATE_CHAR_MAP[ch] ?? null;
      });
    });
  }

  function playStampSound() {
    try {
      window.PurinAudio?.playStamp?.();
    } catch (_) {
      // Ignore audio errors when context is unavailable
    }
  }

  function playPopSound() {
    try {
      window.PurinAudio?.playPop?.();
    } catch (_) {
      // Ignore audio errors when context is unavailable
    }
  }

  const state = {
    grid: createEmptyGrid(),
    currentColor: PALETTE[0].hex,
    currentTool: 'draw',
    showGrid: true,
    undoStack: [],
    isDrawing: false,
    strokeChanged: false,
    strokeSnapshot: null,
    lastCell: null,
    lastSoundTime: 0,
    initialized: false,
  };

  let els = {};

  function cacheElements() {
    els = {
      canvas: document.getElementById('studio-canvas'),
      palette: document.getElementById('studio-palette'),
      undoBtn: document.getElementById('studio-undo'),
      clearBtn: document.getElementById('studio-clear'),
      gridToggleBtn: document.getElementById('studio-grid-toggle'),
      downloadBtn: document.getElementById('studio-download'),
      saveGalleryBtn: document.getElementById('studio-save-gallery'),
      toolButtons: Array.from(document.querySelectorAll('[data-studio-tool]')),
      templateButtons: Array.from(document.querySelectorAll('[data-studio-template]')),
    };
  }

  function pushUndoSnapshot(snapshot) {
    const data = snapshot || cloneGrid(state.grid);
    state.undoStack.push(data);
    if (state.undoStack.length > MAX_UNDO) {
      state.undoStack.shift();
    }
    updateActionButtons();
  }

  function updateActionButtons() {
    if (els.undoBtn) {
      els.undoBtn.disabled = state.undoStack.length === 0;
    }
    if (els.gridToggleBtn) {
      els.gridToggleBtn.classList.toggle('active', state.showGrid);
      els.gridToggleBtn.setAttribute('aria-pressed', String(state.showGrid));
    }
  }

  function updatePaletteUI() {
    if (!els.palette) return;
    const buttons = els.palette.querySelectorAll('.swatch-btn');
    buttons.forEach((btn) => {
      const isSelected =
        (btn.dataset.color || '').toUpperCase() === state.currentColor.toUpperCase();
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function updateToolUI() {
    els.toolButtons.forEach((btn) => {
      const isSelected = btn.dataset.studioTool === state.currentTool;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
    if (els.canvas) {
      els.canvas.dataset.tool = state.currentTool;
    }
  }

  function updateTemplateUI(activeName) {
    els.templateButtons.forEach((btn) => {
      const isSelected = btn.dataset.studioTemplate === activeName;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function renderPalette() {
    if (!els.palette) return;
    els.palette.innerHTML = '';
    const fragment = document.createDocumentFragment();

    PALETTE.forEach((swatch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      btn.dataset.color = swatch.hex;
      btn.title = `${swatch.name} (${swatch.hex})`;
      btn.setAttribute('aria-label', `${swatch.name} ${swatch.hex}`);
      btn.style.backgroundColor = swatch.hex;

      btn.addEventListener('click', () => {
        state.currentColor = swatch.hex;
        if (state.currentTool === 'erase' || state.currentTool === 'eyedropper') {
          state.currentTool = 'draw';
          updateToolUI();
        }
        updatePaletteUI();
      });

      fragment.appendChild(btn);
    });

    els.palette.appendChild(fragment);
    updatePaletteUI();
  }

  function renderCanvas() {
    const canvas = els.canvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = GRID_SIZE * CELL_SIZE;
    const height = GRID_SIZE * CELL_SIZE;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    ctx.clearRect(0, 0, width, height);

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const x = c * CELL_SIZE;
        const y = r * CELL_SIZE;
        const color = state.grid[r][c];

        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
        } else {
          // Subtle warm checkerboard so Paper Cream & Cream White remain distinguishable
          ctx.fillStyle = (r + c) % 2 === 0 ? '#FFFDF5' : '#F4ECD6';
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
        }
      }
    }

    if (state.showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(75, 33, 23, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < GRID_SIZE; i++) {
        const pos = i * CELL_SIZE + 0.5;
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, height);
        ctx.moveTo(0, pos);
        ctx.lineTo(width, pos);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  function getCellFromClientPoint(clientX, clientY) {
    const canvas = els.canvas;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const col = Math.floor(x / CELL_SIZE);
    const row = Math.floor(y / CELL_SIZE);

    if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) {
      return null;
    }
    return { row, col };
  }

  function paintCell(row, col, colorValue) {
    if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) return false;
    if (state.grid[row][col] === colorValue) return false;
    state.grid[row][col] = colorValue;
    return true;
  }

  function paintLine(fromCell, toCell, colorValue) {
    let x0 = fromCell.col;
    let y0 = fromCell.row;
    const x1 = toCell.col;
    const y1 = toCell.row;

    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let changed = false;

    while (true) {
      if (paintCell(y0, x0, colorValue)) {
        changed = true;
      }
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        x0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        y0 += sy;
      }
    }
    return changed;
  }

  function floodFill(startRow, startCol, replacementColor) {
    const targetColor = state.grid[startRow][startCol];
    if (targetColor === replacementColor) return false;

    pushUndoSnapshot();

    const queue = [[startRow, startCol]];
    const visited = new Uint8Array(GRID_SIZE * GRID_SIZE);
    visited[startRow * GRID_SIZE + startCol] = 1;
    let head = 0;

    while (head < queue.length) {
      const [r, c] = queue[head++];
      state.grid[r][c] = replacementColor;

      const neighbors = [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1],
      ];

      for (let i = 0; i < neighbors.length; i++) {
        const nr = neighbors[i][0];
        const nc = neighbors[i][1];
        if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE) continue;
        const idx = nr * GRID_SIZE + nc;
        if (visited[idx]) continue;
        if (state.grid[nr][nc] === targetColor) {
          visited[idx] = 1;
          queue.push([nr, nc]);
        }
      }
    }

    return true;
  }

  function triggerThrottledStamp(force) {
    const now = Date.now();
    if (force || now - state.lastSoundTime >= AUDIO_THROTTLE_MS) {
      state.lastSoundTime = now;
      playStampSound();
    }
  }

  function handlePointerDown(clientX, clientY) {
    const cell = getCellFromClientPoint(clientX, clientY);
    if (!cell) return;

    if (state.currentTool === 'eyedropper') {
      const picked = state.grid[cell.row][cell.col];
      if (picked) {
        state.currentColor = picked;
        updatePaletteUI();
      }
      state.currentTool = 'draw';
      updateToolUI();
      playPopSound();
      return;
    }

    if (state.currentTool === 'fill') {
      if (floodFill(cell.row, cell.col, state.currentColor)) {
        updateTemplateUI('');
        renderCanvas();
        triggerThrottledStamp(true);
      }
      return;
    }

    // draw or erase stroke
    state.isDrawing = true;
    state.strokeChanged = false;
    state.strokeSnapshot = cloneGrid(state.grid);
    state.lastCell = cell;

    const targetColor = state.currentTool === 'erase' ? null : state.currentColor;
    if (paintCell(cell.row, cell.col, targetColor)) {
      state.strokeChanged = true;
      updateTemplateUI('');
      renderCanvas();
      triggerThrottledStamp(true);
    }
  }

  function handlePointerMove(clientX, clientY) {
    if (!state.isDrawing) return;
    const cell = getCellFromClientPoint(clientX, clientY);
    if (!cell) return;

    const targetColor = state.currentTool === 'erase' ? null : state.currentColor;
    const fromCell = state.lastCell || cell;
    const changed = paintLine(fromCell, cell, targetColor);
    state.lastCell = cell;

    if (changed) {
      state.strokeChanged = true;
      updateTemplateUI('');
      renderCanvas();
      triggerThrottledStamp(false);
    }
  }

  function finishStroke() {
    if (!state.isDrawing) return;
    if (state.strokeChanged && state.strokeSnapshot) {
      pushUndoSnapshot(state.strokeSnapshot);
    }
    state.isDrawing = false;
    state.strokeChanged = false;
    state.strokeSnapshot = null;
    state.lastCell = null;
  }

  function bindCanvasEvents() {
    const canvas = els.canvas;
    if (!canvas) return;

    canvas.style.touchAction = 'none';

    if (window.PointerEvent) {
      canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        if (typeof canvas.setPointerCapture === 'function') {
          try {
            canvas.setPointerCapture(e.pointerId);
          } catch (_) {
            // Ignore capture errors
          }
        }
        handlePointerDown(e.clientX, e.clientY);
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!state.isDrawing) return;
        e.preventDefault();
        handlePointerMove(e.clientX, e.clientY);
      });

      window.addEventListener('pointerup', finishStroke);
      window.addEventListener('pointercancel', finishStroke);
    } else {
      // Fallback for environments without PointerEvent
      canvas.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        handlePointerDown(e.clientX, e.clientY);
      });

      window.addEventListener('mousemove', (e) => {
        if (!state.isDrawing) return;
        handlePointerMove(e.clientX, e.clientY);
      });

      window.addEventListener('mouseup', finishStroke);

      canvas.addEventListener(
        'touchstart',
        (e) => {
          if (!e.touches || !e.touches.length) return;
          e.preventDefault();
          const touch = e.touches[0];
          handlePointerDown(touch.clientX, touch.clientY);
        },
        { passive: false }
      );

      canvas.addEventListener(
        'touchmove',
        (e) => {
          if (!state.isDrawing || !e.touches || !e.touches.length) return;
          e.preventDefault();
          const touch = e.touches[0];
          handlePointerMove(touch.clientX, touch.clientY);
        },
        { passive: false }
      );

      window.addEventListener('touchend', finishStroke);
      window.addEventListener('touchcancel', finishStroke);
    }
  }

  function undo() {
    if (!state.undoStack.length) return;
    state.grid = state.undoStack.pop();
    updateActionButtons();
    updateTemplateUI('');
    renderCanvas();
    playPopSound();
  }

  function clearGrid() {
    const hasAnyPixel = state.grid.some((row) => row.some((cell) => cell !== null));
    if (hasAnyPixel) {
      pushUndoSnapshot();
      state.grid = createEmptyGrid();
      updateTemplateUI('blank');
      renderCanvas();
    }
    playPopSound();
  }

  function toggleGrid() {
    state.showGrid = !state.showGrid;
    updateActionButtons();
    renderCanvas();
  }

  function getDataURL() {
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = EXPORT_SIZE;
    exportCanvas.height = EXPORT_SIZE;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return '';

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);

    const scale = EXPORT_SIZE / GRID_SIZE; // 32px per cell
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const color = state.grid[r][c];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(c * scale, r * scale, scale, scale);
      }
    }

    return exportCanvas.toDataURL('image/png');
  }

  function exportPNG() {
    const dataUrl = getDataURL();
    if (!dataUrl) return '';

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'my-pompompurin-pixel-art.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    playPopSound();
    return dataUrl;
  }

  function saveToGallery() {
    const dataUrl = getDataURL();
    if (!dataUrl) return;
    playPopSound();
    window.dispatchEvent(
      new CustomEvent('purin-studio-saved', {
        detail: { dataUrl },
      })
    );
  }

  function loadTemplate(name, options) {
    const opts = options || {};
    const key = Object.prototype.hasOwnProperty.call(TEMPLATES, name) ? name : 'purin';

    if (!opts.skipUndo && state.initialized) {
      pushUndoSnapshot();
    }

    state.grid = parseTemplate(key);
    updateTemplateUI(key);
    renderCanvas();

    if (!opts.silent) {
      playPopSound();
    }
  }

  function bindControls() {
    els.toolButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.studioTool;
        if (!tool) return;
        state.currentTool = tool;
        updateToolUI();
      });
    });

    els.templateButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = btn.dataset.studioTemplate;
        if (!tpl) return;
        loadTemplate(tpl);
      });
    });

    if (els.undoBtn) {
      els.undoBtn.addEventListener('click', undo);
    }
    if (els.clearBtn) {
      els.clearBtn.addEventListener('click', clearGrid);
    }
    if (els.gridToggleBtn) {
      els.gridToggleBtn.addEventListener('click', toggleGrid);
    }
    if (els.downloadBtn) {
      els.downloadBtn.addEventListener('click', exportPNG);
    }
    if (els.saveGalleryBtn) {
      els.saveGalleryBtn.addEventListener('click', saveToGallery);
    }

    document.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
      const activeTag = document.activeElement?.tagName;
      if (
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        document.activeElement?.isContentEditable
      ) {
        return;
      }
      const studioSection = els.canvas?.closest('section, .studio-section, #studio');
      if (studioSection && studioSection.contains(document.activeElement)) {
        e.preventDefault();
        undo();
      }
    });
  }

  function init() {
    cacheElements();
    if (!els.canvas) return;

    if (!state.initialized) {
      renderPalette();
      bindCanvasEvents();
      bindControls();
      state.initialized = true;
      loadTemplate('purin', { skipUndo: true, silent: true });
    } else {
      renderPalette();
      renderCanvas();
    }

    updateToolUI();
    updateActionButtons();
  }

  window.PixelStudio = {
    init,
    loadTemplate: (name) => loadTemplate(name),
    exportPNG,
    getDataURL,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
