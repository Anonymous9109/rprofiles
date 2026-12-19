(function (global) {
    const HUD_HIDE_DELAY = 2200;
    const SPEEDS = [1, 1.5, 2];

    function injectStyles() {
        if (document.getElementById('nv-video-player-styles')) return;
        const style = document.createElement('style');
        style.id = 'nv-video-player-styles';
        style.textContent = `
            .nv-video-wrap,
            .nv-video-wrap * {
                box-sizing: border-box;
            }
            .nv-video-wrap {
                --snap-pink: #ff3b7f;
                --snap-cyan: #2de2e6;
                --snap-glass: rgba(12, 14, 22, 0.72);
                --snap-border: rgba(255, 255, 255, 0.16);
                position: relative;
                display: flex;
                align-items: center;
                justify-content: center;
                max-width: 100%;
                border-radius: 12px;
                border: 1px solid var(--snap-border);
                margin-bottom: 6px;
                overflow: hidden;
                background: #06070b;
                cursor: pointer;
                user-select: none;
                -webkit-tap-highlight-color: transparent;
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
                font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            }
            .nv-video-wrap:focus-visible {
                outline: 2px solid var(--snap-cyan);
                outline-offset: 2px;
            }
            .nv-video-wrap .nv-video-el {
                display: block;
                width: 100%;
                max-width: 100%;
                max-height: 440px;
                min-height: 190px;
                object-fit: contain;
                border: none;
                border-radius: 0;
                margin: 0;
                padding: 0;
                background: #06070b;
                -webkit-tap-highlight-color: transparent;
            }
            /* Subtle Snapmatic vignette & scanline finish */
            .nv-video-wrap::after {
                content: "";
                position: absolute;
                inset: 0;
                pointer-events: none;
                z-index: 1;
                background:
                    radial-gradient(circle at center, transparent 58%, rgba(0, 0, 0, 0.48) 100%),
                    repeating-linear-gradient(
                        to bottom,
                        rgba(255, 255, 255, 0.025) 0px,
                        rgba(255, 255, 255, 0.025) 1px,
                        transparent 1px,
                        transparent 3px
                    );
                opacity: 0.7;
            }
            .nv-video-poster-black {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                background: #06070b;
                pointer-events: none;
                opacity: 1;
                visibility: visible;
                transition: opacity 0.22s ease;
                z-index: 2;
            }
            .nv-video-wrap.is-frame-ready .nv-video-poster-black {
                opacity: 0;
                visibility: hidden;
            }

            /* Viewfinder brackets */
            .nv-snap-brackets {
                position: absolute;
                inset: 10px;
                pointer-events: none;
                z-index: 3;
                opacity: 0.72;
                transition: opacity 0.2s ease, transform 0.2s ease;
            }
            .nv-video-wrap.is-playing:not(.show-hud) .nv-snap-brackets {
                opacity: 0.25;
            }
            .nv-snap-brackets i {
                position: absolute;
                width: 14px;
                height: 14px;
                border-color: rgba(255, 255, 255, 0.75);
                border-style: solid;
            }
            .nv-snap-brackets .tl { top: 0; left: 0; border-width: 2px 0 0 2px; }
            .nv-snap-brackets .tr { top: 0; right: 0; border-width: 2px 2px 0 0; }
            .nv-snap-brackets .bl { bottom: 0; left: 0; border-width: 0 0 2px 2px; }
            .nv-snap-brackets .br { bottom: 0; right: 0; border-width: 0 2px 2px 0; }

            /* Top Snapmatic header bar */
            .nv-snap-topbar {
                position: absolute;
                top: 12px;
                left: 12px;
                right: 12px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                z-index: 5;
                pointer-events: none;
                transition: opacity 0.2s ease, transform 0.2s ease;
            }
            .nv-video-wrap.is-playing:not(.show-hud) .nv-snap-topbar {
                opacity: 0;
                transform: translateY(-4px);
            }
            .nv-snap-badge {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 4px 9px;
                border-radius: 999px;
                background: var(--snap-glass);
                backdrop-filter: blur(8px);
                border: 1px solid rgba(255, 255, 255, 0.14);
                color: #f4f6ff;
                font-size: 10px;
                font-weight: 700;
                letter-spacing: 0.08em;
                text-transform: uppercase;
            }
            .nv-snap-dot {
                width: 7px;
                height: 7px;
                border-radius: 50%;
                background: var(--snap-cyan);
                box-shadow: 0 0 8px var(--snap-cyan);
            }
            .nv-video-wrap.is-playing .nv-snap-dot {
                background: var(--snap-pink);
                box-shadow: 0 0 10px var(--snap-pink);
                animation: nvPulse 1.2s ease-in-out infinite;
            }
            @keyframes nvPulse {
                0%, 100% { opacity: 1; transform: scale(1); }
                50% { opacity: 0.45; transform: scale(0.8); }
            }
            .nv-snap-actions {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                pointer-events: auto;
            }
            .nv-snap-chip-btn {
                height: 26px;
                padding: 0 8px;
                border-radius: 999px;
                border: 1px solid rgba(255, 255, 255, 0.16);
                background: var(--snap-glass);
                backdrop-filter: blur(8px);
                color: #fff;
                font-size: 10px;
                font-weight: 700;
                letter-spacing: 0.04em;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 4px;
                transition: background 0.15s ease, border-color 0.15s ease;
            }
            .nv-snap-chip-btn:hover {
                background: rgba(255, 59, 127, 0.28);
                border-color: rgba(255, 59, 127, 0.65);
            }

            /* Center play button */
            .nv-video-center-btn,
            .nv-video-play-overlay {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                margin: 0;
                padding: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                background: transparent;
                border: none;
                cursor: pointer;
                opacity: 1;
                visibility: visible;
                pointer-events: auto;
                transition: opacity 0.2s ease, visibility 0.2s ease;
                z-index: 4;
            }
            .nv-video-wrap.is-playing:not(.show-hud) .nv-video-center-btn,
            .nv-video-wrap.is-playing:not(.show-hud) .nv-video-play-overlay,
            .nv-video-wrap.is-playing:not(.show-hud) .nv-video-hud {
                opacity: 0;
                visibility: hidden;
                pointer-events: none;
            }
            .nv-video-play-badge {
                width: 58px;
                height: 58px;
                border-radius: 18px;
                background: rgba(12, 14, 22, 0.78);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.24);
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(45, 226, 230, 0.18);
                display: flex;
                align-items: center;
                justify-content: center;
                pointer-events: none;
                transition: transform 0.16s ease, border-color 0.16s ease, background 0.16s ease;
            }
            .nv-video-play-overlay:hover .nv-video-play-badge,
            .nv-video-center-btn:hover .nv-video-play-badge {
                transform: scale(1.07);
                border-color: var(--snap-pink);
                background: rgba(255, 59, 127, 0.24);
            }
            .nv-video-play-badge svg {
                width: 24px;
                height: 24px;
                fill: #ffffff;
                margin-left: 3px;
            }

            /* Bottom HUD */
            .nv-video-hud {
                position: absolute;
                left: 0;
                right: 0;
                bottom: 0;
                padding: 24px 12px 10px;
                background: linear-gradient(to top, rgba(6, 7, 11, 0.88), rgba(6, 7, 11, 0));
                display: flex;
                flex-direction: column;
                gap: 6px;
                opacity: 1;
                visibility: visible;
                pointer-events: auto;
                transition: opacity 0.2s ease, visibility 0.2s ease;
                z-index: 5;
            }
            .nv-video-timer-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                color: #f4f6ff;
                font-size: 11px;
                font-weight: 700;
                letter-spacing: 0.04em;
            }
            .nv-snap-frame-tag {
                color: var(--snap-cyan);
                font-size: 10px;
                opacity: 0.9;
            }
            .nv-video-progress-hit {
                position: relative;
                width: 100%;
                padding: 7px 0;
                cursor: pointer;
                touch-action: none;
            }
            .nv-video-progress-track {
                position: relative;
                width: 100%;
                height: 4px;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.24);
                overflow: hidden;
            }
            .nv-video-progress-fill {
                position: relative;
                width: 0%;
                height: 100%;
                background: linear-gradient(90deg, var(--snap-cyan), var(--snap-pink));
                border-radius: 999px;
            }
        `;
        document.head.appendChild(style);
    }

    function ensureBlackCover(wrap, video) {
        if (!wrap || !video) return null;
        let cover = wrap.querySelector('.nv-video-poster-black');
        if (!cover) {
            cover = document.createElement('div');
            cover.className = 'nv-video-poster-black';
            video.insertAdjacentElement('afterend', cover);
        }
        return cover;
    }

    function ensureSnapChrome(wrap) {
        if (!wrap.querySelector('.nv-snap-brackets')) {
            const brackets = document.createElement('div');
            brackets.className = 'nv-snap-brackets';
            brackets.innerHTML = `
                <i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i>
            `;
            wrap.appendChild(brackets);
        }

        if (!wrap.querySelector('.nv-snap-topbar')) {
            const topbar = document.createElement('div');
            topbar.className = 'nv-snap-topbar';
            topbar.innerHTML = `
                <div class="nv-snap-badge">
                    <span class="nv-snap-dot"></span>
                    <span>SNAPMATIC // CLIP</span>
                </div>
                <div class="nv-snap-actions">
                    <button type="button" class="nv-snap-chip-btn nv-mute-btn" aria-label="Toggle mute">SND ON</button>
                    <button type="button" class="nv-snap-chip-btn nv-speed-btn" aria-label="Playback speed">1x</button>
                    <button type="button" class="nv-snap-chip-btn nv-fs-btn" aria-label="Fullscreen">FS</button>
                </div>
            `;
            wrap.appendChild(topbar);
        }
    }

    function formatTime(sec) {
        if (!isFinite(sec) || sec < 0) return '0:00';
        const total = Math.floor(sec);
        const mins = Math.floor(total / 60);
        const rem = total % 60;
        return `${mins}:${String(rem).padStart(2, '0')}`;
    }

    function isVideoMediaUrl(url) {
        if (!url || typeof url !== 'string') return false;
        return /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(url) || url.startsWith('data:video/');
    }

    function unmuteVideo(videoEl) {
        if (!videoEl) return;
        const prefMuted = videoEl.dataset.nvMuted === '1';
        videoEl.muted = prefMuted;
        videoEl.defaultMuted = prefMuted;
        videoEl.volume = prefMuted ? 0 : 1.0;
    }

    /**
     * Captures a random non-first frame as the video's poster thumbnail.
     * Falls back to seeking to that random timestamp if canvas export is CORS-tainted.
     */
    function captureRandomFramePoster(videoEl, wrap) {
        if (!videoEl || videoEl.dataset.nvPosterReady === '1') return;
        const dur = videoEl.duration;
        if (!isFinite(dur) || dur <= 0.4) return;

        videoEl.dataset.nvPosterReady = '1';
        const minRatio = 0.12;
        const maxRatio = 0.82;
        const targetTime = dur * (minRatio + Math.random() * (maxRatio - minRatio));

        const onSeeked = () => {
            videoEl.removeEventListener('seeked', onSeeked);
            try {
                if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
                    const canvas = document.createElement('canvas');
                    const maxW = 640;
                    const scale = Math.min(1, maxW / videoEl.videoWidth);
                    canvas.width = Math.round(videoEl.videoWidth * scale);
                    canvas.height = Math.round(videoEl.videoHeight * scale);
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
                    videoEl.setAttribute('poster', dataUrl);
                }
            } catch (_) {
                // Cross-origin video: keep the seeked frame visible as the poster
            }

            if (wrap) wrap.classList.add('is-frame-ready');
        };

        videoEl.addEventListener('seeked', onSeeked, { once: true });
        try {
            videoEl.currentTime = targetTime;
        } catch (_) {
            if (wrap) wrap.classList.add('is-frame-ready');
        }
    }

    function primeRandomFrame(videoEl, wrap) {
        if (!videoEl || videoEl.dataset.nvPrimed === '1') return;
        videoEl.dataset.nvPrimed = '1';

        const tryCapture = () => {
            if (!videoEl.paused || videoEl.dataset.userPlayed === '1') return;
            if (videoEl.readyState >= 1 && isFinite(videoEl.duration) && videoEl.duration > 0.4) {
                captureRandomFramePoster(videoEl, wrap);
            } else if (videoEl.readyState >= 2 && wrap) {
                wrap.classList.add('is-frame-ready');
            }
        };

        videoEl.addEventListener('loadedmetadata', tryCapture, { once: true });
        videoEl.addEventListener('loadeddata', tryCapture, { once: true });
        videoEl.addEventListener('playing', () => {
            if (wrap) wrap.classList.add('is-frame-ready');
        }, { once: true });

        if (videoEl.readyState >= 1) {
            tryCapture();
        }
    }

    function bindPlayerToWrap(wrap, video) {
        if (!wrap || !video || wrap.dataset.nvBound === '1') return;
        wrap.dataset.nvBound = '1';
        wrap.tabIndex = 0;

        injectStyles();
        ensureSnapChrome(wrap);
        ensureBlackCover(wrap, video);

        let hideTimer = null;
        let isScrubbing = false;
        let speedIdx = 0;

        const timerEl = wrap.querySelector('.nv-video-timer');
        const fillEl = wrap.querySelector('.nv-video-progress-fill');
        const hitEl = wrap.querySelector('.nv-video-progress-hit');
        const muteBtn = wrap.querySelector('.nv-mute-btn');
        const speedBtn = wrap.querySelector('.nv-speed-btn');
        const fsBtn = wrap.querySelector('.nv-fs-btn');

        const clearHideTimer = () => {
            if (hideTimer) {
                clearTimeout(hideTimer);
                hideTimer = null;
            }
        };

        const scheduleHide = () => {
            clearHideTimer();
            if (!video.paused && !video.ended && !isScrubbing) {
                hideTimer = setTimeout(() => {
                    wrap.classList.remove('show-hud');
                }, HUD_HIDE_DELAY);
            }
        };

        const pulseHud = () => {
            wrap.classList.add('show-hud');
            scheduleHide();
        };

        const syncMuteLabel = () => {
            if (!muteBtn) return;
            const muted = video.muted || video.dataset.nvMuted === '1';
            muteBtn.textContent = muted ? 'MUTE' : 'SND ON';
        };

        const syncProgress = () => {
            const cur = video.currentTime || 0;
            const dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
            if (timerEl) {
                timerEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
            }
            if (fillEl) {
                const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
                fillEl.style.width = `${pct}%`;
            }
        };

        const seekFromClientX = (clientX) => {
            if (!hitEl) return;
            const dur = video.duration;
            if (!isFinite(dur) || dur <= 0) return;
            const rect = hitEl.getBoundingClientRect();
            if (!rect.width) return;
            const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
            video.currentTime = ratio * dur;
            syncProgress();
        };

        const togglePlay = () => {
            if (video.paused || video.ended) {
                video.dataset.userPlayed = '1';
                unmuteVideo(video);
                syncMuteLabel();
                const p = video.play();
                if (p && typeof p.then === 'function') {
                    p.then(() => {
                        unmuteVideo(video);
                        wrap.classList.add('is-frame-ready');
                    }).catch(() => {});
                }
            } else {
                video.dataset.userPlayed = '';
                video.pause();
            }
        };

        if (muteBtn) {
            muteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const nextMuted = !(video.muted || video.dataset.nvMuted === '1');
                video.dataset.nvMuted = nextMuted ? '1' : '0';
                video.muted = nextMuted;
                video.volume = nextMuted ? 0 : 1.0;
                syncMuteLabel();
                pulseHud();
            });
        }

        if (speedBtn) {
            speedBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                speedIdx = (speedIdx + 1) % SPEEDS.length;
                const rate = SPEEDS[speedIdx];
                video.playbackRate = rate;
                speedBtn.textContent = `${rate}x`;
                pulseHud();
            });
        }

        if (fsBtn) {
            fsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (document.fullscreenElement === wrap) {
                    document.exitFullscreen?.().catch(() => {});
                } else {
                    wrap.requestFullscreen?.().catch(() => video.webkitEnterFullscreen?.());
                }
            });
        }

        video.addEventListener('play', () => {
            wrap.classList.add('is-playing', 'is-frame-ready');
            if (video.dataset.userPlayed) {
                unmuteVideo(video);
                syncMuteLabel();
            }
            pulseHud();
        });

        video.addEventListener('pause', () => {
            clearHideTimer();
            wrap.classList.remove('is-playing', 'show-hud');
        });

        video.addEventListener('ended', () => {
            clearHideTimer();
            wrap.classList.remove('is-playing', 'show-hud');
            syncProgress();
        });

        video.addEventListener('timeupdate', syncProgress);
        video.addEventListener('loadedmetadata', syncProgress);
        video.addEventListener('seeked', syncProgress);

        if (hitEl) {
            hitEl.addEventListener('pointerdown', (e) => {
                e.stopPropagation();
                isScrubbing = true;
                clearHideTimer();
                wrap.classList.add('show-hud');
                if (hitEl.setPointerCapture) {
                    try { hitEl.setPointerCapture(e.pointerId); } catch (_) {}
                }
                seekFromClientX(e.clientX);
            });

            hitEl.addEventListener('pointermove', (e) => {
                if (!isScrubbing) return;
                e.stopPropagation();
                seekFromClientX(e.clientX);
            });

            const finishScrub = (e) => {
                if (!isScrubbing) return;
                e.stopPropagation();
                seekFromClientX(e.clientX);
                isScrubbing = false;
                if (hitEl.releasePointerCapture) {
                    try { hitEl.releasePointerCapture(e.pointerId); } catch (_) {}
                }
                scheduleHide();
            };

            hitEl.addEventListener('pointerup', finishScrub);
            hitEl.addEventListener('pointercancel', finishScrub);

            hitEl.addEventListener('click', (e) => {
                e.stopPropagation();
                seekFromClientX(e.clientX);
                pulseHud();
            });
        }

        wrap.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (document.fullscreenElement === wrap) {
                document.exitFullscreen?.().catch(() => {});
            } else {
                wrap.requestFullscreen?.().catch(() => {});
            }
        });

        wrap.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.key === 'k' || e.key === 'K') {
                e.preventDefault();
                togglePlay();
            } else if (e.key === 'm' || e.key === 'M') {
                muteBtn?.click();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                video.currentTime = Math.min(video.duration || 0, (video.currentTime || 0) + 5);
                pulseHud();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                video.currentTime = Math.max(0, (video.currentTime || 0) - 5);
                pulseHud();
            }
        });

        wrap.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isScrubbing) return;
            if (video.paused || video.ended) {
                togglePlay();
                return;
            }
            if (wrap.classList.contains('show-hud')) {
                togglePlay();
            } else {
                pulseHud();
            }
        });

        primeRandomFrame(video, wrap);
        syncMuteLabel();
        syncProgress();
    }

    function createVideoPlayer(src) {
        injectStyles();

        const wrap = document.createElement('div');
        wrap.className = 'nv-video-wrap';

        const video = document.createElement('video');
        video.className = 'post-media nv-video-el';
        video.src = src;
        video.crossOrigin = 'anonymous';
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        video.preload = 'metadata';
        unmuteVideo(video);

        const blackCover = document.createElement('div');
        blackCover.className = 'nv-video-poster-black';

        const overlay = document.createElement('div');
        overlay.className = 'nv-video-play-overlay';
        overlay.innerHTML = `
            <div class="nv-video-play-badge">
                <svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
            </div>
        `;

        const hud = document.createElement('div');
        hud.className = 'nv-video-hud';
        hud.innerHTML = `
            <div class="nv-video-timer-row">
                <span class="nv-video-timer">0:00 / 0:00</span>
                <span class="nv-snap-frame-tag">SNAP // 60FPS</span>
            </div>
            <div class="nv-video-progress-hit" role="slider" aria-label="Seek video">
                <div class="nv-video-progress-track">
                    <div class="nv-video-progress-fill"></div>
                </div>
            </div>
        `;

        wrap.appendChild(video);
        wrap.appendChild(blackCover);
        wrap.appendChild(overlay);
        wrap.appendChild(hud);
        bindPlayerToWrap(wrap, video);
        return wrap;
    }

    function bindCustomVideoPlayers(rootEl) {
        const container = rootEl || document;
        container.querySelectorAll('.nv-video-wrap').forEach(wrap => {
            const vid = wrap.querySelector('video.nv-video-el, video');
            if (vid) {
                bindPlayerToWrap(wrap, vid);
            }
        });
    }

    function renderVideoPlayers(rootEl) {
        const container = rootEl || document;
        const mediaEls = container.querySelectorAll('img.post-media');
        mediaEls.forEach(img => {
            if (img.dataset.videoHydrated) return;
            const src = img.getAttribute('src') || '';
            if (!isVideoMediaUrl(src)) return;
            img.dataset.videoHydrated = '1';
            img.replaceWith(createVideoPlayer(src));
        });

        bindCustomVideoPlayers(container);
    }

    function pauseOffscreenVideos(entryTarget) {
        if (!entryTarget) return;
        const vid = entryTarget.querySelector('.nv-video-el');
        if (vid && !vid.paused) {
            vid.pause();
        }
    }

    global.NvaritiaVideoPlayer = {
        isVideoMediaUrl,
        createVideoPlayer,
        renderVideoPlayers,
        pauseOffscreenVideos,
        bindCustomVideoPlayers
    };
    global.bindCustomVideoPlayers = bindCustomVideoPlayers;
})(window);
