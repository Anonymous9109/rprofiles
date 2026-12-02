const WORKER_ORIGIN = "[https://icy-glitter-5cd3.socials-73a.workers.dev](https://icy-glitter-5cd3.socials-73a.workers.dev)";
const DEFAULT_PFP_PATH = "/default-pfp.svg";

function computeHueFromSeed(seed = "nvaritia") {
    let h = 210;
    const str = String(seed || "nvaritia");
    for (let i = 0; i < str.length; i++) {
        h = (h * 31 + str.charCodeAt(i)) % 360;
    }
    return h;
}

function getFallbackSvgDataUri(seed = "nvaritia") {
    const clean = String(seed || "nvaritia").trim();
    const initial = (clean.replace(/^@/, "")[0] || "?").toUpperCase();
    const hue = computeHueFromSeed(clean);
    const svg = `<svg xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="hsl(${hue},45%,52%)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="38" font-weight="700">${escapeHtml(initial)}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getDefaultPfpUrl(seed = "") {
    const cleanSeed = String(seed || "nvaritia").trim();
    const hue = computeHueFromSeed(cleanSeed);
    return `${WORKER_ORIGIN}${DEFAULT_PFP_PATH}?h=${hue}`;
}

function isUniversalDefaultPfpUrl(val) {
    if (!val) return false;
    const s = String(val).trim().toLowerCase();
    return s === DEFAULT_PFP_PATH || s.startsWith(`${DEFAULT_PFP_PATH}?`) || s.includes(`${DEFAULT_PFP_PATH}?`);
}

function getAvatarSrc(pfpUrl, seed = "") {
    const fallback = getDefaultPfpUrl(seed);
    if (pfpUrl === null || pfpUrl === undefined) return fallback;
    const s = String(pfpUrl).trim();
    if (!s || s.toLowerCase() === "null" || s.toLowerCase() === "undefined" || s.toLowerCase() === "default") {
        return fallback;
    }
    if (/^https?:\/\//i.test(s) || /^data:image\//i.test(s)) return s;
    if (s.startsWith("/")) return `${WORKER_ORIGIN}${s}`;
    return `${WORKER_ORIGIN}/${s}`;
}

function applyAvatarFallback(imgEl, seed = "") {
    if (!imgEl) return;
    const step = Number(imgEl.dataset.pfpFallbackStep || "0");
    if (step === 0) {
        imgEl.dataset.pfpFallbackStep = "1";
        imgEl.src = getDefaultPfpUrl(seed);
    } else if (step === 1) {
        imgEl.dataset.pfpFallbackStep = "2";
        imgEl.src = getFallbackSvgDataUri(seed);
    } else {
        imgEl.onerror = null;
    }
}

function syncUniversalAvatars(rootEl = document) {
    if (!rootEl || typeof rootEl.querySelectorAll !== "function") return;
    rootEl.querySelectorAll("img[data-avatar-seed]").forEach(img => {
        const seed = img.getAttribute("data-avatar-seed") || "nvaritia";
        const currentSrc = img.getAttribute("src") || "";
        img.src = getAvatarSrc(currentSrc, seed);
        if (!img.onerror) {
            img.onerror = () => applyAvatarFallback(img, seed);
        }
    });
}

window.getDefaultPfpUrl = getDefaultPfpUrl;
window.getAvatarSrc = getAvatarSrc;
window.getFallbackSvgDataUri = getFallbackSvgDataUri;
window.applyAvatarFallback = applyAvatarFallback;
window.isUniversalDefaultPfpUrl = isUniversalDefaultPfpfpUrl = isUniversalDefaultPfpUrl;
window.syncUniversalAvatars = syncUniversalAvatars;

// Verified Badge SVG HTML helpers
const VERIFIED_BADGE_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1px;margin-left:3px;color:#3b82f6;" title="Verified Account"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;

const STAR_VERIFIED_BADGE_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" style="display:inline-block;vertical-align:-1px;margin-left:3px;" title="Special Verified Account"><defs><linearGradient id="nvPinkStarGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff6ec4"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs><circle cx="12" cy="12" r="11" fill="url(#nvPinkStarGrad)"/><polygon points="12 5.8 13.95 9.75 18.3 10.38 15.15 13.45 15.89 17.78 12 15.73 8.11 17.78 8.85 13.45 5.7 10.38 10.05 9.75 12 5.8" fill="#ffffff"/></svg>`;

// Accepts 0 (none), 1 / true / "1" (regular), 2 / "2" (gradient pink star)
function renderVerifiedBadge(isVerified) {
    if (isVerified === 2 || Number(isVerified) === 2) {
        return STAR_VERIFIED_BADGE_SVG;
    }
    if (isVerified === true || Number(isVerified) === 1) {
        return VERIFIED_BADGE_SVG;
    }
    return '';
}

function getDisplayName(entity, fallback = '') {
    if (!entity) return fallback || '';
    if (typeof entity === 'string') return entity.trim() || fallback || '';
    const dn = String(entity.display_name ?? entity.displayName ?? '').trim();
    if (dn) return dn;
    const uname = String(entity.username || '').trim();
    if (uname) return uname;
    return fallback || String(entity.email || '').trim();
}

window.getDisplayName = getDisplayName;

function goToProfile(url, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    window.location.href = url;
}

window.goToProfile = goToProfile;

// ===== THEME, TOAST & CUSTOM DIALOGS =====
const THEME_CSS = `
:where(.btn-app-secondary) { background:#fff; color:#111; border:1px solid #ccc; padding:6px 12px; border-radius:4px; font-weight:600; font-size:12px; }
.btn-app-secondary { cursor:pointer; text-align:center; user-select:none; }
.btn-app { user-select:none; }

.post-actions { display: flex; align-items: center; justify-content: space-between; width: 100%; }
.reaction-group { display: flex; align-items: center; gap: 14px; }
.reaction-btn,
html.dark .reaction-btn,
html.dark .reaction-btn.active-like,
html.dark .reaction-btn.active-dislike {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    padding: 4px 6px !important;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    color: inherit;
    font-size: 13px;
}
.reaction-icon { width: 20px; height: 20px; flex-shrink: 0; }
.reaction-btn.active-like { color: #000 !important; font-weight: 700; }
html.dark .reaction-btn.active-like { color: #fff !important; font-weight: 700; }
.reaction-btn.active-like .reaction-icon { stroke: #000; fill: #000; }
html.dark .reaction-btn.active-like .reaction-icon { stroke: #fff; fill: #fff; }
.reaction-btn.active-dislike { color: #ef4444 !important; font-weight: 700; }
.reaction-btn.active-dislike .reaction-icon { stroke: #ef4444; fill: #ef4444; }

/* Custom Post Video Player */
.nv-video-wrap {
    position: relative;
    width: 100%;
    max-height: 440px;
    background: #000;
    border-radius: 8px;
    border: 1px solid #e5e5e5;
    overflow: hidden;
    margin-bottom: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    user-select: none;
    -webkit-user-select: none;
}
html.dark .nv-video-wrap { border-color: #333; }
.nv-video-el {
    width: 100%;
    max-height: 440px;
    display: block;
    object-fit: contain;
    background: #000;
    cursor: pointer;
}
.nv-video-center-btn {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 56px;
    height: 56px;
    border-radius: 50%;
    border: none;
    background: rgba(0, 0, 0, 0.58);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 4;
    transition: opacity 0.2s ease, transform 0.15s ease;
    padding: 0;
}
.nv-video-center-btn:active {
    transform: translate(-50%, -50%) scale(0.92);
}
.nv-video-wrap.is-playing .nv-video-center-btn {
    opacity: 0;
    pointer-events: none;
}
.nv-video-wrap.is-playing:hover .nv-video-center-btn,
.nv-video-wrap.is-playing.show-hud .nv-video-center-btn {
    opacity: 1;
    pointer-events: auto;
}
.nv-video-hud {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 5;
    display: flex;
    flex-direction: column;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0));
    padding-top: 18px;
}
.nv-video-timer-row {
    display: flex;
    justify-content: flex-end;
    padding: 0 10px 6px 10px;
    pointer-events: none;
}
.nv-video-timer {
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
    letter-spacing: 0.02em;
}
.nv-video-progress-hit {
    width: 100%;
    height: 14px;
    display: flex;
    align-items: flex-end;
    cursor: pointer;
    touch-action: none;
}
.nv-video-progress-track {
    width: 100%;
    height: 4px;
    background: rgba(255, 255, 255, 0.28);
    position: relative;
    transition: height 0.12s ease;
}
.nv-video-progress-hit:hover .nv-video-progress-track,
.nv-video-progress-hit:active .nv-video-progress-track {
    height: 6px;
}
.nv-video-progress-fill {
    height: 100%;
    width: 0%;
    background: #ffffff;
    pointer-events: none;
}

/* Comments Slide-In Page from Right */
.comments-drawer { position: fixed; top: 0; right: -100%; width: 100%; height: 100vh; height: 100dvh; max-height: 100%; background: #fff; z-index: 2100; transition: right 0.28s cubic-bezier(0.22, 1, 0.36, 1); display: flex; flex-direction: column; overflow: hidden; will-change: right; pointer-events: auto; }
.comments-drawer.open { right: 0; pointer-events: auto; }
.comments-drawer .drawer-header { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid #e5e5e5; background: #fff; font-weight: 700; font-size: 16px; flex-shrink: 0; position: relative; z-index: 2; }
.comments-back-btn { background: none; border: none; cursor: pointer; display: flex; align-items: center; padding: 4px; color: inherit; }
.comments-drawer .drawer-body { padding: 14px; padding-bottom: calc(14px + env(safe-area-inset-bottom, 0px)); display: flex; flex-direction: column; flex-grow: 1; min-height: 0; max-width: 680px; width: 100%; margin: 0 auto; position: relative; z-index: 3; pointer-events: auto; }
.comments-container { flex-grow: 1; min-height: 0; overflow-y: auto; border: 1px solid #e5e5e5; padding: 14px; margin-bottom: 8px; border-radius: 8px; display: flex; flex-direction: column; gap: 14px; background: #fafafa; font-size: 15px; position: relative; z-index: 1; -webkit-overflow-scrolling: touch; }

#comment-sticker-panel { display: none; flex-direction: column; gap: 8px; padding: 10px; background: #f4f4f5; border: 1px solid #e4e4e7; border-radius: 8px; margin-bottom: 8px; flex-shrink: 0; position: relative; z-index: 4; }
#comment-sticker-panel.open { display: flex; }
.sticker-tabs-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
.sticker-tab-group { display: flex; gap: 6px; }
.sticker-tab-btn { background: #fff; color: #333; border: 1px solid #d4d4d8; border-radius: 6px; padding: 4px 10px; font-size: 11px; font-weight: 700; cursor: pointer; }
.sticker-tab-btn.active { background: #000; color: #fff; border-color: #000; }

.sticker-section-header { display: flex; align-items: center; justify-content: space-between; font-size: 11px; font-weight: 700; letter-spacing: 0.02em; color: #52525b; margin-top: 2px; }
.sticker-browse-link { background: none; border: none; color: inherit; font-size: 11px; font-weight: 700; cursor: pointer; padding: 0; text-decoration: underline; }

.most-used-strip { display: flex; flex-direction: row; align-items: center; justify-content: flex-start; gap: 8px; overflow-x: auto; padding-bottom: 2px; }
.most-used-arrow-btn { flex: 0 0 auto; width: 38px; height: 38px; border-radius: 999px; border: 1px solid #18181b; background: #fff; color: #111; font-size: 16px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; user-select: none; }
.most-used-arrow-btn:active { transform: scale(0.94); }

.comment-sticker-grid { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-start; gap: 8px; max-height: 156px; overflow-y: auto; }
.comment-sticker-card { position: relative; background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 6px 10px; font-size: 24px; line-height: 1.1; cursor: pointer; user-select: none; transition: transform 0.12s ease; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.comment-sticker-card.img-sticker { padding: 4px; width: 58px; height: 58px; }
.comment-sticker-card.img-sticker img { width: 100%; height: 100%; object-fit: contain; border-radius: 4px; pointer-events: none; }
.sticker-save-badge { position: absolute; top: -5px; right: -5px; width: 20px; height: 20px; border-radius: 50%; border: 1px solid #ccc; background: #fff; color: #111; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; cursor: pointer; line-height: 1; padding: 0; }
.sticker-save-badge.saved { background: #000; color: #fff; border-color: #000; }
.comment-sticker-upload-btn { font-size: 12px; font-weight: 700; padding: 6px 11px; background: #000; color: #fff; border: 1px solid #000; border-radius: 6px; cursor: pointer; }
.comment-sticker-card:active { transform: scale(0.94); }

/* Friend-Only @Mention Dropdown */
.friend-mention-box { display: none; flex-direction: column; gap: 4px; max-height: 170px; overflow-y: auto; background: #fff; border: 1px solid #d4d4d8; border-radius: 8px; padding: 6px; margin-bottom: 6px; flex-shrink: 0; box-shadow: 0 4px 12px rgba(0,0,0,0.08); position: relative; z-index: 5; }
.friend-mention-box.open { display: flex; }
.friend-mention-item { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 600; }
.friend-mention-item:hover, .friend-mention-item.active { background: #f4f4f5; }
.friend-mention-avatar { width: 26px; height: 26px; border-radius: 50%; object-fit: cover; border: 1px solid #ddd; background: #f0f0f0; flex-shrink: 0; }

/* Comment Composer Layout */
#comment-submit-form { display: flex; flex-direction: row; align-items: center; gap: 8px; flex-shrink: 0; position: relative; z-index: 6; pointer-events: auto; touch-action: manipulation; }
.composer-top-row { display: flex; align-items: center; gap: 8px; flex: 1 1 auto; min-width: 0; position: relative; z-index: 7; pointer-events: auto; }
.composer-user-pfp { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; border: 1px solid #ccc; background: #f0f0f0; flex-shrink: 0; pointer-events: none; }
#comment-input { flex: 1 1 auto; min-width: 0; padding: 10px 14px; border: 1px solid #ccc; border-radius: 20px; font-size: 16px; line-height: 1.25; background: #fff; color: #111; position: relative; z-index: 8; pointer-events: auto !important; touch-action: manipulation !important; user-select: text !important; -webkit-user-select: text !important; cursor: text; }
#comment-input:focus { outline: none; border-color: #111; }
.composer-actions-row { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; }
.composer-icon-btn { background: transparent; color: #111; border: none; padding: 7px; border-radius: 50%; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; user-select: none; -webkit-user-select: none; flex-shrink: 0; }
.composer-icon-btn:hover { background: rgba(0,0,0,0.06); }
.composer-icon-btn.active { background: #111; color: #fff; }
.comment-post-btn { display: none; background: #000; color: #fff; padding: 9px 16px; border-radius: 18px; font-weight: 700; cursor: pointer; font-size: 13px; align-items: center; justify-content: center; user-select: none; -webkit-user-select: none; flex-shrink: 0; border: none; }

/* Typing / Tagging Mode: buttons move to bottom-left, Send appears on far right */
#comment-submit-form.composer-typing { flex-direction: column; align-items: stretch; gap: 8px; }
#comment-submit-form.composer-typing .composer-bottom-bar { display: flex; align-items: center; justify-content: space-between; width: 100%; }
#comment-submit-form:not(.composer-typing) .composer-bottom-bar { display: contents; }
#comment-submit-form.composer-typing .comment-post-btn { display: inline-flex; }

.comment-item { display: flex; gap: 12px; align-items: flex-start; justify-content: flex-start; border-bottom: 1px solid #eee; padding-bottom: 14px; }
.comment-item:last-child { border-bottom: none; padding-bottom: 4px; }
.comment-item.reply { margin-left: 34px; border-left: 2px solid #ddd; padding-left: 12px; }
.comment-avatar-link { flex-shrink: 0; display: inline-block; line-height: 0; }
.comment-avatar { width: 46px; height: 46px; border-radius: 50%; border: 1px solid #ccc; object-fit: cover; cursor: pointer; background: #f0f0f0; }
.comment-item.reply .comment-avatar { width: 38px; height: 38px; }
.comment-main-col { display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; flex: 1 1 auto; min-width: 0; }
.comment-header-row { display: flex; align-items: center; justify-content: flex-start; width: 100%; gap: 4px; }
.comment-author-link { font-weight: 700; font-size: 15px; color: inherit; text-decoration: none; display: inline-flex; align-items: center; }
.comment-author-link:hover { text-decoration: underline; }
.comment-content { font-size: 15px; line-height: 1.5; margin-top: 4px; word-break: break-word; text-align: left; }
.comment-mention-link { font-weight: 700; color: inherit; text-decoration: underline; cursor: pointer; }
.comment-sticker-box { display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; margin-top: 6px; gap: 4px; align-self: flex-start; }
.comment-sticker-badge { display: inline-block; font-size: 40px; line-height: 1.15; margin-top: 6px; margin-left: 0; margin-right: auto; text-align: left; user-select: none; }
.comment-sticker-img { display: block; max-width: 132px; max-height: 132px; width: auto; height: auto; object-fit: contain; border-radius: 8px; margin-left: 0; margin-right: auto; user-select: none; }
.comment-media-img { display: block; max-width: 220px; max-height: 220px; width: auto; height: auto; object-fit: cover; border-radius: 10px; margin-top: 6px; border: 1px solid #e5e5e5; }
.comment-sticker-save-toggle { font-size: 11px; color: #666; cursor: pointer; font-weight: 600; user-select: none; }
.comment-sticker-save-toggle.saved { color: #111; font-weight: 700; }
.comment-sticker-save-toggle:hover { text-decoration: underline; }
.comment-actions { display: flex; gap: 16px; margin-top: 8px; font-size: 13px; align-items: center; justify-content: flex-start; font-weight: 600; flex-wrap: wrap; width: 100%; }
.comment-reaction-btn { background: none; border: none; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; color: #555; font-size: 13px; font-weight: 600; user-select: none; }
.comment-reaction-btn.active-like { color: #000; font-weight: bold; }
.comment-reaction-btn.active-like svg { stroke: #000; fill: #000; }
.comment-reaction-btn.active-dislike { color: #ef4444; font-weight: bold; }
.comment-reaction-btn.active-dislike svg { stroke: #ef4444; fill: #ef4444; }
.comment-delete-btn { cursor: pointer; color: #ef4444; }

/* Share to Friends & Shared Post Bubble Styles */
.share-friends-list { display: flex; flex-direction: column; gap: 8px; margin-top: 6px; max-height: 50vh; overflow-y: auto; }
.share-friend-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px; border: 1px solid #e5e5e5; border-radius: 8px; background: #fafafa; }
.share-friend-meta { display: flex; align-items: center; gap: 10px; min-width: 0; }
.share-friend-avatar { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 1px solid #ddd; background: #f0f0f0; flex-shrink: 0; }
.share-friend-name { font-weight: 700; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.share-friend-send-btn { background: #000; color: #fff; border: none; border-radius: 6px; padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer; flex-shrink: 0; }
.share-friend-send-btn:disabled { opacity: 0.55; cursor: default; }
.share-post-preview { padding: 8px 10px; border-radius: 8px; background: #f4f4f5; font-size: 12px; color: #333; border: 1px solid #e4e4e7; }
.shared-post-bubble { cursor: pointer; display: flex; flex-direction: column; gap: 6px; min-width: 200px; }
.shared-post-kicker { font-size: 11px; font-weight: 700; opacity: 0.8; }
.shared-post-snippet { font-size: 13px; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.shared-post-thumb { width: 100%; max-height: 180px; object-fit: cover; border-radius: 8px; border: 1px solid rgba(128,128,128,0.25); }
.shared-post-cta { font-size: 12px; font-weight: 700; text-decoration: underline; }

/* Stories Rainbow Ring, Plus Button & Right-Sliding Drawer */
.feed-avatar-container {
    position: relative;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    cursor: pointer;
}
.feed-avatar-container.has-story {
    background: linear-gradient(45deg, #f58529, #dd2a7b, #8134af, #515bd4, #22c55e, #facc15, #f58529);
    background-size: 240% 240%;
    animation: nvRainbowSpin 5s ease infinite;
    padding: 2.5px;
}
.feed-avatar-container.has-story .post-avatar {
    width: 100%;
    height: 100%;
    border: 2px solid #fff;
}
html.dark .feed-avatar-container.has-story .post-avatar {
    border-color: #121212;
}

.story-ring-wrapper.has-story {
    background: linear-gradient(45deg, #f58529, #dd2a7b, #8134af, #515bd4, #22c55e, #facc15, #f58529) !important;
    background-size: 240% 240% !important;
    animation: nvRainbowSpin 5s ease infinite;
    padding: 3px !important;
}
.story-ring-wrapper.has-story .profile-pfp-img {
    border: 2px solid #fff;
}
html.dark .story-ring-wrapper.has-story .profile-pfp-img {
    border-color: #181818;
}

@keyframes nvRainbowSpin {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
}

.story-plus-btn {
    position: absolute;
    right: -2px;
    bottom: -2px;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #000;
    color: #fff;
    border: 2px solid #fff;
    font-size: 17px;
    font-weight: 700;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 15;
    box-shadow: 0 2px 6px rgba(0,0,0,0.25);
    padding: 0;
}
.story-plus-btn:active {
    transform: scale(0.92);
}
html.dark .story-plus-btn {
    background: #fff;
    color: #000;
    border-color: #181818;
}

.nv-story-drawer {
    position: fixed;
    top: 0;
    right: -100%;
    width: 100vw;
    height: 100vh;
    height: 100dvh;
    background: #09090b;
    color: #fff;
    z-index: 4000;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    transition: right 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    will-change: right;
    overflow: hidden;
}
.nv-story-drawer.open {
    right: 0;
}
.nv-story-topbar {
    position: relative;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 14px 16px;
    background: linear-gradient(to bottom, rgba(0,0,0,0.72), rgba(0,0,0,0));
}
.nv-story-top-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}
.nv-story-close-btn {
    background: rgba(0,0,0,0.45);
    border: 1px solid rgba(255,255,255,0.22);
    color: #fff;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    font-size: 16px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
}
.nv-story-author-pfp {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid rgba(255,255,255,0.35);
    flex-shrink: 0;
}
.nv-story-author-meta {
    display: flex;
    flex-direction: column;
    min-width: 0;
}
.nv-story-author-name {
    font-size: 14px;
    font-weight: 700;
    color: #fff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.nv-story-time-ago {
    font-size: 11px;
    color: rgba(255,255,255,0.78);
    margin-top: 1px;
}
.nv-story-delete-btn {
    background: #ef4444;
    color: #fff;
    border: none;
    border-radius: 999px;
    padding: 7px 14px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    flex-shrink: 0;
    box-shadow: 0 2px 8px rgba(239,68,68,0.4);
}
.nv-story-delete-btn:active {
    transform: scale(0.95);
}
.nv-story-stage {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #000;
    z-index: 1;
}
.nv-story-media-img {
    max-width: 100%;
    max-height: 100%;
    width: 100%;
    height: 100%;
    object-fit: contain;
}
.nv-story-media-video {
    max-width: 100%;
    max-height: 100%;
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #000;
    cursor: pointer;
}
.nv-story-reply-bar {
    position: relative;
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 14px calc(12px + env(safe-area-inset-bottom, 0px));
    background: linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0));
}
.nv-story-reply-input {
    flex: 1;
    min-width: 0;
    padding: 10px 14px;
    border-radius: 999px;
    border: 1px solid rgba(255,255,255,0.28);
    background: rgba(24,24,27,0.85);
    color: #fff;
    font-size: 14px;
}
.nv-story-reply-input::placeholder {
    color: rgba(255,255,255,0.6);
}
.nv-story-reply-send {
    background: #fff;
    color: #000;
    border: none;
    border-radius: 999px;
    padding: 9px 15px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    flex-shrink: 0;
}

html.dark { color-scheme: dark; }
html.dark body { background:#121212; color:#eee; }
html.dark header, html.dark footer { background:#121212; border-color:#2a2a2a; }
html.dark .brand { color:#fff; }
html.dark .footer-tab { color:#999; }
html.dark .footer-tab.active { color:#fff; }
html.dark .footer-tab.active .footer-icon { stroke:#fff; }
html.dark .panel, html.dark .post-box, html.dark .user-result-box { border-color:#2a2a2a; }
html.dark .profile-name, html.dark .section-title { border-color:#2a2a2a; color:#eee; }
html.dark .panel-header { background:#1c1c1c; border-color:#2a2a2a; }
html.dark .post-box.highlighted { background:#1c1c1c; border-color:#333; }
html.dark .profile-left img, html.dark .avatar, html.dark .post-avatar, html.dark .post-media { border-color:#333; background:#1c1c1c; }
html.dark .post-meta { color:#eee; }
html.dark .btn-app { background:#fff; color:#000; border-color:#fff; }
html.dark .btn-app-secondary { background:#1c1c1c; color:#eee; border-color:#333; }
html.dark :is(button, div)[style*="background: #000"] { background:#fff !important; color:#000 !important; }
html.dark .comment-post-btn { background:#fff; color:#000; }
html.dark .composer-icon-btn { color:#eee; }
html.dark .composer-icon-btn:hover { background:rgba(255,255,255,0.08); }
html.dark .composer-icon-btn.active { background:#fff; color:#000; }
html.dark .friend-mention-box { background:#181818; border-color:#2a2a2a; }
html.dark .friend-mention-item:hover, html.dark .friend-mention-item.active { background:#242424; }
html.dark #comment-sticker-panel { background:#181818; border-color:#2a2a2a; }
html.dark .sticker-tab-btn { background:#222; color:#ddd; border-color:#333; }
html.dark .sticker-tab-btn.active { background:#fff; color:#000; border-color:#fff; }
html.dark .sticker-section-header { color:#a1a1aa; }
html.dark .most-used-arrow-btn { background:#222; color:#fff; border-color:#52525b; }
html.dark .comment-sticker-card { background:#222; border-color:#333; }
html.dark .sticker-save-badge { background:#222; color:#eee; border-color:#555; }
html.dark .sticker-save-badge.saved { background:#fff; color:#000; border-color:#fff; }
html.dark .comment-sticker-save-toggle { color:#a1a1aa; }
html.dark .comment-sticker-save-toggle.saved { color:#fff; }
html.dark .comment-sticker-upload-btn { background:#fff !important; color:#000 !important; border-color:#fff !important; }
html.dark span[style*="color: #000"], html.dark a[style*="color:#000"] { color:#fff !important; }
html.dark .comments-drawer, html.dark .chat-drawer, html.dark .modal-window, html.dark .ugc-dialog-box, html.dark .search-drawer { background:#121212; border-color:#2a2a2a; color:#eee; }
html.dark .comments-drawer .drawer-header, html.dark .search-drawer-header, html.dark .drawer-header, html.dark .modal-header, html.dark .ugc-dialog-head { background:#181818; border-color:#2a2a2a; color:#eee; }
html.dark .search-filters { background:#181818; border-color:#2a2a2a; }
html.dark .filter-tab.active { background:#121212; color:#fff; border-bottom-color:#fff; }
html.dark .comments-container, html.dark .chat-container { background:#1c1c1c; border-color:#2a2a2a; }
html.dark .comment-item { border-color:#2a2a2a; }
html.dark .comment-item.reply { border-left-color:#333; }
html.dark .comment-avatar { border-color:#333; background:#1c1c1c; }
html.dark .comment-reaction-btn { color:#aaa; }
html.dark .comment-reaction-btn.active-like { color:#fff; }
html.dark .comment-reaction-btn.active-like svg { stroke:#fff; fill:#fff; }
html.dark .comment-reaction-btn.active-dislike { color:#ef4444; }
html.dark .comment-reaction-btn.active-dislike svg { stroke:#ef4444; fill:#ef4444; }
html.dark .chat-bubble.received { background:#2a2a2a; color:#eee; }
html.dark .chat-bubble.sent { background:#fff; color:#000; }
html.dark .inbox-item, html.dark .activity-item { border-color:#2a2a2a; }
html.dark .inbox-item:hover, html.dark .activity-item:hover { background:#1c1c1c; }
html.dark input, html.dark textarea, html.dark select { background:#1c1c1c; color:#eee; border-color:#333; }
html.dark #comment-input { background:#1c1c1c; color:#eee; border-color:#333; }
html.dark .custom-file-upload { background:#1c1c1c; color:#eee; border-color:#333; }
html.dark [style*="background: #f0f0f0"] { background:#2a2a2a !important; color:#eee !important; }
html.dark .report-option { background:#222; border-color:#333; color:#eee; }
html.dark .share-friend-row { background:#1c1c1c; border-color:#2a2a2a; }
html.dark .share-post-preview { background:#1c1c1c; border-color:#2a2a2a; color:#ddd; }
html.dark .share-friend-send-btn { background:#fff; color:#000; }

#offline-banner { position: fixed; bottom: 50px; left: 0; width: 100%; background: #ef4444; color: #fff; text-align: center; font-size: 11px; font-weight: 700; padding: 5px; z-index: 9999; display: none; }
#toast-box { position: fixed; bottom: 65px; left: 50%; transform: translateX(-50%); background: #111; color: #fff; padding: 10px 18px; border-radius: 20px; font-size: 12px; font-weight: 600; z-index: 10000; opacity: 0; transition: opacity 0.25s ease; pointer-events: none; box-shadow: 0 4px 12px rgba(0,0,0,0.25); text-align: center; max-width: 90%; }
#toast-box.show { opacity: 1; }

.ugc-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.55); display: none; align-items: center; justify-content: center; z-index: 9500; padding: 16px; }
.ugc-dialog-box { width: 100%; max-width: 400px; background: #fff; border: 1px solid #ccc; border-radius: 10px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
.ugc-dialog-head { background: #f5f5f5; padding: 12px 14px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e5e5e5; font-size: 14px; }
.ugc-dialog-body { padding: 14px; display: flex; flex-direction: column; gap: 8px; font-size: 13px; max-height: 75vh; overflow-y: auto; }
.report-option { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; font-weight: 600; background: #fafafa; }
.report-option input { width: auto; }
.ugc-btn { display: inline-block; padding: 6px 14px; border-radius: 4px; font-size: 12px; font-weight: 600; text-align: center; cursor: pointer; user-select: none; }
.ugc-btn-danger { background: #ef4444; color: #fff; border: 1px solid #ef4444; }
.ugc-btn-cancel { background: #fff; color: #111; border: 1px solid #ccc; }
html.dark .ugc-btn-cancel { background: #2a2a2a; color: #eee; border-color: #444; }
`;

function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', t === 'dark');
    try { localStorage.setItem('Nvaritia_theme', t); } catch (e) {}
    const btn = document.getElementById('theme-btn');
    if (btn) btn.innerText = t === 'dark' ? 'Switch to Light Mode' : ' Switch to Dark Mode';
}

