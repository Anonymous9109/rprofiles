(function (global) {
    const HUD_HIDE_DELAY = 2200;
    const reportedViews = new Set();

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
                position: relative;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                max-width: 100%;
                border-radius: 10px;
                border: 1px solid #222222;
                margin-bottom: 4px;
                overflow: hidden;
                background: #000000;
                cursor: pointer;
                user-select: none;
                -webkit-tap-highlight-color: transparent;
            }
            .nv-video-wrap .nv-video-el {
                display: block;
                width: 100%;
                max-width: 100%;
                max-height: 400px;
                min-height: 180px;
                object-fit: contain;
                border: none;
                border-radius: 0;
                margin: 0;
                padding: 0;
                background: #000000;
                -webkit-tap-highlight-color: transparent;
            }
            .nv-video-poster-black {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                background: #000000;
                pointer-events: none;
                opacity: 1;
                visibility: visible;
                transition: opacity 0.15s ease;
                z-index: 1;
            }
            .nv-video-wrap.is-frame-ready .nv-video-poster-black {
                opacity: 0;
                visibility: hidden;
            }
            .nv-video-center-btn,
            .nv-video-play-overlay {
                position: absolute;
                top: 0;
                right: 0;
                bottom: 0;
                left: 0;
                width: 100%;
                height: 100%;
                margin: 0;
                padding: 0;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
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
            .nv-video-wrap.is-playing:not(.show-hud) .nv-video-play-overlay {
                opacity: 0;
                visibility: hidden;
                pointer-events: none;
            }
            .nv-video-play-badge {
                position: relative;
                flex: 0 0 auto;
                width: 56px;
                height: 56px;
                min-width: 56px;
                min-height: 56px;
                border-radius: 50%;
                background: rgba(0, 0, 0, 0.78);
                border: 1px solid rgba(255, 255, 255, 0.25);
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                pointer-events: none;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .nv-video-play-overlay:hover .nv-video-play-badge,
            .nv-video-center-btn:hover .nv-video-play-badge {
                background: rgba(0, 0, 0, 0.92);
                transform: scale(1.06);
            }
            .nv-video-play-badge svg {
                display: block;
                width: 24px;
                height: 24px;
                fill: #ffffff;
                margin-left: 3px;
            }
            .nv-video-duration-badge {
                position: absolute;
                left: 10px;
                bottom: 10px;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 3px 8px;
                border-radius: 6px;
                background: rgba(0, 0, 0, 0.72);
                color: #ffffff;
                font-size: 11px;
                font-weight: 600;
                line-height: 1.2;
                font-variant-numeric: tabular-nums;
                pointer-events: none;
                z-index: 5;
                transition: opacity 0.2s ease, visibility 0.2s ease;
            }
            .nv-video-duration-sep {
                opacity: 0.6;
            }
            .nv-video-wrap.is-playing .nv-video-duration-badge {
                opacity: 0;
                visibility: hidden;
            }
            .nv-video-hud {
                position: absolute;
                left: 0;
                right: 0;
                bottom: 0;
                padding: 18px 12px 10px;
                background: linear-gradient(to top, rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0));
                display: flex;
                flex-direction: column;
                gap: 6px;
                opacity: 0;
                visibility: hidden;
                pointer-events: none;
                transition: opacity 0.2s ease, visibility 0.2s ease;
                z-index: 5;
            }
            .nv-video-wrap.is-playing.show-hud .nv-video-hud {
                opacity: 1;
                visibility: visible;
                pointer-events: auto;
            }
            .nv-video-timer-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                color: #ffffff;
                font-size: 11px;
                font-weight: 600;
                font-variant-numeric: tabular-nums;
            }
            .nv-video-progress-hit {
                width: 100%;
                padding: 6px 0;
                cursor: pointer;
                touch-action: none;
            }
            .nv-video-progress-track {
                width: 100%;
                height: 4px;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.32);
                overflow: hidden;
            }
            .nv-video-progress-fill {
                width: 0%;
                height: 100%;
                background: #ffffff;
                border-radius: 999px;
            }
        `;
        document.head.appendChild(style);
    }

    function formatViews(count) {
        const n = Math.max(0, Number(count) || 0);
        if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')}M`;
        if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1).replace(/\.0$/, '')}K`;
        return String(n);
    }

    function resolveViewsCount(wrap, video) {
        const postBox = wrap && wrap.closest ? wrap.closest('.post-box') : null;
        const raw =
            wrap?.dataset?.views ??
            video?.dataset?.views ??
            postBox?.dataset?.views ??
            0;
        return Math.max(0, Number(raw) || 0);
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

    function ensurePlayOverlay(wrap) {
        if (!wrap) return null;
        let overlay = wrap.querySelector('.nv-video-play-overlay, .nv-video-center-btn');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'nv-video-play-overlay';
            overlay.innerHTML = `
                <div class="nv-video-play-badge">
                    <svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                </div>
            `;
            wrap.appendChild(overlay);
        }
        return overlay;
    }

    function ensureDurationBadge(wrap, hud, initialViews = 0) {
        if (!wrap) return null;
        let badge = wrap.querySelector('.nv-video-duration-badge');
        if (!badge) {
            badge = document.createElement('div');
            badge.className = 'nv-video-duration-badge';
            badge.innerHTML = `
                <span class="nv-video-dur-text">0:00</span>
                <span class="nv-video-duration-sep">•</span>
                <span class="nv-video-views-text">${formatViews(initialViews)} views</span>
            `;
            if (hud) {
                hud.insertAdjacentElement('beforebegin', badge);
            } else {
                wrap.appendChild(badge);
            }
        } else if (!badge.querySelector('.nv-video-dur-text')) {
            const currentText = (badge.textContent || '0:00').trim();
            badge.innerHTML = `
                <span class="nv-video-dur-text">${currentText}</span>
                <span class="nv-video-duration-sep">•</span>
                <span class="nv-video-views-text">${formatViews(initialViews)} views</span>
            `;
        }
        return badge;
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
        videoEl.muted = false;
        videoEl.defaultMuted = false;
        videoEl.volume = 1.0;
    }

    function captureRandomFramePoster(videoEl, wrap) {
        if (!videoEl || videoEl.dataset.nvPosterReady === '1') return;
        const dur = videoEl.duration;
        if (!isFinite(dur) || dur <= 0.4) return;

        videoEl.dataset.nvPosterReady = '1';
        const targetTime = dur * (0.12 + Math.random() * 0.7);

        const onSeeked = () => {
            videoEl.removeEventListener('seeked', onSeeked);
            if (videoEl.dataset.userPlayed === '1') {
                if (wrap) wrap.classList.add('is-frame-ready');
                return;
            }
            try {
                if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
                    const canvas = document.createElement('canvas');
                    const maxW = 640;
                    const scale = Math.min(1, maxW / videoEl.videoWidth);
                    canvas.width = Math.round(videoEl.videoWidth * scale);
                    canvas.height = Math.round(videoEl.videoHeight * scale);
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
                    videoEl.setAttribute('poster', canvas.toDataURL('image/jpeg', 0.78));
                }
            } catch (_) {}
            videoEl.dataset.nvPosterSeeked = '1';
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
            if (videoEl.readyState >= 2 && isFinite(videoEl.duration) && videoEl.duration > 0.4) {
                captureRandomFramePoster(videoEl, wrap);
            } else if (videoEl.readyState >= 2 && wrap) {
                wrap.classList.add('is-frame-ready');
            }
        };

        videoEl.addEventListener('loadeddata', tryCapture, { once: true });
        videoEl.addEventListener('playing', () => {
            if (wrap) wrap.classList.add('is-frame-ready');
        }, { once: true });

        if (videoEl.readyState >= 2) {
            tryCapture();
        }
    }

    function bindPlayerToWrap(wrap, video) {
        if (!wrap || !video || wrap.dataset.nvBound === '1') return;
        wrap.dataset.nvBound = '1';
        injectStyles();
        ensureBlackCover(wrap, video);
        ensurePlayOverlay(wrap);

        const initialViews = resolveViewsCount(wrap, video);
        wrap.dataset.views = String(initialViews);

        const hud = wrap.querySelector('.nv-video-hud');
        const durationBadge = ensureDurationBadge(wrap, hud, initialViews);
        const durTextEl = durationBadge ? durationBadge.querySelector('.nv-video-dur-text') : null;
        const viewsTextEl = durationBadge ? durationBadge.querySelector('.nv-video-views-text') : null;

        let hideTimer = null;
        let isScrubbing = false;
        const timerEl = wrap.querySelector('.nv-video-timer');
        const fillEl = wrap.querySelector('.nv-video-progress-fill');
        const hitEl = wrap.querySelector('.nv-video-progress-hit');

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

        const syncViewsLabel = () => {
            const count = resolveViewsCount(wrap, video);
            wrap.dataset.views = String(count);
            if (viewsTextEl) {
                viewsTextEl.textContent = `${formatViews(count)} views`;
            }
        };

        const syncProgress = () => {
            const cur = video.currentTime || 0;
            const dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
            const durText = formatTime(dur);
            if (durTextEl) {
                durTextEl.textContent = durText;
            }
            syncViewsLabel();
            if (timerEl) {
                timerEl.textContent = `${formatTime(cur)} / ${durText}`;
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
            video.dataset.nvPosterSeeked = '';
            video.currentTime = ratio * dur;
            syncProgress();
        };

        const togglePlay = () => {
            if (video.paused || video.ended) {
                video.dataset.userPlayed = '1';
                unmuteVideo(video);

                if (video.ended || video.dataset.nvPosterSeeked === '1') {
                    video.dataset.nvPosterSeeked = '';
                    try { video.currentTime = 0; } catch (_) {}
                }

                const p = video.play();
                if (p && typeof p.then === 'function') {
                    p.then(() => {
                        unmuteVideo(video);
                        wrap.classList.add('is-frame-ready');
                    }).catch(() => {});
                }
            } else {
                video.pause();
            }
        };

        video.addEventListener('play', () => {
            wrap.classList.add('is-playing', 'is-frame-ready');
            if (video.dataset.userPlayed) {
                unmuteVideo(video);
            }
            pulseHud();

            const postBox = wrap.closest ? wrap.closest('.post-box') : null;
            const postId = wrap.dataset.postId || postBox?.dataset?.postId || '';
            if (postId && !reportedViews.has(postId)) {
                reportedViews.add(postId);
                const nextViews = resolveViewsCount(wrap, video) + 1;
                wrap.dataset.views = String(nextViews);
                syncViewsLabel();

                if (typeof global.WORKER_ORIGIN === 'string' && typeof global.authHeaders === 'function') {
                    const viewer = typeof global.getSessionUser === 'function' ? global.getSessionUser() : null;
                    fetch(`${global.WORKER_ORIGIN}/api/posts/view`, {
                        method: 'POST',
                        headers: global.authHeaders({ 'Content-Type': 'application/json' }),
                        body: JSON.stringify({
                            postId,
                            email: viewer?.email || '',
                            watchMs: 0,
                            completed: false
                        })
                    }).catch(() => {});
                }
            }
        });

        video.addEventListener('pause', () => {
            clearHideTimer();
            wrap.classList.remove('is-playing', 'show-hud');
            syncViewsLabel();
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

        wrap.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isScrubbing) return;
            togglePlay();
        });

        primeRandomFrame(video, wrap);
        syncProgress();
    }

    function createVideoPlayer(src, options = {}) {
        injectStyles();

        const viewsCount = Math.max(0, Number(options.views ?? options.views_count ?? options.view_count ?? 0) || 0);
        const wrap = document.createElement('div');
        wrap.className = 'nv-video-wrap';
        wrap.dataset.views = String(viewsCount);
        if (options.postId) wrap.dataset.postId = String(options.postId);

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

        const durationBadge = document.createElement('div');
        durationBadge.className = 'nv-video-duration-badge';
        durationBadge.innerHTML = `
            <span class="nv-video-dur-text">0:00</span>
            <span class="nv-video-duration-sep">•</span>
            <span class="nv-video-views-text">${formatViews(viewsCount)} views</span>
        `;

        const hud = document.createElement('div');
        hud.className = 'nv-video-hud';
        hud.innerHTML = `
            <div class="nv-video-timer-row">
                <span class="nv-video-timer">0:00 / 0:00</span>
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
        wrap.appendChild(durationBadge);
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
            const postBox = img.closest ? img.closest('.post-box') : null;
            const views = img.dataset.views || postBox?.dataset?.views || 0;
            const postId = img.dataset.postId || postBox?.dataset?.postId || '';
            img.replaceWith(createVideoPlayer(src, { views, postId }));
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
