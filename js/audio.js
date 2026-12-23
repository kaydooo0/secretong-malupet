(function (global) {
  'use strict';

  var MASTER_VOLUME = 0.21;
  var BGM_BPM = 112;
  var STEP_SECONDS = 60 / BGM_BPM / 2; // Eighth-note step in 3/4 waltz time (~0.2679s)
  var LOOKAHEAD_SECONDS = 0.16;
  var SCHEDULER_INTERVAL_MS = 45;

  var ctx = null;
  var masterGain = null;
  var warmFilter = null;
  var bgmBus = null;

  var muted = false;
  var bgmPlaying = false;
  var bgmTimerId = null;
  var bgmNextNoteTime = 0;
  var bgmStepIndex = 0;

  // Note frequencies (Hz) for cozy C-major / F-major / G7 café palette
  var NOTE = {
    G2: 98.00,
    A2: 110.00,
    B2: 123.47,
    C3: 130.81,
    D3: 146.83,
    E3: 164.81,
    F3: 174.61,
    G3: 196.00,
    A3: 220.00,
    B3: 246.94,
    C4: 261.63,
    D4: 293.66,
    Eb4: 311.13,
    E4: 329.63,
    F4: 349.23,
    Fs4: 369.99,
    G4: 392.00,
    A4: 440.00,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33,
    Eb5: 622.25,
    E5: 659.25,
    F5: 698.46,
    Fs5: 739.99,
    G5: 783.99,
    A5: 880.00,
    B5: 987.77,
    C6: 1046.50,
    D6: 1174.66,
    E6: 1318.51,
    F6: 1396.91,
    G6: 1567.98,
    A6: 1760.00
  };

  // 16-bar 3/4 cozy café waltz (96 eighth-note steps: 6 steps per bar)
  // Progression: C | C | F | G7 | C | F | G7 | C | F | C | Dm7 | G7 | C | F | G7 | C
  var BGM_MELODY = [
    // Bar 1 (C): E5 - G5 - C6 - G5
    NOTE.E5, 0, NOTE.G5, 0, NOTE.C6, NOTE.G5,
    // Bar 2 (C): E5 - D5 - C5 - E5
    NOTE.E5, 0, NOTE.D5, 0, NOTE.C5, NOTE.E5,
    // Bar 3 (F): F5 - A5 - G5 - F5
    NOTE.F5, 0, NOTE.A5, 0, NOTE.G5, NOTE.F5,
    // Bar 4 (G7): D5 - - - G5 -
    NOTE.D5, 0, 0, 0, NOTE.G5, 0,

    // Bar 5 (C): E5 - G5 - C6 - A5
    NOTE.E5, 0, NOTE.G5, 0, NOTE.C6, NOTE.A5,
    // Bar 6 (F): F5 - A5 - C6 - A5
    NOTE.F5, 0, NOTE.A5, 0, NOTE.C6, NOTE.A5,
    // Bar 7 (G7): G5 - F5 - D5 - B4
    NOTE.G5, 0, NOTE.F5, 0, NOTE.D5, NOTE.B4,
    // Bar 8 (C): C5 - - - - -
    NOTE.C5, 0, 0, 0, 0, 0,

    // Bar 9 (F): A5 - - - F5 -
    NOTE.A5, 0, 0, 0, NOTE.F5, NOTE.A5,
    // Bar 10 (C): G5 - - - E5 -
    NOTE.G5, 0, 0, 0, NOTE.E5, NOTE.G5,
    // Bar 11 (Dm7): F5 - E5 - D5 - C5
    NOTE.F5, 0, NOTE.E5, 0, NOTE.D5, NOTE.C5,
    // Bar 12 (G7): D5 - - - G5 -
    NOTE.D5, 0, 0, 0, NOTE.G5, 0,

    // Bar 13 (C): E5 - G5 - C6 - G5
    NOTE.E5, 0, NOTE.G5, 0, NOTE.C6, NOTE.G5,
    // Bar 14 (F): A5 - F5 - D5 - F5
    NOTE.A5, 0, NOTE.F5, 0, NOTE.D5, NOTE.F5,
    // Bar 15 (G7): E5 - D5 - B4 - D5
    NOTE.E5, 0, NOTE.D5, 0, NOTE.B4, NOTE.D5,
    // Bar 16 (C): C5 - - - - -
    NOTE.C5, 0, 0, 0, 0, 0
  ];

  // Gentle waltz "oom-pah-pah" triangle bassline (root on beat 1, chord tones on beats 2 & 3)
  var BGM_BASS = [
    // Bar 1 (C)
    NOTE.C3, 0, NOTE.G3, 0, NOTE.E3, 0,
    // Bar 2 (C)
    NOTE.C3, 0, NOTE.G3, 0, NOTE.E3, 0,
    // Bar 3 (F)
    NOTE.F3, 0, NOTE.C4, 0, NOTE.A3, 0,
    // Bar 4 (G7)
    NOTE.G2, 0, NOTE.D3, 0, NOTE.F3, 0,

    // Bar 5 (C)
    NOTE.C3, 0, NOTE.G3, 0, NOTE.E3, 0,
    // Bar 6 (F)
    NOTE.F3, 0, NOTE.C4, 0, NOTE.A3, 0,
    // Bar 7 (G7)
    NOTE.G2, 0, NOTE.D3, 0, NOTE.F3, 0,
    // Bar 8 (C)
    NOTE.C3, 0, NOTE.G3, 0, NOTE.E3, 0,

    // Bar 9 (F)
    NOTE.F3, 0, NOTE.C4, 0, NOTE.A3, 0,
    // Bar 10 (C)
    NOTE.C3, 0, NOTE.G3, 0, NOTE.E3, 0,
    // Bar 11 (Dm7)
    NOTE.D3, 0, NOTE.A3, 0, NOTE.F3, 0,
    // Bar 12 (G7)
    NOTE.G2, 0, NOTE.D3, 0, NOTE.F3, 0,

    // Bar 13 (C)
    NOTE.C3, 0, NOTE.G3, 0, NOTE.E3, 0,
    // Bar 14 (F)
    NOTE.F3, 0, NOTE.C4, 0, NOTE.A3, 0,
    // Bar 15 (G7)
    NOTE.G2, 0, NOTE.D3, 0, NOTE.F3, 0,
    // Bar 16 (C)
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0
  ];

  // Twinkling high café bell accents
  var BGM_TWINKLE = [
    // Bar 1-4
    0, 0, 0, NOTE.E6, 0, 0,
    0, 0, 0, 0, 0, NOTE.G6,
    0, 0, 0, NOTE.C6, 0, 0,
    0, 0, NOTE.F6, 0, 0, NOTE.D6,
    // Bar 5-8
    0, 0, 0, NOTE.E6, 0, 0,
    0, 0, 0, NOTE.F6, 0, 0,
    0, 0, 0, NOTE.B5, 0, 0,
    0, NOTE.E6, 0, NOTE.G6, 0, 0,
    // Bar 9-12
    0, 0, NOTE.C6, 0, 0, 0,
    0, 0, NOTE.C6, 0, 0, 0,
    0, 0, 0, NOTE.A6, 0, 0,
    0, 0, NOTE.F6, 0, 0, NOTE.B5,
    // Bar 13-16
    0, 0, 0, NOTE.E6, 0, 0,
    0, 0, 0, NOTE.C6, 0, 0,
    0, 0, 0, NOTE.G6, 0, 0,
    0, NOTE.E6, 0, NOTE.G6, NOTE.C6, 0
  ];

  function getAudioContextClass() {
    try {
      return global.AudioContext || global.webkitAudioContext || null;
    } catch (_) {
      return null;
    }
  }

  function ensureContext() {
    try {
      if (!ctx) {
        var AudioCtx = getAudioContextClass();
        if (!AudioCtx) return null;

        ctx = new AudioCtx();

        warmFilter = ctx.createBiquadFilter();
        warmFilter.type = 'lowpass';
        warmFilter.frequency.setValueAtTime(3400, ctx.currentTime);
        warmFilter.Q.setValueAtTime(0.65, ctx.currentTime);

        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(muted ? 0 : MASTER_VOLUME, ctx.currentTime);

        warmFilter.connect(masterGain);
        masterGain.connect(ctx.destination);
      }

      if (ctx.state === 'suspended' && !muted) {
        var resumeResult = ctx.resume();
        if (resumeResult && typeof resumeResult.catch === 'function') {
          resumeResult.catch(function () {});
        }
      }

      return ctx;
    } catch (_) {
      return null;
    }
  }

  function getBgmBus() {
    if (!ensureContext()) return null;
    try {
      if (!bgmBus) {
        bgmBus = ctx.createGain();
        bgmBus.gain.setValueAtTime(0.55, ctx.currentTime);
        bgmBus.connect(warmFilter);
      }
      return bgmBus;
    } catch (_) {
      return null;
    }
  }

  function playTone(opts) {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;

      var dest = opts.dest || warmFilter;
      if (!dest) return;

      var now = audioCtx.currentTime;
      var start = opts.startTime !== undefined ? opts.startTime : now;
      var duration = Math.max(0.015, opts.duration || 0.1);
      var attack = Math.min(opts.attack !== undefined ? opts.attack : 0.008, duration * 0.4);
      var volume = Math.max(0.001, opts.volume !== undefined ? opts.volume : 0.25);
      var type = opts.type || 'triangle';

      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(opts.freq, start);

      if (opts.endFreq && opts.endFreq > 0) {
        if (opts.glide === 'linear') {
          osc.frequency.linearRampToValueAtTime(opts.endFreq, start + duration);
        } else {
          osc.frequency.exponentialRampToValueAtTime(opts.endFreq, start + duration);
        }
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + attack);

      if (opts.sustain && duration > attack + 0.02) {
        var releaseStart = start + duration * opts.sustain;
        gain.gain.setValueAtTime(volume, releaseStart);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      } else {
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      }

      osc.connect(gain);
      gain.connect(dest);

      osc.start(start);
      osc.stop(start + duration + 0.015);
    } catch (_) {
      // Safely ignore Web Audio errors in restricted environments
    }
  }

  function scheduleBgmStep(stepIndex, time) {
    try {
      if (!bgmPlaying || muted) return;
      var bus = getBgmBus();
      if (!bus) return;

      var idx = stepIndex % BGM_MELODY.length;
      var melodyFreq = BGM_MELODY[idx];
      var bassFreq = BGM_BASS[idx];
      var twinkleFreq = BGM_TWINKLE[idx];

      if (melodyFreq) {
        // Hold longer on steps followed by rests for a smooth singing café phrase
        var nextEmpty = BGM_MELODY[(idx + 1) % BGM_MELODY.length] === 0;
        var melDur = nextEmpty ? STEP_SECONDS * 1.75 : STEP_SECONDS * 0.88;

        playTone({
          freq: melodyFreq,
          type: 'square',
          startTime: time,
          duration: melDur,
          attack: 0.012,
          sustain: 0.45,
          volume: 0.14,
          dest: bus
        });

        // Subtle triangle doubling for warmth
        playTone({
          freq: melodyFreq,
          type: 'triangle',
          startTime: time,
          duration: melDur,
          attack: 0.012,
          sustain: 0.45,
          volume: 0.11,
          dest: bus
        });
      }

      if (bassFreq) {
        var isDownbeat = idx % 6 === 0;
        playTone({
          freq: bassFreq,
          type: 'triangle',
          startTime: time,
          duration: isDownbeat ? STEP_SECONDS * 1.6 : STEP_SECONDS * 1.1,
          attack: 0.01,
          sustain: 0.3,
          volume: isDownbeat ? 0.24 : 0.15,
          dest: bus
        });
      }

      if (twinkleFreq) {
        playTone({
          freq: twinkleFreq,
          type: 'sine',
          startTime: time + 0.01,
          duration: STEP_SECONDS * 1.25,
          attack: 0.006,
          volume: 0.085,
          dest: bus
        });
      }
    } catch (_) {
      // Ignore scheduling errors
    }
  }

  function runBgmScheduler() {
    try {
      if (!bgmPlaying || muted || !ctx) return;
      while (bgmNextNoteTime < ctx.currentTime + LOOKAHEAD_SECONDS) {
        scheduleBgmStep(bgmStepIndex, bgmNextNoteTime);
        bgmNextNoteTime += STEP_SECONDS;
        bgmStepIndex = (bgmStepIndex + 1) % BGM_MELODY.length;
      }
    } catch (_) {
      // Ignore scheduler errors
    }
  }

  function startBgm() {
    try {
      if (muted) return false;
      var audioCtx = ensureContext();
      if (!audioCtx) return false;

      if (bgmPlaying) return true;

      // Fresh BGM bus so previous fadeouts don't linger
      if (bgmBus) {
        try {
          bgmBus.disconnect();
        } catch (_) {}
        bgmBus = null;
      }
      getBgmBus();

      bgmPlaying = true;
      bgmStepIndex = 0;
      bgmNextNoteTime = audioCtx.currentTime + 0.04;

      runBgmScheduler();
      bgmTimerId = global.setInterval(runBgmScheduler, SCHEDULER_INTERVAL_MS);
      return true;
    } catch (_) {
      bgmPlaying = false;
      return false;
    }
  }

  function stopBgm() {
    try {
      bgmPlaying = false;
      if (bgmTimerId !== null) {
        global.clearInterval(bgmTimerId);
        bgmTimerId = null;
      }

      if (bgmBus && ctx) {
        var oldBus = bgmBus;
        bgmBus = null;
        var now = ctx.currentTime;
        oldBus.gain.cancelScheduledValues(now);
        oldBus.gain.setValueAtTime(Math.max(0.0001, oldBus.gain.value), now);
        oldBus.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        global.setTimeout(function () {
          try {
            oldBus.disconnect();
          } catch (_) {}
        }, 80);
      }
    } catch (_) {
      bgmPlaying = false;
    }
    return false;
  }

  function toggleBgm() {
    try {
      if (bgmPlaying) {
        stopBgm();
        return false;
      }
      return startBgm();
    } catch (_) {
      return bgmPlaying;
    }
  }

  function toggleMute() {
    try {
      muted = !muted;
      if (muted) {
        stopBgm();
        if (masterGain && ctx) {
          var now = ctx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setValueAtTime(0, now);
        }
        if (ctx && ctx.state === 'running' && typeof ctx.suspend === 'function') {
          var suspendRes = ctx.suspend();
          if (suspendRes && typeof suspendRes.catch === 'function') {
            suspendRes.catch(function () {});
          }
        }
      } else {
        var audioCtx = ensureContext();
        if (masterGain && audioCtx) {
          masterGain.gain.setValueAtTime(MASTER_VOLUME, audioCtx.currentTime);
        }
      }
    } catch (_) {
      // Ignore mute errors
    }
    return muted;
  }

  // --- Sound Effects ---

  // Soft cute pixel blip
  function playClick() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      playTone({
        freq: NOTE.C6,
        endFreq: NOTE.E6,
        type: 'triangle',
        startTime: t,
        duration: 0.05,
        attack: 0.004,
        volume: 0.24
      });
    } catch (_) {}
  }

  // Cheerful bubble pop
  function playPop() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      playTone({
        freq: 380,
        endFreq: 920,
        type: 'sine',
        startTime: t,
        duration: 0.08,
        attack: 0.005,
        volume: 0.28
      });
      playTone({
        freq: 1180,
        type: 'triangle',
        startTime: t + 0.04,
        duration: 0.055,
        attack: 0.004,
        volume: 0.14
      });
    } catch (_) {}
  }

  // 3-step munch-munch-yum rising chime
  function playEat() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;

      // Munch 1
      playTone({
        freq: NOTE.G4,
        endFreq: NOTE.C5,
        type: 'triangle',
        startTime: t,
        duration: 0.07,
        attack: 0.005,
        volume: 0.28
      });
      // Munch 2
      playTone({
        freq: NOTE.A4,
        endFreq: NOTE.D5,
        type: 'triangle',
        startTime: t + 0.11,
        duration: 0.07,
        attack: 0.005,
        volume: 0.28
      });
      // Yum! chime
      playTone({
        freq: NOTE.E5,
        type: 'square',
        startTime: t + 0.22,
        duration: 0.16,
        attack: 0.008,
        volume: 0.17
      });
      playTone({
        freq: NOTE.G5,
        type: 'triangle',
        startTime: t + 0.25,
        duration: 0.22,
        attack: 0.008,
        volume: 0.24
      });
    } catch (_) {}
  }

  // Joyful sparkling arpeggio
  function playHappy() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      var notes = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.B5, NOTE.C6, NOTE.E6];
      for (var i = 0; i < notes.length; i++) {
        var stepTime = t + i * 0.055;
        var isLast = i === notes.length - 1;
        playTone({
          freq: notes[i],
          type: i % 2 === 0 ? 'square' : 'triangle',
          startTime: stepTime,
          duration: isLast ? 0.26 : 0.11,
          attack: 0.006,
          volume: i % 2 === 0 ? 0.15 : 0.22
        });
      }
    } catch (_) {}
  }

  // Dreamy gentle descending lullaby notes
  function playSleep() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      var lullaby = [
        { freq: NOTE.E5, delay: 0.0, dur: 0.28 },
        { freq: NOTE.D5, delay: 0.22, dur: 0.28 },
        { freq: NOTE.C5, delay: 0.44, dur: 0.32 },
        { freq: NOTE.G4, delay: 0.68, dur: 0.48 }
      ];
      for (var i = 0; i < lullaby.length; i++) {
        playTone({
          freq: lullaby[i].freq,
          type: 'triangle',
          startTime: t + lullaby[i].delay,
          duration: lullaby[i].dur,
          attack: 0.035,
          sustain: 0.35,
          volume: 0.22
        });
      }
    } catch (_) {}
  }

  // Playful quirky discovery jingle
  function playShoe() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      var jingle = [
        { freq: NOTE.C5, delay: 0.0, dur: 0.075, type: 'square', vol: 0.16 },
        { freq: NOTE.Eb5, delay: 0.075, dur: 0.075, type: 'square', vol: 0.16 },
        { freq: NOTE.E5, delay: 0.15, dur: 0.08, type: 'triangle', vol: 0.24 },
        { freq: NOTE.G5, delay: 0.23, dur: 0.08, type: 'square', vol: 0.16 },
        { freq: NOTE.Fs5, delay: 0.31, dur: 0.07, type: 'triangle', vol: 0.22 },
        { freq: NOTE.C6, delay: 0.39, dur: 0.22, type: 'square', vol: 0.18 }
      ];
      for (var i = 0; i < jingle.length; i++) {
        playTone({
          freq: jingle[i].freq,
          type: jingle[i].type,
          startTime: t + jingle[i].delay,
          duration: jingle[i].dur,
          attack: 0.006,
          volume: jingle[i].vol
        });
      }
    } catch (_) {}
  }

  // Bright arcade coin / pudding catch chime
  function playCatch() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      playTone({
        freq: NOTE.B5,
        type: 'square',
        startTime: t,
        duration: 0.07,
        attack: 0.004,
        volume: 0.17
      });
      playTone({
        freq: NOTE.E6,
        type: 'square',
        startTime: t + 0.065,
        duration: 0.2,
        attack: 0.005,
        volume: 0.18
      });
      playTone({
        freq: NOTE.E6,
        type: 'triangle',
        startTime: t + 0.065,
        duration: 0.22,
        attack: 0.005,
        volume: 0.18
      });
    } catch (_) {}
  }

  // Sparkly 4-note golden power-up fanfare
  function playBonus() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      var fanfare = [
        { freq: NOTE.C5, delay: 0.0, dur: 0.09 },
        { freq: NOTE.E5, delay: 0.08, dur: 0.09 },
        { freq: NOTE.G5, delay: 0.16, dur: 0.09 },
        { freq: NOTE.C6, delay: 0.24, dur: 0.28 }
      ];
      for (var i = 0; i < fanfare.length; i++) {
        playTone({
          freq: fanfare[i].freq,
          type: 'square',
          startTime: t + fanfare[i].delay,
          duration: fanfare[i].dur,
          attack: 0.006,
          volume: 0.17
        });
        playTone({
          freq: fanfare[i].freq * 2,
          type: 'triangle',
          startTime: t + fanfare[i].delay + 0.01,
          duration: fanfare[i].dur * 0.85,
          attack: 0.006,
          volume: 0.09
        });
      }
    } catch (_) {}
  }

  // Gentle retro bonk (not harsh)
  function playMiss() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      playTone({
        freq: 250,
        endFreq: 120,
        type: 'triangle',
        startTime: t,
        duration: 0.16,
        attack: 0.008,
        volume: 0.3
      });
    } catch (_) {}
  }

  // Classic cute descending 8-bit cadence
  function playGameOver() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      var notes = [
        { freq: NOTE.G4, delay: 0.0, dur: 0.16 },
        { freq: NOTE.F4, delay: 0.16, dur: 0.16 },
        { freq: NOTE.E4, delay: 0.32, dur: 0.16 },
        { freq: NOTE.C4, delay: 0.48, dur: 0.42 }
      ];
      for (var i = 0; i < notes.length; i++) {
        playTone({
          freq: notes[i].freq,
          type: 'square',
          startTime: t + notes[i].delay,
          duration: notes[i].dur,
          attack: 0.01,
          sustain: 0.4,
          volume: 0.15
        });
        playTone({
          freq: notes[i].freq,
          type: 'triangle',
          startTime: t + notes[i].delay,
          duration: notes[i].dur,
          attack: 0.01,
          sustain: 0.4,
          volume: 0.18
        });
      }
    } catch (_) {}
  }

  // Subtle tiny tick for painting a pixel in the studio
  function playStamp() {
    try {
      if (muted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      playTone({
        freq: 920,
        endFreq: 680,
        type: 'triangle',
        startTime: t,
        duration: 0.026,
        attack: 0.002,
        volume: 0.16
      });
    } catch (_) {}
  }

  var PurinAudio = {
    get isMuted() {
      return muted;
    },
    get isBgmPlaying() {
      return bgmPlaying;
    },
    toggleMute: toggleMute,
    toggleBgm: toggleBgm,
    startBgm: startBgm,
    stopBgm: stopBgm,
    playClick: playClick,
    playPop: playPop,
    playEat: playEat,
    playHappy: playHappy,
    playSleep: playSleep,
    playShoe: playShoe,
    playCatch: playCatch,
    playBonus: playBonus,
    playMiss: playMiss,
    playGameOver: playGameOver,
    playStamp: playStamp
  };

  global.PurinAudio = PurinAudio;
})(window);