async function saveTheme(theme) {
    applyTheme(theme);
    const res = await fetch(`${WORKER_ORIGIN}/api/profile/theme`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ theme })
    });
    if (!res.ok) throw new Error('Failed to save theme');
}

function showToast(message) {
    let toast = document.getElementById('toast-box');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-box';
        document.body.appendChild(toast);
    }
    toast.innerText = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => { toast.classList.remove('show'); }, 3200);
}

function showConfirmDialog(title, message, confirmLabel, onConfirm) {
    let overlay = document.getElementById('ugc-confirm-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'ugc-confirm-overlay';
        overlay.className = 'ugc-overlay';
        overlay.innerHTML = `
            <div class="ugc-dialog-box">
                <div class="ugc-dialog-head">
                    <span id="ugc-confirm-title">Confirm</span>
                    <span style="cursor:pointer;" onclick="document.getElementById('ugc-confirm-overlay').style.display='none'">✕</span>
                </div>
                <div class="ugc-dialog-body">
                    <p id="ugc-confirm-msg" style="line-height:1.4;"></p>
                    <div style="display:flex; gap:8px; margin-top:8px; justify-content:flex-end;">
                        <div id="ugc-confirm-cancel" class="ugc-btn ugc-btn-cancel">Cancel</div>
                        <div id="ugc-confirm-yes" class="ugc-btn ugc-btn-danger">Confirm</div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
        document.getElementById('ugc-confirm-cancel').addEventListener('click', () => { overlay.style.display = 'none'; });
    }
    document.getElementById('ugc-confirm-title').innerText = title;
    document.getElementById('ugc-confirm-msg').innerText = message;
    const yesBtn = document.getElementById('ugc-confirm-yes');
    yesBtn.innerText = confirmLabel || 'Confirm';
    yesBtn.onclick = () => {
        overlay.style.display = 'none';
        if (typeof onConfirm === 'function') onConfirm();
    };
    overlay.style.display = 'flex';
}

(function initApp() {
    const style = document.createElement('style');
    style.textContent = THEME_CSS;
    document.head.appendChild(style);
    let saved = 'light';
    try { saved = localStorage.getItem('Nvaritia_theme') || 'light'; } catch (e) {}
    applyTheme(saved);

    window.addEventListener('DOMContentLoaded', () => {
        const banner = document.createElement('div');
        banner.id = 'offline-banner';
        banner.innerText = 'You are offline — showing cached interface.';
        document.body.appendChild(banner);

        function updateOnlineStatus() {
            banner.style.display = navigator.onLine ? 'none' : 'block';
        }
        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        updateOnlineStatus();

        syncUniversalAvatars(document);
    });
})();

// ===== SESSION & TOKEN MANAGEMENT =====
function getSessionToken() {
    return localStorage.getItem('Nvaritia_token') || '';
}

function setSessionToken(token) {
    if (token) localStorage.setItem('Nvaritia_token', token);
    else localStorage.removeItem('Nvaritia_token');
}

function authHeaders(additionalHeaders = {}) {
    const token = getSessionToken();
    const headers = { ...additionalHeaders };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
}

function getSessionUser() {
    const stored = localStorage.getItem('Nvaritia_session');
    if (!stored) return null;
    try { return JSON.parse(stored); } catch (e) {
        localStorage.removeItem('Nvaritia_session');
        localStorage.removeItem('Nvaritia_token');
        return null;
    }
}

async function syncAndroidFcmToken(retries = 6) {
    const user = getSessionUser();
    const authToken = getSessionToken();
    if (!user || !user.email || !authToken) return;
    if (!window.AndroidBridge || typeof window.AndroidBridge.getFcmToken !== 'function') return;

    let fcmToken = '';
    try {
        fcmToken = String(window.AndroidBridge.getFcmToken() || '').trim();
    } catch (e) {}

    if (!fcmToken) {
        if (retries > 0) {
            setTimeout(() => syncAndroidFcmToken(retries - 1), 1500);
        }
        return;
    }

    const syncKey = `nvaritia_fcm_synced_${user.email.toLowerCase()}`;
    try {
        if (localStorage.getItem(syncKey) === fcmToken) return;
    } catch (e) {}

    try {
        const res = await fetch(`${WORKER_ORIGIN}/api/devices/register`, {
            method: 'POST',
            headers: authHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ fcmToken })
        });
        if (res.ok) {
            try { localStorage.setItem(syncKey, fcmToken); } catch (e) {}
        }
    } catch (e) {}
}

window.syncAndroidFcmToken = syncAndroidFcmToken;

function setSessionUser(user, token) {
    if (user && user.theme) applyTheme(user.theme);
    const seed = (user && (user.username || user.email || user.display_name)) || "nvaritia";
    const normalizedUser = user
        ? { ...user, pfp_url: getAvatarSrc(user.pfp_url, seed) }
        : null;
    localStorage.setItem('Nvaritia_session', JSON.stringify(normalizedUser));
    if (token) setSessionToken(token);
    syncAndroidFcmToken();
}

async function refreshSession() {
    const u = getSessionUser();
    if (!u) return null;
    try {
        const res = await fetch(`${WORKER_ORIGIN}/api/profile/${encodeURIComponent(u.email)}`);
        if (!res.ok) return u;
        const data = await res.json();
        if (data.user) {
            setSessionUser({ ...u, ...data.user });
            return getSessionUser();
        }
    } catch (e) {}
    return u;
}

function requireAuth(allowGuest = false) {
    const user = getSessionUser();
    const path = window.location.pathname;
    const onIndex = path.endsWith('index.html') || path === '/' || path.endsWith('/');
    if (!user) {
        if (allowGuest) return { email: '', username: '', display_name: '', pfp_url: getDefaultPfpUrl('guest'), guest: true };
        if (!onIndex) {
            try { sessionStorage.setItem('Nvaritia_notice', 'Please sign up or log in to continue.'); } catch (e) {}
            window.location.href = 'index.html';
        }
        return null;
    }
    if (user.theme) applyTheme(user.theme);
    syncAndroidFcmToken();
    return user;
}

function promptSignup(action) {
    try { sessionStorage.setItem('Nvaritia_notice', `Sign up for a free account to ${action}.`); } catch (e) {}
    window.location.href = 'index.html';
}

function logout() {
    localStorage.removeItem('Nvaritia_session');
    localStorage.removeItem('Nvaritia_token');
    localStorage.removeItem('Nvaritia_theme');
    window.location.href = 'index.html';
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (match) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[match];
    });
}

// ===== SHARED POST HELPERS =====
const SHARED_POST_PREFIX = "__NVARITIA_POST__:";
const _sharedPostCache = new Map();
let _shareTargetPost = null;
let _friendsCache = null;

async function ensureFriendsLoaded(force = false) {
    const user = getSessionUser();
    if (!user || !user.email) {
        _friendsCache = [];
        return _friendsCache;
    }
    if (!force && Array.isArray(_friendsCache)) return _friendsCache;
    try {
        const res = await fetch(`${WORKER_ORIGIN}/api/friends/list`, { headers: authHeaders() });
        if (!res.ok) return Array.isArray(_friendsCache) ? _friendsCache : [];
        const data = await res.json();
        _friendsCache = Array.isArray(data.friends) ? data.friends : [];
    } catch (e) {
        if (!Array.isArray(_friendsCache)) _friendsCache = [];
    }
    return _friendsCache;
}

function parseSharedPostContent(content) {
    if (!content || typeof content !== "string") return null;

    if (content.startsWith(SHARED_POST_PREFIX)) {
        try {
            const parsed = JSON.parse(content.slice(SHARED_POST_PREFIX.length));
            if (parsed && parsed.postId) return parsed;
        } catch (e) {}
    }

    const match = content.match(/[?&]post=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
        return { postId: match[1], authorUsername: "", authorDisplayName: "", content: "", mediaUrl: "" };
    }

    return null;
}

function formatInboxPreviewText(rawContent) {
    const shared = parseSharedPostContent(rawContent);
    if (!shared) return rawContent || "";
    const authorLabel = shared.authorDisplayName || (shared.authorUsername ? `@${shared.authorUsername}` : "");
    return authorLabel
        ? `Shared ${authorLabel}'s post`
        : "Shared a post";
}

function renderSharedPostBubbleHtml(shared, isSent) {
    const postId = encodeURIComponent(shared.postId);
    const targetUrl = `feed.html?post=${postId}`;
    const authorLabel = shared.authorDisplayName
        ? escapeHtml(shared.authorDisplayName)
        : (shared.authorUsername ? `@${escapeHtml(shared.authorUsername)}` : "Post on Nvaritia");
    const snippet = shared.content ? `<div class="shared-post-snippet">${escapeHtml(shared.content)}</div>` : "";
    const mediaThumb = shared.mediaUrl
        ? `<img class="shared-post-thumb" src="${escapeHtml(shared.mediaUrl)}" alt="Shared post media">`
        : "";

    return `
        <div class="chat-bubble shared-post-bubble ${isSent ? 'sent' : 'received'}" onclick="window.location.href='${targetUrl}'">
            <div class="shared-post-kicker">Shared Post • ${authorLabel}</div>
            ${snippet}
            ${mediaThumb}
            <div class="shared-post-cta">View in Feed →</div>
        </div>
    `;
}

function copyPostLinkFallback(shareUrl) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(shareUrl).then(() => showToast("Link copied")).catch(() => {
            execCopyFallback(shareUrl);
        });
        return;
    }
    execCopyFallback(shareUrl);
}

