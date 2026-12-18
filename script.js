(() => {
  'use strict';

  /* ========================================================================
     1. SOUNDTRACK PLAYER (AUTOPLAY + USER VOLUME/PAUSE CONTROLS)
     ======================================================================== */
  const TRACKS = [
    { title: 'Cornelia Street', src: 'audio/cornelia_street.mp3' },
    { title: 'Enchanted', src: 'audio/enchanted.mp3' },
    { title: 'You Are In Love', src: 'audio/you_are_in_love.mp3' },
    { title: 'invisible string', src: 'audio/invisible_string.mp3' },
    { title: 'Long Live', src: 'audio/long_live.mp3' },
    { title: 'Mine', src: 'audio/mine.mp3' },
    { title: 'Lover', src: 'audio/lover.mp3' }
  ];

  const audio = document.getElementById('bgAudio');
  const audioDock = document.querySelector('.audio-dock');
  const playToggleBtn = document.getElementById('playToggleBtn');
  const nextTrackBtn = document.getElementById('nextTrackBtn');
  const volumeSlider = document.getElementById('volumeSlider');
  const heroPlayBtn = document.getElementById('heroPlayBtn');
  const playBtnIcon = document.getElementById('playBtnIcon');
  const audioTrackLabel = document.getElementById('audioTrackLabel');
  const trackPickerBtn = document.getElementById('trackPickerBtn');
  const trackDialog = document.getElementById('trackDialog');
  const closeTrackDialogBtn = document.getElementById('closeTrackDialogBtn');
  const trackItems = Array.from(document.querySelectorAll('.track-item'));

  let currentTrackIndex = 0;
  let userPaused = false;
  let cleanupUnlock = () => {};

  audio.volume = Number.parseFloat(volumeSlider.value) || 0.75;

  function syncAudioUI(isPlaying, awaitingGesture = false) {
    audioDock.classList.toggle('is-playing', isPlaying);
    playBtnIcon.textContent = isPlaying ? '⏸' : '▶';
    const currentTitle = TRACKS[currentTrackIndex].title;
    if (isPlaying) {
      audioTrackLabel.textContent = `Playing "${currentTitle}"`;
    } else if (awaitingGesture) {
      audioTrackLabel.textContent = `Tap anywhere · ${currentTitle}`;
    } else {
      audioTrackLabel.textContent = `Play "${currentTitle}"`;
    }
    playToggleBtn.setAttribute(
      'aria-label',
      isPlaying ? `Pause ${currentTitle}` : `Play ${currentTitle}`
    );
    heroPlayBtn.textContent = isPlaying
      ? `Listening: ${currentTitle} ⏸`
      : 'Listen while you read ♫';
  }

  function selectTrack(index, shouldPlay = true) {
    currentTrackIndex = ((index % TRACKS.length) + TRACKS.length) % TRACKS.length;
    const track = TRACKS[currentTrackIndex];
    audio.src = track.src;
    audio.load();

    trackItems.forEach((btn, i) => {
      btn.classList.toggle('active', i === currentTrackIndex);
    });

    if (shouldPlay) {
      userPaused = false;
      cleanupUnlock();
      audio.play()
        .then(() => syncAudioUI(true))
        .catch(() => syncAudioUI(false, true));
    } else {
      syncAudioUI(false);
    }
  }

  function togglePlayback() {
    if (audio.paused) {
      userPaused = false;
      cleanupUnlock();
      audio.play()
        .then(() => syncAudioUI(true))
        .catch(() => syncAudioUI(false));
    } else {
      userPaused = true;
      cleanupUnlock();
      audio.pause();
      syncAudioUI(false);
    }
  }

  function setupAutoplay() {
    audio.play()
      .then(() => {
        syncAudioUI(true);
      })
      .catch(() => {
        syncAudioUI(false, true);
        const isDedicatedAudioControl = (target) => (
          playToggleBtn.contains(target) ||
          heroPlayBtn.contains(target) ||
          nextTrackBtn.contains(target)
        );
        const unlockOnGesture = (event) => {
          if (userPaused || isDedicatedAudioControl(event.target)) {
            return;
          }
          audio.play()
            .then(() => {
              syncAudioUI(true);
              cleanupUnlock();
            })
            .catch(() => {});
        };
        cleanupUnlock = () => {
          document.removeEventListener('pointerdown', unlockOnGesture, true);
          document.removeEventListener('keydown', unlockOnGesture, true);
          document.removeEventListener('touchstart', unlockOnGesture, true);
        };
        document.addEventListener('pointerdown', unlockOnGesture, true);
        document.addEventListener('keydown', unlockOnGesture, true);
        document.addEventListener('touchstart', unlockOnGesture, true);
      });
  }

  volumeSlider.addEventListener('input', () => {
    audio.volume = Number.parseFloat(volumeSlider.value);
  });

  playToggleBtn.addEventListener('click', togglePlayback);
  nextTrackBtn.addEventListener('click', () => selectTrack(currentTrackIndex + 1, true));
  heroPlayBtn.addEventListener('click', togglePlayback);
  trackPickerBtn.addEventListener('click', () => trackDialog.showModal());
  closeTrackDialogBtn.addEventListener('click', () => trackDialog.close());

  trackItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number.parseInt(btn.dataset.index, 10);
      if (!Number.isNaN(idx)) {
        selectTrack(idx, true);
        trackDialog.close();
      }
    });
  });

  audio.addEventListener('ended', () => {
    selectTrack(currentTrackIndex + 1, true);
  });

  setupAutoplay();

  /* ========================================================================
     2. PHOTO LIGHTBOX (NATIVE MODAL DIALOG)
     ======================================================================== */
  const photoTriggers = Array.from(document.querySelectorAll('.photo-trigger'));
  const lightboxDialog = document.getElementById('lightboxDialog');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');
  const prevPhotoBtn = document.getElementById('prevPhotoBtn');
  const nextPhotoBtn = document.getElementById('nextPhotoBtn');

  let activePhotoIndex = 0;

  function renderLightboxPhoto(index) {
    activePhotoIndex = ((index % photoTriggers.length) + photoTriggers.length) % photoTriggers.length;
    const trigger = photoTriggers[activePhotoIndex];
    const imgEl = trigger.querySelector('img');
    lightboxImg.src = trigger.dataset.lightboxSrc || imgEl.src;
    lightboxImg.alt = imgEl.alt;
    lightboxCaption.textContent = trigger.dataset.lightboxCaption || '';
  }

  photoTriggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => {
      renderLightboxPhoto(index);
      lightboxDialog.showModal();
    });
  });

  closeLightboxBtn.addEventListener('click', () => lightboxDialog.close());
  prevPhotoBtn.addEventListener('click', () => renderLightboxPhoto(activePhotoIndex - 1));
  nextPhotoBtn.addEventListener('click', () => renderLightboxPhoto(activePhotoIndex + 1));

  lightboxDialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      renderLightboxPhoto(activePhotoIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      renderLightboxPhoto(activePhotoIndex + 1);
    }
  });

  /* ========================================================================
     3. QUEEN'S DECREE / RESPONSE ACTIONS
     ======================================================================== */
  const decreeButtons = Array.from(document.querySelectorAll('.decree-btn'));
  const decreeResponse = document.getElementById('decreeResponse');
  const responseHeading = document.getElementById('responseHeading');
  const responseBody = document.getElementById('responseBody');
  const copyReplyBtn = document.getElementById('copyReplyBtn');
  const copyStatus = document.getElementById('copyStatus');

  const openDecreeDialogBtn = document.getElementById('openDecreeDialogBtn');
  const decreeDialog = document.getElementById('decreeDialog');
  const closeDecreeDialogBtn = document.getElementById('closeDecreeDialogBtn');
  const cancelDecreeBtn = document.getElementById('cancelDecreeBtn');
  const customDecreeForm = document.getElementById('customDecreeForm');
  const queenNoteInput = document.getElementById('queenNoteInput');

  const DECREES = {
    talk: {
      heading: 'I’ll be waiting by my phone tonight.',
      body: 'Thank you for not closing the door without hearing my heart. Call or text whenever you are ready — no pressure, just honesty.',
      copyText: 'Hey, I saw what you made. Let’s talk tonight.'
    },
    task: {
      heading: 'Name your condition, My Queen.',
      body: 'Tell me whatever would make you feel valued, heard, or happy again — whether I need to apologize properly or prove myself in person, I am ready.',
      copyText: 'I read your page. Here is what I want you to do first: '
    },
    time: {
      heading: 'Take all the quiet space you need.',
      body: 'I won’t rush you. Just please keep our good memories close while you think — I’m right here whenever you decide.',
      copyText: 'I saw everything you wrote. Give me a little time to think, okay?'
    }
  };

  let currentCopyText = '';

  function showDecreeResponse(heading, body, copyText) {
    responseHeading.textContent = heading;
    responseBody.textContent = body;
    currentCopyText = copyText;
    copyStatus.textContent = '';
    decreeResponse.hidden = false;
    decreeResponse.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  decreeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.decree;
      const preset = DECREES[key];
      if (!preset) return;

      decreeButtons.forEach((other) => {
        other.setAttribute('aria-pressed', String(other === btn));
      });

      showDecreeResponse(preset.heading, preset.body, preset.copyText);
    });
  });

  openDecreeDialogBtn.addEventListener('click', () => {
    decreeDialog.showModal();
  });
  closeDecreeDialogBtn.addEventListener('click', () => decreeDialog.close());
  cancelDecreeBtn.addEventListener('click', () => decreeDialog.close());

  customDecreeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const note = queenNoteInput.value.trim();
    if (!note) return;

    decreeButtons.forEach((btn) => btn.setAttribute('aria-pressed', 'false'));
    showDecreeResponse(
      'Your command is received, My Queen.',
      `“${note}” — Consider it promised. Click below to copy your message and send it straight to me.`,
      `My decree for you: ${note}`
    );
    decreeDialog.close();
  });

  copyReplyBtn.addEventListener('click', async () => {
    if (!currentCopyText) return;
    try {
      await navigator.clipboard.writeText(currentCopyText);
      copyStatus.textContent = 'Copied — ready to paste and send.';
    } catch {
      const helper = document.createElement('textarea');
      helper.value = currentCopyText;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      helper.remove();
      copyStatus.textContent = 'Copied — ready to paste and send.';
    }
  });

  /* ========================================================================
     4. LIGHT-DISMISS FALLBACK FOR BROWSERS WITHOUT <dialog closedby>
     ======================================================================== */
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (event, dialog) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (event) => {
        pressedOutside = isOutside(event, dialog);
      });
      dialog.addEventListener('pointerup', (event) => {
        if (pressedOutside && isOutside(event, dialog)) {
          dialog.close();
        }
      });
    });
  }

  /* ========================================================================
     5. SCROLL REVEAL FALLBACK FOR BROWSERS WITHOUT VIEW TIMELINES
     ======================================================================== */
  const supportsViewTimeline = CSS.supports(
    '(animation-timeline: view()) and (animation-range: entry)'
  );
  const allowsMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  if (!supportsViewTimeline && allowsMotion && 'IntersectionObserver' in window) {
    const cards = document.querySelectorAll('.reveal-card');
    cards.forEach((card) => card.classList.add('js-reveal-init'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    cards.forEach((card) => observer.observe(card));
  }
})();
