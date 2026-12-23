/* ==========================================================================
   Freehand & Pixel-Brush Drawing Place (window.DrawPad)
   Lets visitors sketch freely on a cozy Pompompurin sketchbook canvas,
   download PNGs, and save drawings straight into the Gallery with caption & date.
   ========================================================================== */
(() => {
  'use strict';

  const CANVAS_W = 540;
  const CANVAS_H = 420;
  const PAPER_BG = '#FFFDF5';
  const MAX_UNDO = 25;

  const PALETTE = [
    { hex: '#4B2117', name: 'Cocoa Outline' },
    { hex: '#231D33', name: 'Night Ink' },
    { hex: '#FFF099', name: 'Butter Yellow' },
    { hex: '#F5C761', name: 'Honey Gold' },
    { hex: '#A65D3B', name: 'Caramel Beret' },
    { hex: '#C97E56', name: 'Warm Caramel' },
    { hex: '#F7A9BC', name: 'Strawberry Pink' },
    { hex: '#E64855', name: 'Cherry Red' },
    { hex: '#8AC4E8', name: 'Eli Sky Blue' },
    { hex: '#2C5AA0', name: 'Deep Blue' },
    { hex: '#B6D7A8', name: 'Matcha Mint' },
    { hex: '#C9B6E4', name: 'Lavender' },
    { hex: '#FFBE86', name: 'Peach' },
    { hex: '#FFFFFF', name: 'Cream White' }
  ];

  const state = {
    initialized: false,
    canvas: null,
    ctx: null,
    tool: 'brush', // 'brush' | 'pixel' | 'eraser'
    color: '#4B2117',
    size: 8,
    drawing: false,
    lastPt: null,
    undoStack: [],
    lastSound: 0
  };

  function getPoint(e) {
    const rect = state.canvas.getBoundingClientRect();
    const scaleX = state.canvas.width / rect.width;
    const scaleY = state.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function pushUndo() {
    if (!state.ctx) return;
    try {
      const snap = state.ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
      state.undoStack.push(snap);
      if (state.undoStack.length > MAX_UNDO) state.undoStack.shift();
    } catch (_) {}
  }

  function fillPaper() {
    state.ctx.fillStyle = PAPER_BG;
    state.ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  function drawDot(x, y) {
    const ctx = state.ctx;
    const drawColor = state.tool === 'eraser' ? PAPER_BG : state.color;

    if (state.tool === 'pixel') {
      const step = Math.max(4, Math.round(state.size));
      const gx = Math.floor(x / step) * step;
      const gy = Math.floor(y / step) * step;
      ctx.fillStyle = drawColor;
      ctx.fillRect(gx, gy, step, step);
      return;
    }

    ctx.fillStyle = drawColor;
    ctx.beginPath();
    ctx.arc(x, y, state.size / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSegment(p1, p2) {
    const ctx = state.ctx;
    const drawColor = state.tool === 'eraser' ? PAPER_BG : state.color;

    if (state.tool === 'pixel') {
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const steps = Math.max(1, Math.ceil(dist / Math.max(2, state.size * 0.45)));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        drawDot(p1.x + (p2.x - p1.x) * t, p1.y + (p2.y - p1.y) * t);
      }
      return;
    }

    ctx.strokeStyle = drawColor;
    ctx.lineWidth = state.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }

  function playSoftTick() {
    const now = performance.now();
    if (now - state.lastSound > 75) {
      state.lastSound = now;
      window.PurinAudio?.playStamp?.();
    }
  }

  function undo() {
    if (state.undoStack.length === 0) return;
    const prev = state.undoStack.pop();
    state.ctx.putImageData(prev, 0, 0);
    window.PurinAudio?.playPop?.();
  }

  function clear() {
    pushUndo();
    fillPaper();
    window.PurinAudio?.playPop?.();
  }

  function getDataURL() {
    return state.canvas ? state.canvas.toDataURL('image/png') : '';
  }

  function exportPNG() {
    const url = getDataURL();
    if (!url) return;
    const link = document.createElement('a');
    link.download = 'pompompurin-drawing.png';
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.PurinAudio?.playPop?.();
  }

  function saveToGallery() {
    const dataUrl = getDataURL();
    if (!dataUrl) return;
    const captionInput = document.getElementById('drawpad-caption');
    const caption = (captionInput?.value || '').trim() || 'my drawing';
    const dateStr = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).toLowerCase();

    window.dispatchEvent(
      new CustomEvent('purin-drawing-saved', {
        detail: {
          dataUrl,
          caption,
          date: dateStr,
          isPixel: state.tool === 'pixel'
        }
      })
    );
    if (captionInput) captionInput.value = '';
    window.PurinAudio?.playHappy?.();
  }

  function renderPalette() {
    const host = document.getElementById('drawpad-palette');
    if (!host) return;
    host.innerHTML = '';

    PALETTE.forEach((swatch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn' + (swatch.hex.toLowerCase() === state.color.toLowerCase() ? ' active' : '');
      btn.style.backgroundColor = swatch.hex;
      btn.title = swatch.name;
      btn.setAttribute('aria-label', swatch.name);
      btn.addEventListener('click', () => {
        state.color = swatch.hex;
        if (state.tool === 'eraser') {
          state.tool = 'brush';
          updateToolUI();
        }
        const customInput = document.getElementById('drawpad-custom-color');
        if (customInput) customInput.value = swatch.hex;
        updatePaletteUI();
        window.PurinAudio?.playClick?.();
      });
      host.appendChild(btn);
    });
  }

  function updatePaletteUI() {
    document.querySelectorAll('#drawpad-palette .swatch-btn').forEach((btn) => {
      const rgbMatches = btn.title && PALETTE.find((p) => p.name === btn.title)?.hex.toLowerCase() === state.color.toLowerCase();
      btn.classList.toggle('active', Boolean(rgbMatches));
    });
  }

  function updateToolUI() {
    document.querySelectorAll('[data-drawpad-tool]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.drawpadTool === state.tool);
    });
  }

  function init() {
    if (state.initialized) return;
    const canvas = document.getElementById('drawpad-canvas');
    if (!canvas) return;

    state.canvas = canvas;
    state.ctx = canvas.getContext('2d');
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    fillPaper();

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture?.(e.pointerId);
      pushUndo();
      state.drawing = true;
      const pt = getPoint(e);
      state.lastPt = pt;
      drawDot(pt.x, pt.y);
      playSoftTick();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!state.drawing) return;
      e.preventDefault();
      const pt = getPoint(e);
      drawSegment(state.lastPt || pt, pt);
      state.lastPt = pt;
      playSoftTick();
    });

    const stopDrawing = () => {
      state.drawing = false;
      state.lastPt = null;
    };
    canvas.addEventListener('pointerup', stopDrawing);
    canvas.addEventListener('pointercancel', stopDrawing);
    canvas.addEventListener('pointerleave', stopDrawing);

    document.querySelectorAll('[data-drawpad-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tool = btn.dataset.drawpadTool || 'brush';
        updateToolUI();
        window.PurinAudio?.playClick?.();
      });
    });

    const sizeSlider = document.getElementById('drawpad-size');
    const sizeVal = document.getElementById('drawpad-size-val');
    sizeSlider?.addEventListener('input', () => {
      state.size = Number(sizeSlider.value) || 8;
      if (sizeVal) sizeVal.textContent = `${state.size}px`;
    });

    const customColor = document.getElementById('drawpad-custom-color');
    customColor?.addEventListener('input', () => {
      state.color = customColor.value;
      if (state.tool === 'eraser') {
        state.tool = 'brush';
        updateToolUI();
      }
      updatePaletteUI();
    });

    document.getElementById('drawpad-undo')?.addEventListener('click', undo);
    document.getElementById('drawpad-clear')?.addEventListener('click', clear);
    document.getElementById('drawpad-download')?.addEventListener('click', exportPNG);
    document.getElementById('drawpad-save-gallery')?.addEventListener('click', saveToGallery);

    renderPalette();
    updateToolUI();
    state.initialized = true;
  }

  window.DrawPad = {
    init,
    undo,
    clear,
    exportPNG,
    getDataURL
  };
})();