function execCopyFallback(text) {
    const temp = document.createElement('input');
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    temp.remove();
    showToast("Link copied");
}

function ensureShareFriendsModal() {
    let overlay = document.getElementById('share-friends-overlay');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'share-friends-overlay';
    overlay.className = 'ugc-overlay';
    overlay.innerHTML = `
        <div class="ugc-dialog-box">
            <div class="ugc-dialog-head">
                <span>Share to Friends</span>
                <span style="cursor:pointer;" id="share-friends-close">✕</span>
            </div>
            <div class="ugc-dialog-body">
                <div id="share-post-summary" class="share-post-preview"></div>
                <input type="text" id="share-friend-search" placeholder="Search friends..." style="padding:8px 10px; border:1px solid #ccc; border-radius:6px; font-size:13px;">
                <div id="share-friends-list" class="share-friends-list">
                    <div style="text-align:center; padding:14px; color:#666;">Loading friends...</div>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:6px;">
                    <button type="button" id="share-copy-link-btn" class="ugc-btn ugc-btn-cancel">Copy Link</button>
                    <button type="button" id="share-done-btn" class="ugc-btn ugc-btn-cancel">Done</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    const closeModal = () => { overlay.style.display = 'none'; };
    document.getElementById('share-friends-close').addEventListener('click', closeModal);
    document.getElementById('share-done-btn').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

    document.getElementById('share-friend-search').addEventListener('input', (e) => {
        renderFriendsInShareModal(e.target.value.trim().toLowerCase());
    });

    document.getElementById('share-copy-link-btn').addEventListener('click', () => {
        if (!_shareTargetPost) return;
        copyPostLinkFallback(`${window.location.origin}/feed.html?post=${encodeURIComponent(_shareTargetPost.id)}`);
    });

    return overlay;
}

function renderFriendsInShareModal(filterText = "") {
    const listEl = document.getElementById('share-friends-list');
    if (!listEl) return;

    const friends = Array.isArray(_friendsCache) ? _friendsCache : [];
    const filtered = filterText
        ? friends.filter(f =>
            getDisplayName(f).toLowerCase().includes(filterText) ||
            (f.username || "").toLowerCase().includes(filterText) ||
            (f.email || "").toLowerCase().includes(filterText)
        )
        : friends;

    if (!filtered.length) {
        listEl.innerHTML = `<p style="color:#666; text-align:center; padding:12px;">${friends.length ? "No matching friends." : "No friends yet. Add friends from their profile to share posts."}</p>`;
        return;
    }

    listEl.innerHTML = '';

    for (const friend of filtered) {
        const friendLabel = getDisplayName(friend, friend.email);
        const friendSeed = friend.username || friend.email || friendLabel;
        const avatarSrc = getAvatarSrc(friend.pfp_url, friendSeed);

        const rowEl = document.createElement('div');
        rowEl.className = 'share-friend-row';

        const metaEl = document.createElement('div');
        metaEl.className = 'share-friend-meta';

        const avatarEl = document.createElement('img');
        avatarEl.className = 'share-friend-avatar';
        avatarEl.src = avatarSrc;
        avatarEl.alt = friendLabel;
        avatarEl.onerror = () => applyAvatarFallback(avatarEl, friendSeed);

        const nameEl = document.createElement('div');
        nameEl.className = 'share-friend-name';
        nameEl.innerHTML = `${escapeHtml(friendLabel)}${renderVerifiedBadge(friend.verified)}`;

        metaEl.appendChild(avatarEl);
        metaEl.appendChild(nameEl);

        const sendBtn = document.createElement('button');
        sendBtn.type = 'button';
        sendBtn.className = 'share-friend-send-btn';
        sendBtn.innerText = 'Send';

        sendBtn.addEventListener('click', async () => {
            if (!_shareTargetPost || sendBtn.disabled) return;
            sendBtn.disabled = true;
            sendBtn.innerText = 'Sending...';
            try {
                const res = await fetch(`${WORKER_ORIGIN}/api/posts/share`, {
                    method: 'POST',
                    headers: authHeaders({ 'Content-Type': 'application/json' }),
                    body: JSON.stringify({
                        postId: _shareTargetPost.id,
                        recipientEmail: friend.email,
                        authorUsername: _shareTargetPost.username || "",
                        authorDisplayName: _shareTargetPost.displayName || _shareTargetPost.username || "",
                        snippet: _shareTargetPost.content || "",
                        mediaUrl: _shareTargetPost.mediaUrl || ""
                    })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    throw new Error(data.error || "Could not share post");
                }
                sendBtn.innerText = 'Sent';
                showToast(`Shared with ${friendLabel}`);
            } catch (err) {
                sendBtn.disabled = false;
                sendBtn.innerText = 'Send';
                showToast(err.message || "Failed to share post");
            }
        });

        rowEl.appendChild(metaEl);
        rowEl.appendChild(sendBtn);
        listEl.appendChild(rowEl);
    }
}

async function sharePost(postId) {
    const user = getSessionUser();
    if (!user || user.guest) {
        promptSignup('share posts with friends');
        return;
    }

    const post = _sharedPostCache.get(postId) || { id: postId };
    _shareTargetPost = post;

    const overlay = ensureShareFriendsModal();
    const summaryEl = document.getElementById('share-post-summary');
    const searchEl = document.getElementById('share-friend-search');
    if (searchEl) searchEl.value = '';

    const authorText = post.displayName
        ? `${escapeHtml(post.displayName)}`
        : (post.username ? `@${escapeHtml(post.username)}` : "Post");
    const bodyText = post.content ? ` — ${escapeHtml(String(post.content).slice(0, 90))}` : "";
    if (summaryEl) summaryEl.innerHTML = `<strong>${authorText}</strong>${bodyText}`;

    overlay.style.display = 'flex';
    const listEl = document.getElementById('share-friends-list');
    if (listEl) listEl.innerHTML = `<div style="text-align:center; padding:14px; color:#666;">Loading friends...</div>`;

    await ensureFriendsLoaded(true);
    renderFriendsInShareModal("");
}

window.sharePost = sharePost;
window.parseSharedPostContent = parseSharedPostContent;
window.formatInboxPreviewText = formatInboxPreviewText;
window.renderSharedPostBubbleHtml = renderSharedPostBubbleHtml;

// ===== STORIES VIEWER DRAWER (SLIDES IN FROM RIGHT) =====
let _activeStoryState = {
    ownerEmail: '',
    isOwnStory: false,
    returnUrl: ''
};

function ensureStoryViewerDrawer() {
    let drawer = document.getElementById('nv-story-viewer-drawer');
    if (drawer) return drawer;

    drawer = document.createElement('div');
    drawer.id = 'nv-story-viewer-drawer';
    drawer.className = 'nv-story-drawer';
    drawer.innerHTML = `
        <div class="nv-story-topbar">
            <div class="nv-story-top-left">
                <button type="button" class="nv-story-close-btn" id="nv-story-close-btn" aria-label="Close story">✕</button>
                <img id="nv-story-author-pfp" class="nv-story-author-pfp" src="" alt="Story author">
                <div class="nv-story-author-meta">
                    <span id="nv-story-author-name" class="nv-story-author-name"></span>
                    <span id="nv-story-time-ago" class="nv-story-time-ago"></span>
                </div>
            </div>
            <button type="button" id="nv-story-delete-btn" class="nv-story-delete-btn" style="display:none;">Delete</button>
        </div>
        <div class="nv-story-stage" id="nv-story-stage"></div>
        <div class="nv-story-reply-bar" id="nv-story-reply-bar" style="display:none;">
            <input type="text" id="nv-story-reply-input" class="nv-story-reply-input" placeholder="Reply to story..." maxlength="300">
            <button type="button" id="nv-story-reply-send" class="nv-story-reply-send">Send</button>
        </div>
    `;
    document.body.appendChild(drawer);

    document.getElementById('nv-story-close-btn').addEventListener('click', closeStoryViewerDrawer);

    document.getElementById('nv-story-delete-btn').addEventListener('click', async () => {
        const user = getSessionUser();
        if (!user || user.guest) return;
        showConfirmDialog(
            'Delete Story',
            'Delete your current story?',
            'Delete',
            async () => {
                try {
                    const res = await fetch(`${WORKER_ORIGIN}/api/stories/delete`, {
                        method: 'POST',
                        headers: authHeaders({ 'Content-Type': 'application/json' }),
                        body: JSON.stringify({})
                    });
                    if (!res.ok) throw new Error('Could not delete story');
                    closeStoryViewerDrawer();
                    showToast('Story deleted');
                    if (typeof window.onStoryUpdated === 'function') {
                        window.onStoryUpdated();
                    } else if (_activeStoryState.returnUrl) {
                        window.location.href = _activeStoryState.returnUrl;
                    }
                } catch (e) {
                    showToast(e.message || 'Failed to delete story');
                }
            }
        );
    });

    const sendReply = async () => {
        const user = getSessionUser();
        if (!user || user.guest) {
            promptSignup('reply to stories');
            return;
        }
        const input = document.getElementById('nv-story-reply-input');
        const text = (input ? input.value : '').trim();
        if (!text || !_activeStoryState.ownerEmail) return;

        const btn = document.getElementById('nv-story-reply-send');
        if (btn) btn.disabled = true;
        try {
            const res = await fetch(`${WORKER_ORIGIN}/api/stories/reply`, {
                method: 'POST',
                headers: authHeaders({ 'Content-Type': 'application/json' }),
                body: JSON.stringify({
                    ownerEmail: _activeStoryState.ownerEmail,
                    content: text
                })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Could not send reply');
            if (input) input.value = '';
            showToast('Reply sent');
        } catch (e) {
            showToast(e.message || 'Failed to send reply');
        } finally {
            if (btn) btn.disabled = false;
        }
    };

    document.getElementById('nv-story-reply-send').addEventListener('click', sendReply);
    document.getElementById('nv-story-reply-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            sendReply();
        }
    });

    return drawer;
}

function closeStoryViewerDrawer() {
    const drawer = document.getElementById('nv-story-viewer-drawer');
    if (!drawer) return;
    const vid = drawer.querySelector('video');
    if (vid) {
        try { vid.pause(); } catch (e) {}
    }
    drawer.classList.remove('open');
}

async function openStoryViewerDrawer(ownerEmail, meta = {}) {
    const cleanOwner = String(ownerEmail || '').toLowerCase().trim();
    if (!cleanOwner) return;

    const drawer = ensureStoryViewerDrawer();
    const stage = document.getElementById('nv-story-stage');
    const delBtn = document.getElementById('nv-story-delete-btn');
    const replyBar = document.getElementById('nv-story-reply-bar');
    const authorPfpEl = document.getElementById('nv-story-author-pfp');
    const authorNameEl = document.getElementById('nv-story-author-name');
    const timeAgoEl = document.getElementById('nv-story-time-ago');

    const session = getSessionUser();
    const isOwn = !!(session && !session.guest && session.email && session.email.toLowerCase() === cleanOwner);

    _activeStoryState = {
        ownerEmail: cleanOwner,
        isOwnStory: isOwn,
        returnUrl: meta.returnUrl || ''
    };

    const authorLabel = meta.displayName || meta.username || cleanOwner;
    const avatarSeed = meta.username || cleanOwner;
    if (authorPfpEl) {
        authorPfpEl.src = getAvatarSrc(meta.pfpUrl, avatarSeed);
        authorPfpEl.onerror = () => applyAvatarFallback(authorPfpEl, avatarSeed);
    }
    if (authorNameEl) {
        authorNameEl.innerHTML = `${escapeHtml(authorLabel)}${renderVerifiedBadge(meta.verified)}`;
    }
    if (timeAgoEl) timeAgoEl.innerText = 'Loading story...';
    if (stage) stage.innerHTML = '<div style="color:#aaa; font-size:14px;">Loading story...</div>';
    if (delBtn) delBtn.style.display = 'none';
    if (replyBar) replyBar.style.display = 'none';

    requestAnimationFrame(() => {
        drawer.classList.add('open');
    });

    try {
        const res = await fetch(`${WORKER_ORIGIN}/api/stories/get?email=${encodeURIComponent(cleanOwner)}`);
        const data = await res.json().catch(() => ({}));
        const story = data && data.story;
        if (!story || !story.media_url) {
            if (stage) stage.innerHTML = '<div style="color:#ccc; font-size:14px;">This story has expired or is unavailable.</div>';
            if (timeAgoEl) timeAgoEl.innerText = '';
            return;
        }

        if (timeAgoEl) {
            timeAgoEl.innerText = story.created_at ? formatTimeAgo(story.created_at) : 'Active story';
        }
        if (delBtn) delBtn.style.display = isOwn ? 'inline-block' : 'none';
        if (replyBar) replyBar.style.display = isOwn ? 'none' : 'flex';

        const isVideo = /\.(mp4|webm|mov|m4v|3gp)(\?|$)/i.test(story.media_url) || story.media_url.includes('/stories/');
        if (stage) {
            if (isVideo) {
                stage.innerHTML = `
                    <video id="nv-story-video" class="nv-story-media-video" src="${escapeHtml(story.media_url)}" autoplay playsinline controls></video>
                `;
                const vEl = document.getElementById('nv-story-video');
                if (vEl) {
                    vEl.muted = false;
                    vEl.play().catch(() => {
                        vEl.muted = true;
                        vEl.play().catch(() => {});
                    });
                }
            } else {
                stage.innerHTML = `<img class="nv-story-media-img" src="${escapeHtml(story.media_url)}" alt="Story">`;
            }
        }
    } catch (e) {
        if (stage) stage.innerHTML = '<div style="color:#ccc; font-size:14px;">Could not load story.</div>';
    }
}

window.openStoryViewerDrawer = openStoryViewerDrawer;
window.closeStoryViewerDrawer = closeStoryViewerDrawer;

// ===== CUSTOM POST VIDEO PLAYER (TAP TO PAUSE/PLAY + SEEK BAR + TIMER) =====
const _nvVideoPlayerMap = new WeakMap();

function formatVideoClock(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const total = Math.floor(seconds);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

function syncVideoHud(wrap) {
    const state = _nvVideoPlayerMap.get(wrap);
    if (!state) return;
    const { video, fillEl, timerEl, centerBtn, scrubInput } = state;
    const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
    const cur = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    const pct = dur > 0 ? Math.max(0, Math.min(100, (cur / dur) * 100)) : 0;

    if (fillEl) fillEl.style.width = `${pct}%`;
    if (scrubInput) scrubInput.value = String(Math.round(pct * 10));
    if (timerEl) {
        timerEl.innerText = `${formatVideoClock(cur)} / ${formatVideoClock(dur)}`;
    }
    if (centerBtn) {
        centerBtn.innerHTML = video.paused
            ? `<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`
            : `<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`;
        centerBtn.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
    }
    wrap.classList.toggle("is-playing", !video.paused);
}

function flashVideoHud(wrap) {
    wrap.classList.add("show-hud");
    clearTimeout(wrap._hudTimer);
    wrap._hudTimer = setTimeout(() => {
        wrap.classList.remove("show-hud");
    }, 1800);
}

function initCustomVideoPlayers(rootEl = document) {
    if (!rootEl || typeof rootEl.querySelectorAll !== "function") return;
    const wraps = rootEl.querySelectorAll(".nv-video-wrap[data-player-bound]");
    wraps.forEach(wrap => {
        if (wrap._nvBound) return;
        wrap._nvBound = true;

        const video = wrap.querySelector("video.nv-video-el");
        const centerBtn = wrap.querySelector(".nv-video-center-btn");
        const fillEl = wrap.querySelector(".nv-video-progress-fill");
        const hitEl = wrap.querySelector(".nv-video-progress-hit");
        const timerEl = wrap.querySelector(".nv-video-timer");
        if (!video) return;

        _nvVideoPlayerMap.set(wrap, { video, centerBtn, fillEl, hitEl, timerEl });

        const togglePlay = (e) => {
            if (e) e.stopPropagation();
            if (video.paused) {
                video.play().catch(() => {});
            } else {
                video.pause();
            }
            syncVideoHud(wrap);
            flashVideoHud(wrap);
        };

        video.addEventListener("click", togglePlay);
        if (centerBtn) centerBtn.addEventListener("click", togglePlay);

        video.addEventListener("play", () => {
            syncVideoHud(wrap);
            flashVideoHud(wrap);
        });
        video.addEventListener("pause", () => {
            syncVideoHud(wrap);
            wrap.classList.add("show-hud");
        });
        video.addEventListener("timeupdate", () => syncVideoHud(wrap));
        video.addEventListener("loadedmetadata", () => syncVideoHud(wrap));
        video.addEventListener("durationchange", () => syncVideoHud(wrap));

        if (hitEl) {
            let seeking = false;
            const seekFromClientX = (clientX) => {
                const rect = hitEl.getBoundingClientRect();
                if (!rect.width) return;
                const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
                if (Number.isFinite(video.duration) && video.duration > 0) {
                    video.currentTime = ratio * video.duration;
                    syncVideoHud(wrap);
                }
            };

            hitEl.addEventListener("pointerdown", (e) => {
                e.stopPropagation();
                seeking = true;
                hitEl.setPointerCapture(e.pointerId);
                seekFromClientX(e.clientX);
                flashVideoHud(wrap);
            });

            hitEl.addEventListener("pointermove", (e) => {
                if (!seeking) return;
                e.stopPropagation();
                seekFromClientX(e.clientX);
            });

            const stopSeek = (e) => {
                if (!seeking) return;
                if (e) e.stopPropagation();
                seeking = false;
            };

            hitEl.addEventListener("pointerup", stopSeek);
            hitEl.addEventListener("pointercancel", stopSeek);
        }

        syncVideoHud(wrap);
    });
}

window.initCustomVideoPlayers = initCustomVideoPlayers;

// ===== MEDIA & POSTS RENDERER =====
function isVideoMediaUrl(mediaUrl) {
    if (!mediaUrl) return false;
    const clean = String(mediaUrl).split('?')[0].toLowerCase();
    return /\.(mp4|webm|mov|m4v|3gp|ogg)$/i.test(clean);
}

function renderMediaHtml(mediaUrl, altText = "Post media") {
    if (!mediaUrl) return '';
    const safeUrl = escapeHtml(mediaUrl);
    if (isVideoMediaUrl(mediaUrl)) {
        return `
            <div class="nv-video-wrap" data-player-bound="1">
                <video class="nv-video-el" src="${safeUrl}" playsinline preload="metadata"></video>
                <button type="button" class="nv-video-center-btn" aria-label="Play video">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                </button>
                <div class="nv-video-hud">
                    <div class="nv-video-timer-row">
                        <span class="nv-video-timer">0:00 / 0:00</span>
                    </div>
                    <div class="nv-video-progress-hit" role="slider" aria-label="Seek video">
                        <div class="nv-video-progress-track">
                            <div class="nv-video-progress-fill"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    return `<img src="${safeUrl}" class="post-media" alt="${escapeHtml(altText)}">`;
}

function formatTimeAgo(dateStr) {
    if (!dateStr) return '';
    let normalized = String(dateStr).trim();
    if (!normalized.includes('T') && normalized.includes(' ')) {
        normalized = normalized.replace(' ', 'T') + 'Z';
    } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(normalized)) {
        normalized += 'Z';
    }
    const then = new Date(normalized).getTime();
    if (isNaN(then)) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000));
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return `${diffDay}d ago`;
    return new Date(then).toLocaleDateString();
}

function formatPostTextWithLinks(text) {
    const escaped = escapeHtml(text || "");
    const withMentions = escaped.replace(/(^|\s)@([a-zA-Z0-9_]+)/g, (match, prefix, handle) => {
        const cleanHandle = handle.toLowerCase();
        return `${prefix}<a href="profile.html?u=${encodeURIComponent(cleanHandle)}" onclick="goToProfile(this.href, event)" style="font-weight:700; color:inherit; text-decoration:underline;">@${escapeHtml(handle)}</a>`;
    });
    return withMentions.replace(/(^|\s)#([a-zA-Z0-9_]{1,32})/g, (match, prefix, tag) => {
        const cleanTag = tag.toLowerCase();
        return `${prefix}<a href="feed.html?tag=${encodeURIComponent(cleanTag)}" style="font-weight:700; color:inherit; text-decoration:underline;">#${escapeHtml(tag)}</a>`;
    });
}

function renderPosts(posts, containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const {
        showDelete = false,
        adminMode = false,
        emptyMessage = 'No posts found.',
        highlightPostId = null,
        onDelete = null,
        onReport = null,
        onBlock = null,
        onToggleReaction = null
    } = options;

    const currentUser = getSessionUser();
    const isGuest = !currentUser || currentUser.guest;
    const isFeedPage = window.location.pathname.endsWith('feed.html');

    container.innerHTML = '';

    if (!posts || posts.length === 0) {
        container.innerHTML = `<p style="color:#666; text-align:center; padding:24px;">${escapeHtml(emptyMessage)}</p>`;
        return;
    }

    posts.forEach(post => {
        const authorDisplayName = getDisplayName(post, post.username || post.user_email);
        const authorSeed = post.username || post.user_email || authorDisplayName;

        _sharedPostCache.set(post.id, {
            id: post.id,
            username: post.username || "",
            displayName: authorDisplayName,
            userEmail: post.user_email || "",
            content: post.content || "",
            mediaUrl: post.media_url || ""
        });

        const isOwnPost = !isGuest && currentUser && currentUser.email && post.user_email &&
            currentUser.email.toLowerCase() === post.user_email.toLowerCase();
        const canDelete = showDelete && (adminMode || isOwnPost);
        const canReportAndBlock = !isOwnPost && !adminMode;
        const isHighlighted = highlightPostId && post.id === highlightPostId;
        const hasStory = isFeedPage && Boolean(post.has_story);
        const avatarSrc = getAvatarSrc(post.pfp_url, authorSeed);

        const postDiv = document.createElement('div');
        postDiv.className = isHighlighted ? 'post-box highlighted' : 'post-box';
        postDiv.dataset.postId = post.id;

        const profileHref = `profile.html?u=${encodeURIComponent(post.username || post.user_email)}`;
        const timeAgoStr = formatTimeAgo(post.created_at);

        let topMenuHtml = '';
        if (canDelete || canReportAndBlock) {
            topMenuHtml = `
                <div class="post-menu-container">
                    <div class="post-menu-btn" onclick="togglePostMenu('${post.id}', event)">⋮</div>
                    <div id="menu-${post.id}" class="post-menu-dropdown">
                        ${canDelete ? `<div class="post-menu-item delete" onclick="handleDeleteClick('${post.id}')">Delete Post</div>` : ''}
                        ${canReportAndBlock ? `
                            <div class="post-menu-item" onclick="handleReportClick('${post.id}')">Report Post</div>
                            <div class="post-menu-item block" onclick="handleBlockClick('${escapeHtml(post.user_email)}', '${escapeHtml(authorDisplayName)}')">Block User</div>
                        ` : ''}
                    </div>
                </div>
            `;
        }

        const likeCount = post.likes_count || 0;
        const dislikeCount = post.dislikes_count || 0;
        const commentCount = post.comments_count || 0;

        postDiv.innerHTML = `
            <div class="post-header">
                <div class="post-author-group">
                    <div class="feed-avatar-container${hasStory ? ' has-story' : ''}" data-story-owner="${escapeHtml((post.user_email || '').toLowerCase())}">
                        <img src="${avatarSrc}" data-avatar-seed="${escapeHtml(authorSeed)}" alt="${escapeHtml(authorDisplayName)}" class="post-avatar">
                    </div>
                    <div class="post-author-info">
                        <a href="${profileHref}" onclick="goToProfile(this.href, event)" class="post-author-name-link">
                            <span class="post-meta">${escapeHtml(authorDisplayName)}${renderVerifiedBadge(post.verified)}</span>
                        </a>
                        ${timeAgoStr ? `<span class="post-time-ago">${escapeHtml(timeAgoStr)}</span>` : ''}
                    </div>
                </div>
                ${topMenuHtml}
            </div>
            ${post.content ? `<div class="post-content">${formatPostTextWithLinks(post.content)}</div>` : ''}
            ${renderMediaHtml(post.media_url, `Media by ${authorDisplayName}`)}
            <div class="post-actions">
                <div class="reaction-group">
                    <button id="like-btn-${post.id}" class="reaction-btn" onclick="handleReactionClick('${post.id}', 'like')">
                        <svg class="reaction-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
                        <span id="like-count-${post.id}">${likeCount}</span>
                    </button>
                    <button id="dislike-btn-${post.id}" class="reaction-btn" onclick="handleReactionClick('${post.id}', 'dislike')">
                        <svg class="reaction-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"></path></svg>
                        <span id="dislike-count-${post.id}">${dislikeCount}</span>
                    </button>
                    <button class="reaction-btn" onclick="openCommentsDrawer('${post.id}')">
                        <svg class="reaction-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                        <span id="comment-count-${post.id}">${commentCount}</span>
                    </button>
                </div>
                <button class="reaction-btn" onclick="sharePost('${post.id}')" title="Share post">
                    <svg class="reaction-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                </button>
            </div>
        `;

        const avatarImgEl = postDiv.querySelector('.post-avatar');
        if (avatarImgEl) {
            avatarImgEl.addEventListener('error', () => applyAvatarFallback(avatarImgEl, authorSeed));
        }

        const avatarContainer = postDiv.querySelector('.feed-avatar-container');
        if (avatarContainer) {
            avatarContainer.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (isFeedPage && hasStory && post.user_email) {
                    openStoryViewerDrawer(post.user_email, {
                        username: post.username,
                        displayName: authorDisplayName,
                        pfpUrl: avatarSrc,
                        verified: post.verified
                    });
                } else {
                    goToProfile(profileHref, e);
                }
            });
        }

        container.appendChild(postDiv);
    });

    initCustomVideoPlayers(container);
    syncUniversalAvatars(container);

    window._postCallbacks = { onDelete, onReport, onBlock, onToggleReaction };
}

function togglePostMenu(postId, event) {
    event.stopPropagation();
    const menu = document.getElementById(`menu-${postId}`);
    if (!menu) return;
    document.querySelectorAll('.post-menu-dropdown.open').forEach(el => {
        if (el.id !== `menu-${postId}`) el.classList.remove('open');
    });
    menu.classList.toggle('open');
}

document.addEventListener('click', () => {
    document.querySelectorAll('.post-menu-dropdown.open').forEach(el => el.classList.remove('open'));
});

function handleDeleteClick(postId) {
    const user = getSessionUser();
    if (!user || user.guest) { promptSignup('delete posts'); return; }
    const cb = window._postCallbacks && window._postCallbacks.onDelete;
    if (cb) cb(postId);
}

function handleReportClick(postId) {
    const user = getSessionUser();
    if (!user || user.guest) { promptSignup('report posts'); return; }
    const cb = window._postCallbacks && window._postCallbacks.onReport;
    if (cb) cb(postId);
    else openReportModal(postId);
}

function handleBlockClick(blockedEmail, blockedLabel) {
    const user = getSessionUser();
    if (!user || user.guest) { promptSignup('block users'); return; }
    const cb = window._postCallbacks && window._postCallbacks.onBlock;
    if (cb) cb(blockedEmail, blockedLabel);
    else blockUser(blockedEmail, blockedLabel);
}

function handleReactionClick(postId, reaction) {
    const user = getSessionUser();
    if (!user || user.guest) { promptSignup('react to posts'); return; }
    const cb = window._postCallbacks && window._postCallbacks.onToggleReaction;
    if (cb) cb(postId, reaction);
    else toggleReaction(postId, reaction);
}

async function toggleReaction(postId, reaction) {
    const user = requireAuth();
    if (!user) return;
    const likeBtn = document.getElementById(`like-btn-${postId}`);
    const dislikeBtn = document.getElementById(`dislike-btn-${postId}`);
    const likeCountEl = document.getElementById(`like-count-${postId}`);
    const dislikeCountEl = document.getElementById(`dislike-count-${postId}`);

    const wasLike = likeBtn && likeBtn.classList.contains('active-like');
    const wasDislike = dislikeBtn && dislikeBtn.classList.contains('active-dislike');
    let curLikes = parseInt(likeCountEl ? likeCountEl.innerText : '0', 10) || 0;
    let curDislikes = parseInt(dislikeCountEl ? dislikeCountEl.innerText : '0', 10) || 0;

    if (reaction === 'like') {
        if (wasLike) { curLikes = Math.max(0, curLikes - 1); likeBtn.classList.remove('active-like'); }
        else { curLikes++; likeBtn.classList.add('active-like'); if (wasDislike) { curDislikes = Math.max(0, curDislikes - 1); dislikeBtn.classList.remove('active-dislike'); } }
    } else {
        if (wasDislike) { curDislikes = Math.max(0, curDislikes - 1); dislikeBtn.classList.remove('active-dislike'); }
        else { curDislikes++; dislikeBtn.classList.add('active-dislike'); if (wasLike) { curLikes = Math.max(0, curLikes - 1); likeBtn.classList.remove('active-like'); } }
    }
    if (likeCountEl) likeCountEl.innerText = curLikes;
    if (dislikeCountEl) dislikeCountEl.innerText = curDislikes;

    try {
        const res = await fetch(`${WORKER_ORIGIN}/api/reactions/toggle`, {
            method: 'POST',
            headers: authHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ postId, reaction })
        });
        const data = await res.json();
        if (res.ok) {
            if (likeCountEl) likeCountEl.innerText = data.likes;
            if (dislikeCountEl) dislikeCountEl.innerText = data.dislikes;
            if (likeBtn) likeBtn.classList.toggle('active-like', data.userReaction === 'like');
            if (dislikeBtn) dislikeBtn.classList.toggle('active-dislike', data.userReaction === 'dislike');
        }
    } catch (e) {}
}

// ===== REPORT MODAL & BLOCK USER =====
let currentReportingPostId = null;
const REPORT_REASONS = [
    "Spam or misleading content",
    "Harassment or bullying",
    "Hate speech or discrimination",
    "Violence or dangerous acts",
    "Adult or sexually explicit content",
    "Other policy violation"
];

function openReportModal(postId) {
    currentReportingPostId = postId;
    let overlay = document.getElementById('ugc-report-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'ugc-report-overlay';
        overlay.className = 'ugc-overlay';
        const optionsHtml = REPORT_REASONS.map((reason, idx) => `
            <label class="report-option">
                <input type="radio" name="ugc_report_reason" value="${escapeHtml(reason)}" ${idx === 0 ? 'checked' : ''}>
                <span>${escapeHtml(reason)}</span>
            </label>
        `).join('');
        overlay.innerHTML = `
            <div class="ugc-dialog-box">
                <div class="ugc-dialog-head">
                    <span>Report Post</span>
                    <span style="cursor:pointer;" onclick="closeReportModal()">✕</span>
                </div>
                <div class="ugc-dialog-body">
                    <p style="color:#666; margin-bottom:4px;">Why are you reporting this post?</p>
                    ${optionsHtml}
                    <div style="display:flex; gap:8px; margin-top:10px; justify-content:flex-end;">
                        <div class="ugc-btn ugc-btn-cancel" onclick="closeReportModal()">Cancel</div>
                        <div id="ugc-submit-report-btn" class="ugc-btn ugc-btn-danger" onclick="submitReport()">Submit Report</div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
    }
    overlay.style.display = 'flex';
}

function closeReportModal() {
    const overlay = document.getElementById('ugc-report-overlay');
    if (overlay) overlay.style.display = 'none';
    currentReportingPostId = null;
}

async function submitReport() {
    const user = requireAuth();
    if (!user || !currentReportingPostId) return;
    const checked = document.querySelector('input[name="ugc_report_reason"]:checked');
    const reason = checked ? checked.value : 'Inappropriate content';
    const btn = document.getElementById('ugc-submit-report-btn');
    if (btn) btn.innerText = 'Submitting...';
    try {
        const res = await fetch(`${WORKER_ORIGIN}/api/reports/create`, {
            method: 'POST',
            headers: authHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ postId: currentReportingPostId, reason })
        });
        const data = await res.json();
        if (res.ok) {
            closeReportModal();
            showToast(data.message || 'Report submitted.');
        } else {
            showToast(data.error || 'Failed to submit report.');
        }
    } catch (e) {
        showToast('Network error submitting report.');
    } finally {
        if (btn) btn.innerText = 'Submit Report';
    }
}

async function blockUser(blockedEmail, blockedLabel, onSuccessCallback = null) {
    const user = requireAuth();
    if (!user) return;
    const displayTarget = blockedLabel || blockedEmail;
    showConfirmDialog(
        `Block ${displayTarget}`,
        `Block ${displayTarget}? You will no longer see their posts or messages, and they will not be able to message you.`,
        'Block User',
        async () => {
            try {
                const res = await fetch(`${WORKER_ORIGIN}/api/users/block`, {
                    method: 'POST',
                    headers: authHeaders({ 'Content-Type': 'application/json' }),
                    body: JSON.stringify({ blockedEmail })
                });
                const data = await res.json();
                if (res.ok) {
                    showToast(`${displayTarget} has been blocked.`);
                    if (typeof onSuccessCallback === 'function') onSuccessCallback();
                    else if (typeof loadFeed === 'function') loadFeed();
                    else if (typeof loadProfile === 'function') loadProfile();
                } else {
                    showToast(data.error || 'Failed to block user.');
                }
            } catch (e) {
                showToast('Network error blocking user.');
            }
        }
    );
}

// ===== COMMENTS SLIDE-IN DRAWER, STICKERS & FRIEND-ONLY @MENTIONS =====
let activeCommentPostId = null;
let activeReplyParentId = null;
let activeReplyTargetUser = null;
let activeStickerTab = "most_used";
let mostUsedOffset = 0;

const STICKER_PREFIX = "__STICKER__:";
const COMMENT_IMG_PREFIX = "__COMMENT_IMG__:";

const DEFAULT_COMMENT_STICKERS = [
    "😂", "🔥", "❤️", "😭", "💀", "🙏",
    "👏", "😍", "🤔", "👀", "💯", "🎉",
    "😮", "😢", "🤝", "🫡", "✨", "😎"
];

let _stickerLibraryState = {
    loaded: false,
    mostUsedStickers: [],
    stickers: [],
    savedUrls: new Set()
};

function isImageStickerUrl(url) {
    if (!url || typeof url !== "string") return false;
    const s = url.trim();
    return /^https?:\/\//i.test(s) || /^data:image\/(webp|png|jpeg|jpg|gif);base64,/i.test(s);
}

function isCommentImagePayload(content) {
    return typeof content === "string" && content.startsWith(COMMENT_IMG_PREFIX);
}

function getCommentImageUrl(content) {
    if (!isCommentImagePayload(content)) return "";
    return content.slice(COMMENT_IMG_PREFIX.length).trim();
}

function isStickerPayload(content) {
    if (!content || typeof content !== "string") return false;
    const trimmed = content.trim();
    if (trimmed.startsWith(STICKER_PREFIX)) {
        const payload = trimmed.slice(STICKER_PREFIX.length).trim();
        return DEFAULT_COMMENT_STICKERS.includes(payload) || isImageStickerUrl(payload);
    }
    return DEFAULT_COMMENT_STICKERS.includes(trimmed);
}

function getStickerValue(content) {
    if (!content) return "";
    const trimmed = content.trim();
    if (trimmed.startsWith(STICKER_PREFIX)) {
        return trimmed.slice(STICKER_PREFIX.length).trim();
    }
    return trimmed;
}

function buildMostUsedRanking() {
    const rankMap = new Map();

    DEFAULT_COMMENT_STICKERS.forEach((em, idx) => {
        rankMap.set(em, {
            url: em,
            isImage: false,
            count: Math.max(1, 20 - idx)
        });
    });

    for (const s of (_stickerLibraryState.mostUsedStickers || [])) {
        if (!s || !s.url) continue;
        const u = String(s.url).trim();
        rankMap.set(u, {
            url: u,
            isImage: isImageStickerUrl(u),
            count: (Number(s.use_count) || 1) + 50
        });
    }

    for (const s of (_stickerLibraryState.stickers || [])) {
        if (!s || !s.url) continue;
        const u = String(s.url).trim();
        const existing = rankMap.get(u);
        const cnt = Number(s.use_count) || 1;
        if (!existing || cnt > existing.count) {
            rankMap.set(u, {
                url: u,
                isImage: isImageStickerUrl(u),
                count: cnt
            });
        }
    }

    return [...rankMap.values()]
        .sort((a, b) => b.count - a.count)
        .slice(0, 12);
}

async function fetchStickerLibrary(force = false) {
    const user = getSessionUser();
    const queryEmail = user && user.email ? encodeURIComponent(user.email.toLowerCase()) : "";
    if (_stickerLibraryState.loaded && !force) return _stickerLibraryState;

    try {
        const res = await fetch(`${WORKER_ORIGIN}/api/stickers/list?email=${queryEmail}`, {
            headers: authHeaders()
        });
        if (!res.ok) return _stickerLibraryState;
        const data = await res.json();
        _stickerLibraryState.loaded = true;
        _stickerLibraryState.mostUsedStickers = Array.isArray(data.mostUsedStickers) ? data.mostUsedStickers : [];
        _stickerLibraryState.stickers = Array.isArray(data.stickers) ? data.stickers : [];
        _stickerLibraryState.savedUrls = new Set(Array.isArray(data.savedUrls) ? data.savedUrls : []);
    } catch (e) {}
    return _stickerLibraryState;
}

async function toggleSaveStickerInCollection(stickerValue, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const user = getSessionUser();
    if (!user || user.guest) {
        promptSignup('save stickers to your collection');
        return;
    }
    const cleanVal = String(stickerValue || "").trim();
    if (!cleanVal) return;

    const currentlySaved = _stickerLibraryState.savedUrls.has(cleanVal);
    const nextSaved = !currentlySaved;

    if (nextSaved) _stickerLibraryState.savedUrls.add(cleanVal);
    else _stickerLibraryState.savedUrls.delete(cleanVal);
    renderStickerPanel();

    try {
        const res = await fetch(`${WORKER_ORIGIN}/api/stickers/save`, {
            method: 'POST',
            headers: authHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ url: cleanVal, saved: nextSaved })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data.error || "Failed to update saved sticker");
        }
        showToast(nextSaved ? "Saved to your stickers" : "Removed from saved stickers");
    } catch (e) {
        if (currentlySaved) _stickerLibraryState.savedUrls.add(cleanVal);
        else _stickerLibraryState.savedUrls.delete(cleanVal);
        renderStickerPanel();
        showToast(e.message || "Could not update saved sticker");
    }
}

window.toggleSaveStickerInCollection = toggleSaveStickerInCollection;

function syncComposerVisualState() {
    const form = document.getElementById('comment-submit-form');
    const input = document.getElementById('comment-input');
    if (!form || !input) return;

    const hasText = input.value.trim().length > 0;
    const isFocused = document.activeElement === input;
    const shouldExpand = hasText || isFocused;

    form.classList.toggle('composer-typing', shouldExpand);
}

function updateCommentComposerUserPfp() {
    const pfpEl = document.getElementById('comment-composer-pfp');
    if (!pfpEl) return;
    const user = getSessionUser();
    const seed = (user && (user.username || user.email || user.display_name)) || "nvaritia";
    pfpEl.src = getAvatarSrc(user && user.pfp_url, seed);
    pfpEl.onerror = () => applyAvatarFallback(pfpEl, seed);
}

function closeFriendMentionDropdown() {
    const box = document.getElementById('friend-mention-dropdown');
    if (box) {
        box.classList.remove('open');
        box.innerHTML = '';
    }
}

function insertFriendMention(username) {
    const input = document.getElementById('comment-input');
    if (!input) return;

    const val = input.value;
    const caret = typeof input.selectionStart === 'number' ? input.selectionStart : val.length;
    const beforeCaret = val.slice(0, caret);
    const afterCaret = val.slice(caret);
    const atMatch = beforeCaret.match(/(^|\s)@([a-zA-Z0-9_]*)$/);

    let nextVal = val;
    let nextPos = caret;
    if (atMatch) {
        const prefix = atMatch[1] || '';
        const startIdx = caret - atMatch[0].length;
        const insertion = `${prefix}@${username} `;
        nextVal = val.slice(0, startIdx) + insertion + afterCaret;
        nextPos = startIdx + insertion.length;
    } else {
        const needsSpace = beforeCaret.length > 0 && !/\s$/.test(beforeCaret);
        const insertion = `${needsSpace ? ' ' : ''}@${username} `;
        nextVal = beforeCaret + insertion + afterCaret;
        nextPos = beforeCaret.length + insertion.length;
    }

    input.value = nextVal;
    closeFriendMentionDropdown();
    syncComposerVisualState();
    input.focus();
    try { input.setSelectionRange(nextPos, nextPos); } catch (e) {}
}

async function handleCommentMentionInput() {
    const input = document.getElementById('comment-input');
    const box = document.getElementById('friend-mention-dropdown');
    if (!input || !box) return;

    const user = getSessionUser();
    if (!user || user.guest) {
        closeFriendMentionDropdown();
        return;
    }

    const val = input.value;
    const caret = typeof input.selectionStart === 'number' ? input.selectionStart : val.length;
    const beforeCaret = val.slice(0, caret);
    const atMatch = beforeCaret.match(/(^|\s)@([a-zA-Z0-9_]*)$/);

    if (!atMatch) {
        closeFriendMentionDropdown();
        return;
    }

    const query = (atMatch[2] || '').toLowerCase();
    const friends = await ensureFriendsLoaded(false);

    const matches = friends.filter(f => {
        const uname = (f.username || '').toLowerCase();
        const dname = getDisplayName(f).toLowerCase();
        return uname.startsWith(query) || uname.includes(query) || dname.includes(query);
    }).slice(0, 8);

    if (!matches.length) {
        closeFriendMentionDropdown();
        return;
    }

    box.innerHTML = '';
    for (const f of matches) {
        const label = getDisplayName(f, f.username);
        const uname = f.username || '';
        const seed = uname || f.email || label;
        const item = document.createElement('div');
        item.className = 'friend-mention-item';

        const img = document.createElement('img');
        img.className = 'friend-mention-avatar';
        img.src = getAvatarSrc(f.pfp_url, seed);
        img.alt = label;
        img.onerror = () => applyAvatarFallback(img, seed);

        const textSpan = document.createElement('span');
        textSpan.innerHTML = `${escapeHtml(label)} <span style="opacity:0.65; font-size:12px;">@${escapeHtml(uname)}</span>`;

        item.appendChild(img);
        item.appendChild(textSpan);
        item.addEventListener('mousedown', (e) => {
            e.preventDefault();
            insertFriendMention(uname);
        });
        box.appendChild(item);
    }

    box.classList.add('open');
}

function triggerFriendTagButton() {
    const user = getSessionUser();
    if (!user || user.guest) {
        promptSignup('tag friends in comments');
        return;
    }
    const input = document.getElementById('comment-input');
    if (!input) return;

    const val = input.value;
    const caret = typeof input.selectionStart === 'number' ? input.selectionStart : val.length;
    const beforeCaret = val.slice(0, caret);
    const afterCaret = val.slice(caret);
    const needsSpace = beforeCaret.length > 0 && !/\s$/.test(beforeCaret);
    const addition = `${needsSpace ? ' ' : ''}@`;

    input.value = beforeCaret + addition + afterCaret;
    const nextPos = beforeCaret.length + addition.length;
    syncComposerVisualState();
    input.focus();
    try { input.setSelectionRange(nextPos, nextPos); } catch (e) {}
    handleCommentMentionInput();
}

function formatCommentTextWithMentions(rawText) {
    const escaped = escapeHtml(rawText || "");
    return escaped.replace(/(^|\s)@([a-zA-Z0-9_]+)/g, (match, prefix, handle) => {
        const cleanHandle = handle.toLowerCase();
        return `${prefix}<a href="profile.html?u=${encodeURIComponent(cleanHandle)}" onclick="goToProfile(this.href, event)" class="comment-mention-link">@${escapeHtml(handle)}</a>`;
    });
}

function ensureCommentsDrawer() {
    let drawer = document.getElementById('comments-drawer');
    if (drawer) return drawer;

    drawer = document.createElement('div');
    drawer.id = 'comments-drawer';
    drawer.className = 'comments-drawer';
    drawer.innerHTML = `
        <div class="drawer-header">
            <button type="button" class="comments-back-btn" onclick="closeCommentsDrawer()" aria-label="Back to feed">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <span>Comments</span>
        </div>
        <div class="drawer-body">
            <div id="comments-container" class="comments-container"></div>
            <div id="comment-sticker-panel"></div>
            <div id="friend-mention-dropdown" class="friend-mention-box"></div>
            <form id="comment-submit-form" onsubmit="submitComment(event)">
                <div class="composer-top-row">
                    <img id="comment-composer-pfp" class="composer-user-pfp" src="${getDefaultPfpUrl('nvaritia')}" alt="Your avatar">
                    <input type="text" id="comment-input" placeholder="Add a comment..." autocomplete="off">
                </div>
                <div class="composer-bottom-bar">
                    <div class="composer-actions-row">
                        <button type="button" id="comment-tag-btn" class="composer-icon-btn" onclick="triggerFriendTagButton()" title="Tag a friend (@)" aria-label="Tag a friend">
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"></path></svg>
                        </button>
                        <button type="button" id="comment-sticker-toggle-btn" class="composer-icon-btn" onclick="toggleStickerPanel(event)" title="Stickers" aria-label="Stickers">
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"></path><polyline points="14 3 14 9 20 9"></polyline></svg>
                        </button>
                        <button type="button" id="comment-img-btn" class="composer-icon-btn" onclick="triggerCommentImageUpload()" title="Attach photo" aria-label="Attach photo">
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                        </button>
                        <input type="file" id="comment-image-file-input" accept="image/*" style="display:none;" onchange="handleCommentImageSelected(event)">
                        <input type="file" id="comment-sticker-file-input" accept="image/*" style="display:none;" onchange="handleStickerImageSelected(event)">
                    </div>
                    <button type="submit" id="comment-post-btn" class="comment-post-btn">Post</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(drawer);

    const inputEl = document.getElementById('comment-input');
    if (inputEl) {
        inputEl.addEventListener('focus', () => {
            syncComposerVisualState();
            handleCommentMentionInput();
        });
        inputEl.addEventListener('blur', () => {
            setTimeout(() => {
                closeFriendMentionDropdown();
                syncComposerVisualState();
            }, 140);
        });
        inputEl.addEventListener('input', () => {
            syncComposerVisualState();
            handleCommentMentionInput();
        });
        inputEl.addEventListener('click', () => {
            syncComposerVisualState();
            handleCommentMentionInput();
        });
    }

    updateCommentComposerUserPfp();
    renderStickerPanel();
    return drawer;
}

function renderStickerCardNode(stickerVal, isImg, showSaveBtn = true) {
    const card = document.createElement('div');
    card.className = isImg ? 'comment-sticker-card img-sticker' : 'comment-sticker-card';
    card.title = isImg ? 'Send sticker' : `Send ${stickerVal}`;

    if (isImg) {
        const img = document.createElement('img');
        img.src = getAvatarSrc(stickerVal, 'sticker');
        img.alt = 'Sticker';
        img.onerror = () => { img.src = getFallbackSvgDataUri('sticker'); };
        card.appendChild(img);
    } else {
        card.textContent = stickerVal;
    }

    card.addEventListener('click', (e) => {
        if (e.target && e.target.classList.contains('sticker-save-badge')) return;
        sendStickerComment(stickerVal);
    });

    if (showSaveBtn) {
        const isSaved = _stickerLibraryState.savedUrls.has(stickerVal);
        const saveBadge = document.createElement('button');
        saveBadge.type = 'button';
        saveBadge.className = `sticker-save-badge${isSaved ? ' saved' : ''}`;
        saveBadge.title = isSaved ? 'Remove from your stickers' : 'Save to your stickers';
        saveBadge.textContent = isSaved ? '✓' : '+';
        saveBadge.addEventListener('click', (e) => toggleSaveStickerInCollection(stickerVal, e));
        card.appendChild(saveBadge);
    }

    return card;
}

function renderStickerPanel() {
    const panel = document.getElementById('comment-sticker-panel');
    if (!panel) return;
    panel.innerHTML = '';

    const tabsRow = document.createElement('div');
    tabsRow.className = 'sticker-tabs-row';

    const tabGroup = document.createElement('div');
    tabGroup.className = 'sticker-tab-group';

    const tabs = [
        { id: 'most_used', label: 'Most Used' },
        { id: 'all_uploaded', label: 'All Stickers' },
        { id: 'my_saved', label: 'My Stickers' }
    ];

    for (const t of tabs) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `sticker-tab-btn${activeStickerTab === t.id ? ' active' : ''}`;
        btn.textContent = t.label;
        btn.addEventListener('click', () => {
            activeStickerTab = t.id;
            renderStickerPanel();
        });
        tabGroup.appendChild(btn);
    }

    const uploadBtn = document.createElement('button');
    uploadBtn.type = 'button';
    uploadBtn.className = 'comment-sticker-upload-btn';
    uploadBtn.textContent = '+ Upload Sticker';
    uploadBtn.addEventListener('click', triggerStickerImageUpload);

    tabsRow.appendChild(tabGroup);
    tabsRow.appendChild(uploadBtn);
    panel.appendChild(tabsRow);

    if (activeStickerTab === 'most_used') {
        const header = document.createElement('div');
        header.className = 'sticker-section-header';
        header.innerHTML = `<span>Most Used</span>`;
        const browseBtn = document.createElement('button');
        browseBtn.type = 'button';
        browseBtn.className = 'sticker-browse-link';
        browseBtn.textContent = 'Browse All Stickers →';
        browseBtn.addEventListener('click', () => {
            activeStickerTab = 'all_uploaded';
            renderStickerPanel();
        });
        header.appendChild(browseBtn);
        panel.appendChild(header);

        const ranked = buildMostUsedRanking();
        if (!ranked.length) {
            const empty = document.createElement('div');
            empty.style.cssText = 'font-size:12px; color:#666; padding:6px;';
            empty.textContent = 'No stickers yet.';
            panel.appendChild(empty);
            return;
        }

        if (mostUsedOffset >= ranked.length) mostUsedOffset = 0;

        const strip = document.createElement('div');
        strip.className = 'most-used-strip';

        const visibleCount = Math.min(4, ranked.length);
        for (let i = 0; i < visibleCount; i++) {
            const item = ranked[(mostUsedOffset + i) % ranked.length];
            strip.appendChild(renderStickerCardNode(item.url, item.isImage, true));
        }

        const nextArrowBtn = document.createElement('button');
        nextArrowBtn.type = 'button';
        nextArrowBtn.className = 'most-used-arrow-btn';
        nextArrowBtn.title = 'Next stickers';
        nextArrowBtn.setAttribute('aria-label', 'Next stickers');
        nextArrowBtn.textContent = '→';
        nextArrowBtn.addEventListener('click', () => {
            mostUsedOffset = (mostUsedOffset + 1) % ranked.length;
            renderStickerPanel();
        });
        strip.appendChild(nextArrowBtn);

        panel.appendChild(strip);
        return;
    }

    if (activeStickerTab === 'all_uploaded') {
        const header = document.createElement('div');
        header.className = 'sticker-section-header';
        header.innerHTML = `<span>All Uploaded Stickers</span><span>Tap to send • + to save</span>`;
        panel.appendChild(header);

        const grid = document.createElement('div');
        grid.className = 'comment-sticker-grid';

        const uploadedList = Array.isArray(_stickerLibraryState.stickers) ? _stickerLibraryState.stickers : [];
        const seen = new Set();

        for (const s of uploadedList) {
            if (!s || !s.url) continue;
            const u = String(s.url).trim();
            if (seen.has(u)) continue;
            seen.add(u);
            grid.appendChild(renderStickerCardNode(u, isImageStickerUrl(u), true));
        }

        for (const em of DEFAULT_COMMENT_STICKERS) {
            if (seen.has(em)) continue;
            seen.add(em);
            grid.appendChild(renderStickerCardNode(em, false, true));
        }

        panel.appendChild(grid);
        return;
    }

    const header = document.createElement('div');
    header.className = 'sticker-section-header';
    header.innerHTML = `<span>My Saved Stickers</span><span>Your personal collection</span>`;
    panel.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'comment-sticker-grid';

    const savedList = [..._stickerLibraryState.savedUrls];
    if (!savedList.length) {
        const empty = document.createElement('div');
        empty.style.cssText = 'font-size:12px; color:#666; padding:6px;';
        empty.textContent = 'No saved stickers yet. Tap + on any sticker or upload your own.';
        grid.appendChild(empty);
    } else {
        for (const u of savedList) {
            grid.appendChild(renderStickerCardNode(u, isImageStickerUrl(u), true));
        }
    }

    panel.appendChild(grid);
}

async function toggleStickerPanel(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const user = getSessionUser();
    if (!user || user.guest) {
        promptSignup('use stickers in comments');
        return;
    }
    const panel = document.getElementById('comment-sticker-panel');
    const btn = document.getElementById('comment-sticker-toggle-btn');
    if (!panel) return;
    const isOpen = panel.classList.toggle('open');
    if (btn) btn.classList.toggle('active', isOpen);
    if (isOpen) {
        await fetchStickerLibrary(true);
        renderStickerPanel();
    }
}

function triggerStickerImageUpload() {
    const user = getSessionUser();
    if (!user || user.guest) {
        promptSignup('upload stickers');
        return;
    }
    const fileInput = document.getElementById('comment-sticker-file-input');
    if (!fileInput) return;
    fileInput.value = '';
    fileInput.click();
}

function triggerCommentImageUpload() {
    const user = getSessionUser();
    if (!user || user.guest) {
        promptSignup('attach images to comments');
        return;
    }
    const fileInput = document.getElementById('comment-image-file-input');
    if (!fileInput) return;
    fileInput.value = '';
    fileInput.click();
}

async function handleCommentImageSelected(event) {
    const file = event && event.target && event.target.files && event.target.files[0];
    if (!file || !activeCommentPostId) return;

    if (file.size > 5 * 1024 * 1024) {
        showToast("Image must be 5MB or smaller.");
        return;
    }
    if (!file.type || !file.type.startsWith("image/")) {
        showToast("Please select an image file.");
        return;
    }

    showToast("Uploading photo...");
    try {
        const fd = new FormData();
        fd.append("media", file);
        const res = await fetch(`${WORKER_ORIGIN}/api/comments/sticker`, {
            method: "POST",
            headers: authHeaders(),
            body: fd
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data.error || "Failed to upload photo");
        }
        const imgUrl = data.url || data.sticker_url || data.media_url;
        if (!imgUrl) {
            throw new Error("Upload succeeded but no image URL returned");
        }
        await postCommentPayload(`${COMMENT_IMG_PREFIX}${imgUrl}`);
    } catch (err) {
        showToast(err.message || "Failed to attach photo");
    }
}

async function handleStickerImageSelected(event) {
    const file = event && event.target && event.target.files && event.target.files[0];
    if (!file || !activeCommentPostId) return;

    if (file.size > 5 * 1024 * 1024) {
        showToast("Sticker image must be 5MB or smaller.");
        return;
    }
    if (!file.type || !file.type.startsWith("image/")) {
        showToast("Please select an image file.");
        return;
    }

    showToast("Uploading sticker...");
    try {
        const fd = new FormData();
        fd.append("media", file);
        const res = await fetch(`${WORKER_ORIGIN}/api/comments/sticker`, {
            method: "POST",
            headers: authHeaders(),
            body: fd
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data.error || "Failed to upload sticker");
        }
        const stickerUrl = data.url || data.sticker_url || data.media_url;
        if (!stickerUrl) {
            throw new Error("Sticker upload succeeded but no URL returned");
        }

        await fetch(`${WORKER_ORIGIN}/api/stickers/create`, {
            method: "POST",
            headers: authHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ url: stickerUrl, incrementUse: true })
        }).catch(() => {});

        _stickerLibraryState.savedUrls.add(stickerUrl);
        _stickerLibraryState.loaded = false;
        await fetchStickerLibrary(true);
        renderStickerPanel();

        await sendStickerComment(stickerUrl);
    } catch (err) {
        showToast(err.message || "Failed to upload sticker");
    }
}

function openCommentsDrawer(postId) {
    const drawer = ensureCommentsDrawer();
    activeCommentPostId = postId;
    activeReplyParentId = null;
    activeReplyTargetUser = null;
    closeFriendMentionDropdown();
    updateCommentComposerUserPfp();

    const input = document.getElementById('comment-input');
    if (input) {
        input.placeholder = 'Add a comment...';
        input.value = '';
    }
    syncComposerVisualState();

    const panel = document.getElementById('comment-sticker-panel');
    const toggleBtn = document.getElementById('comment-sticker-toggle-btn');
    if (panel) panel.classList.remove('open');
    if (toggleBtn) toggleBtn.classList.remove('active');

    requestAnimationFrame(() => {
        drawer.classList.add('open');
    });
    loadComments(postId);
    ensureFriendsLoaded(false);
    fetchStickerLibrary(false).then(() => renderStickerPanel());
}

function closeCommentsDrawer() {
    const drawer = document.getElementById('comments-drawer');
    if (drawer) drawer.classList.remove('open');
    const panel = document.getElementById('comment-sticker-panel');
    const toggleBtn = document.getElementById('comment-sticker-toggle-btn');
    if (panel) panel.classList.remove('open');
    if (toggleBtn) toggleBtn.classList.remove('active');
    closeFriendMentionDropdown();
    activeCommentPostId = null;
    activeReplyParentId = null;
    activeReplyTargetUser = null;
}

function setReplyTarget(commentId, displayName) {
    const user = getSessionUser();
    if (!user || user.guest) { promptSignup('reply to comments'); return; }
    activeReplyParentId = commentId;
    activeReplyTargetUser = displayName;
    const input = document.getElementById('comment-input');
    if (input) {
        input.placeholder = `Replying to ${displayName}...`;
        syncComposerVisualState();
        input.focus();
    }
}

async function loadComments(postId) {
    const container = document.getElementById('comments-container');
    if (!container) return;
    container.innerHTML = '<p style="color:#666; text-align:center;">Loading comments...</p>';
    const user = getSessionUser();
    const viewerParam = user && user.email ? `&email=${encodeURIComponent(user.email)}` : '';
    try {
        const res = await fetch(`${WORKER_ORIGIN}/api/comments/get?postId=${encodeURIComponent(postId)}${viewerParam}`);
        const data = await res.json();
        const comments = data.comments || [];
        if (comments.length === 0) {
            container.innerHTML = '<p style="color:#666; text-align:center;">No comments yet. Be the first!</p>';
            return;
        }
        const repliesMap = {};
        const topLevel = [];
        comments.forEach(c => {
            if (c.parent_id) {
                if (!repliesMap[c.parent_id]) repliesMap[c.parent_id] = [];
                repliesMap[c.parent_id].push(c);
            } else {
                topLevel.push(c);
            }
        });
        container.innerHTML = '';
        topLevel.forEach(c => {
            container.appendChild(createCommentElement(c, false, user));
            if (repliesMap[c.id]) {
                repliesMap[c.id].forEach(r => container.appendChild(createCommentElement(r, true, user)));
            }
        });
        syncUniversalAvatars(container);
    } catch (e) {
        container.innerHTML = '<p style="color:#ef4444; text-align:center;">Failed to load comments.</p>';
    }
}

function createCommentElement(c, isReply, currentUser) {
    const div = document.createElement('div');
    div.className = isReply ? 'comment-item reply' : 'comment-item';
    const profileUrl = `profile.html?u=${encodeURIComponent(c.username || c.user_email)}`;
    const likeActive = c.userReaction === 'like' ? 'active-like' : '';
    const dislikeActive = c.userReaction === 'dislike' ? 'active-dislike' : '';
    const authorLabel = getDisplayName(c, c.username || c.user_email);
    const authorSeed = c.username || c.user_email || authorLabel;
    const avatarSrc = getAvatarSrc(c.pfp_url, authorSeed);

    const isOwnComment = !!(
        currentUser &&
        !currentUser.guest &&
        currentUser.email &&
        c.user_email &&
        currentUser.email.toLowerCase() === c.user_email.toLowerCase()
    );

    let bodyHtml = '';
    if (isStickerPayload(c.content)) {
        const stickerVal = getStickerValue(c.content);
        const isImg = isImageStickerUrl(stickerVal);
        const isSaved = _stickerLibraryState.savedUrls.has(stickerVal);
        const saveLabel = isSaved ? 'Saved ✓' : '+ Save sticker';
        const encodedSticker = encodeURIComponent(stickerVal);
        const mediaEl = isImg
            ? `<img class="comment-sticker-img" src="${escapeHtml(getAvatarSrc(stickerVal, 'sticker'))}" alt="Sticker">`
            : `<span class="comment-sticker-badge">${escapeHtml(stickerVal)}</span>`;

        bodyHtml = `
            <div class="comment-sticker-box">
                ${mediaEl}
                <span class="comment-sticker-save-toggle${isSaved ? ' saved' : ''}" onclick="toggleSaveStickerInCollection(decodeURIComponent('${encodedSticker}'), event)">${saveLabel}</span>
            </div>
        `;
    } else if (isCommentImagePayload(c.content)) {
        const imgUrl = getCommentImageUrl(c.content);
        bodyHtml = `<img class="comment-media-img" src="${escapeHtml(getAvatarSrc(imgUrl, 'comment-img'))}" alt="Comment image">`;
    } else {
        bodyHtml = `<div class="comment-content">${formatCommentTextWithMentions(c.content)}</div>`;
    }

    div.innerHTML = `
        <a href="${profileUrl}" onclick="goToProfile(this.href, event)" class="comment-avatar-link">
            <img src="${avatarSrc}" data-avatar-seed="${escapeHtml(authorSeed)}" alt="${escapeHtml(authorLabel)}" class="comment-avatar">
        </a>
        <div class="comment-main-col">
            <div class="comment-header-row">
                <a href="${profileUrl}" onclick="goToProfile(this.href, event)" class="comment-author-link">${escapeHtml(authorLabel)}${renderVerifiedBadge(c.verified)}</a>
            </div>
            ${bodyHtml}
            <div class="comment-actions">
                <button class="comment-reaction-btn ${likeActive}" onclick="toggleCommentReaction('${c.id}', 'like', this)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
                    <span class="c-like-count">${c.likes || 0}</span>
                </button>
                <button class="comment-reaction-btn ${dislikeActive}" onclick="toggleCommentReaction('${c.id}', 'dislike', this)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"></path></svg>
                    <span class="c-dislike-count">${c.dislikes || 0}</span>
                </button>
                <span style="cursor:pointer; color:#666;" onclick="setReplyTarget('${c.id}', '${escapeHtml(authorLabel)}')">Reply</span>
                ${isOwnComment ? `<span class="comment-delete-btn" onclick="deleteOwnComment('${c.id}')">Delete</span>` : ''}
            </div>
        </div>
    `;

    const cAvatarImg = div.querySelector('.comment-avatar');
    if (cAvatarImg) {
        cAvatarImg.addEventListener('error', () => applyAvatarFallback(cAvatarImg, authorSeed));
    }
    const cStickerImg = div.querySelector('.comment-sticker-img');
    if (cStickerImg) {
        cStickerImg.addEventListener('error', () => { cStickerImg.src = getFallbackSvgDataUri('sticker'); });
    }
    const cMediaImg = div.querySelector('.comment-media-img');
    if (cMediaImg) {
        cMediaImg.addEventListener('error', () => { cMediaImg.src = getFallbackSvgDataUri('comment-img'); });
    }

    return div;
}

async function deleteOwnComment(commentId) {
    const user = requireAuth();
    if (!user || !commentId || !activeCommentPostId) return;

    showConfirmDialog(
        'Delete Comment',
        'Delete this comment?',
        'Delete',
        async () => {
            try {
                const res = await fetch(`${WORKER_ORIGIN}/api/comments/delete`, {
                    method: 'POST',
                    headers: authHeaders({ 'Content-Type': 'application/json' }),
                    body: JSON.stringify({ commentId })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    throw new Error(data.error || 'Failed to delete comment');
                }
                const removedCount = Math.max(1, Number(data.deletedCount) || 1);
                const countEl = document.getElementById(`comment-count-${activeCommentPostId}`);
                if (countEl) {
                    const nextCount = Math.max(0, (parseInt(countEl.innerText, 10) || 0) - removedCount);
                    countEl.innerText = nextCount;
                }
                showToast('Comment deleted');
                loadComments(activeCommentPostId);
            } catch (e) {
                showToast(e.message || 'Could not delete comment');
            }
        }
    );
}

window.deleteOwnComment = deleteOwnComment;

async function postCommentPayload(contentPayload) {
    const user = requireAuth();
    if (!user || !activeCommentPostId) return;
    const postId = activeCommentPostId;
    const parentId = activeReplyParentId;

    const res = await fetch(`${WORKER_ORIGIN}/api/comments/add`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ postId, content: contentPayload, parentId })
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error || 'Failed to post comment.');
    }

    activeReplyParentId = null;
    activeReplyTargetUser = null;
    const input = document.getElementById('comment-input');
    if (input) {
        input.value = '';
        input.placeholder = 'Add a comment...';
    }
    syncComposerVisualState();
    const countEl = document.getElementById(`comment-count-${postId}`);
    if (countEl) countEl.innerText = (parseInt(countEl.innerText, 10) || 0) + 1;
    await loadComments(postId);
}

async function sendStickerComment(stickerValue) {
    const user = getSessionUser();
    if (!user || user.guest) { promptSignup('comment with stickers'); return; }
    if (!activeCommentPostId) return;

    const cleanVal = String(stickerValue || "").trim();
    if (!cleanVal) return;

    const panel = document.getElementById('comment-sticker-panel');
    const toggleBtn = document.getElementById('comment-sticker-toggle-btn');
    if (panel) panel.classList.remove('open');
    if (toggleBtn) toggleBtn.classList.remove('active');
    closeFriendMentionDropdown();

    try {
        await postCommentPayload(`${STICKER_PREFIX}${cleanVal}`);
        _stickerLibraryState.loaded = false;
        await fetchStickerLibrary(true);
        renderStickerPanel();
    } catch (e) {
        showToast(e.message || 'Failed to send sticker.');
    }
}

async function submitComment(event) {
    event.preventDefault();
    const user = getSessionUser();
    if (!user || user.guest) { promptSignup('comment on posts'); return; }
    const input = document.getElementById('comment-input');
    const content = input ? input.value.trim() : '';
    if (!content || !activeCommentPostId) return;
    const btn = document.getElementById('comment-post-btn');
    if (btn) { btn.disabled = true; btn.innerText = 'Posting...'; }
    closeFriendMentionDropdown();
    try {
        await postCommentPayload(content);
    } catch (e) {
        showToast(e.message || 'Network error posting comment.');
    } finally {
        if (btn) { btn.disabled = false; btn.innerText = 'Post'; }
    }
}

async function toggleCommentReaction(commentId, reaction, btnEl) {
    const user = getSessionUser();
    if (!user || user.guest) { promptSignup('react to comments'); return; }
    try {
        const res = await fetch(`${WORKER_ORIGIN}/api/comments/react`, {
            method: 'POST',
            headers: authHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ commentId, reaction })
        });
        const data = await res.json();
        if (res.ok) {
            const parentActions = btnEl.parentElement;
            const likeBtn = parentActions.querySelectorAll('.comment-reaction-btn')[0];
            const dislikeBtn = parentActions.querySelectorAll('.comment-reaction-btn')[1];
            likeBtn.querySelector('.c-like-count').innerText = data.likes;
            dislikeBtn.querySelector('.c-dislike-count').innerText = data.dislikes;
            likeBtn.classList.toggle('active-like', data.userReaction === 'like');
            dislikeBtn.classList.toggle('active-dislike', data.userReaction === 'dislike');
        }
    } catch (e) {}
}

// ===== SHARED FOOTER NAVIGATION =====
function renderFooter(activeTab) {
    const footer = document.querySelector('footer');
    if (!footer) return;
    const user = getSessionUser();
    const isGuest = !user || user.guest;
    const pfpSrc = getAvatarSrc(user && user.pfp_url, (user && (user.username || user.email)) || 'guest');

    const goFeed = () => { window.location.href = 'feed.html'; };
    const goSearch = () => { window.location.href = 'search.html'; };
    const goCreate = () => { isGuest ? promptSignup('create posts') : window.location.href = 'create.html'; };
    const goInbox = () => { isGuest ? promptSignup('view messages and notifications') : window.location.href = 'inbox.html'; };
    const goProfile = () => { isGuest ? promptSignup('view your profile') : window.location.href = 'profile.html'; };

    const navItems = [
        { id: 'feed', label: 'Feed', onClick: goFeed, icon: `<svg class="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>` },
        { id: 'search', label: 'Search', onClick: goSearch, icon: `<svg class="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>` },
        { id: 'create', label: 'Create', onClick: goCreate, icon: `<svg class="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>` },
        { id: 'inbox', label: 'Inbox', onClick: goInbox, icon: `<svg class="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>` },
        { id: 'profile', label: 'Profile', onClick: goProfile, icon: `<img src="${escapeHtml(pfpSrc)}" data-avatar-seed="${escapeHtml((user && (user.username || user.email)) || 'guest')}" alt="Profile" class="footer-avatar">` }
    ];

    footer.innerHTML = '';
    navItems.forEach(item => {
        const tab = document.createElement('div');
        tab.className = `footer-tab ${activeTab === item.id ? 'active' : ''}`;
        tab.innerHTML = `${item.icon}<span>${item.label}</span>`;
        tab.addEventListener('click', item.onClick);
        const fAvatar = tab.querySelector('.footer-avatar');
        if (fAvatar) {
            fAvatar.addEventListener('error', () => applyAvatarFallback(fAvatar, (user && (user.username || user.email)) || 'guest'));
        }
        footer.appendChild(tab);
    });
}
