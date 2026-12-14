const BASE_PATH = 'flash_disk2/';
const SMART_ADDS_GIST_URL = 'https://gist.githubusercontent.com/AppyDroid/669f048103c1372e557edd0d623f0f0d/raw';
const HOMEBREW_HUB_URL = 'https://sites.google.com/view/pocketgiz/home';
let currentThemeFile = 'BlueSteel.xml';
let localization = {};
let globalXmlDoc = null;
let menuStack = [];

let calcDisp = '0';
let calcOp = '';
let calcWait = false;
let calcStored = 0;

// --- CONVERTER STATE ---
let convRate = '1.85457';
let convFromCode = 'GBP';
let convToCode = 'USD';
let convValueFrom = '0';
let convValueTo = '0';

// --- ACCURACY BUILD (v3.7) SHARED STATE ---
let activeGeofenceRadius = null;
let savedContactsList = [
    { name: 'HR, HGNR', number: '455651595555' },
    { name: 'Gizmondo Support', number: '2455555' }
];
let smsFolders = {
    Inbox: [
        { from: '60911', subject: 'A temporary password has been generated for..', date: '311205', time: '01:24', body: 'A temporary password has been generated for you. Go to www.gizmondo.com and sign in to change your password. Your temporary password: xGFqBPJU' },
        { from: '60911', subject: 'Your terminal has been...', date: '301205', time: '14:10', body: 'Your terminal has been registered on the Gizmondo network.' }
    ],
    Archive: [],
    Sent: [],
    Drafts: []
};
let activeSmsFolder = 'Inbox';
let regProfile = {
    name: '',
    postcode: '',
    gender: 'Male',
    day: 1,
    month: 3,
    year: 1982,
    tracking: true,
    emergencyAlarm: true
};

function isRTriggerKey(e) {
    return e.key === 'F2' || e.key === 'r' || e.key === 'R' || e.key === 'GamepadRightTrigger';
}

function isLTriggerKey(e) {
    return e.key === 'F1' || e.key === 'l' || e.key === 'L' || e.key === 'GamepadLeftTrigger';
}

async function showShellPopupNotice(screen, title, message, onClose) {
    const existing = document.getElementById('gizmondo-notice-popup');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    const popupBgUrl = await applyChromaKey(BASE_PATH + 'backgrounds/tat_popupbig.gif');
    const prevKeydown = window.onkeydown;
    const wrap = document.createElement('div');
    wrap.id = 'gizmondo-notice-popup';
    wrap.style.cssText = 'position:absolute; left:10px; top:20px; width:300px; height:200px; z-index:950;';

    const bg = document.createElement('img');
    bg.src = popupBgUrl;
    bg.style.cssText = 'position:absolute; left:0; top:0; width:300px; height:200px; z-index:0;';
    wrap.appendChild(bg);

    const tDiv = document.createElement('div');
    tDiv.style.cssText = "position:absolute; left:14px; top:7px; width:272px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:1;";
    tDiv.innerText = title || 'GIZMONDO';
    wrap.appendChild(tDiv);

    const mDiv = document.createElement('div');
    mDiv.style.cssText = "position:absolute; left:18px; top:48px; width:264px; height:96px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; line-height:1.4; text-align:center; display:flex; align-items:center; justify-content:center; z-index:1;";
    mDiv.innerText = message;
    wrap.appendChild(mDiv);

    const okBtn = document.createElement('div');
    okBtn.style.cssText = "position:absolute; left:115px; bottom:20px; width:70px; height:18px; background:#2B6CB0; border:1px solid #FFF; border-radius:4px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:1;";
    okBtn.innerText = 'OK';
    wrap.appendChild(okBtn);

    function close() {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        window.onkeydown = prevKeydown;
        if (typeof onClose === 'function') onClose();
    }

    okBtn.onclick = close;
    wrap.onclick = close;
    screen.appendChild(wrap);

    window.onkeydown = function(pe) {
        if (pe.key === 'Enter' || pe.key === 'Escape') {
            pe.preventDefault();
            close();
        }
    };
}

const gifFrameCache = new Map(); // url -> Array<{ canvas, delay }>
<<<<<<< HEAD
let activeAnimToken = 0;
let activeAnimTimer = null;

=======
const gifDecodePromises = new Map(); // url -> Promise<Array<{ canvas, delay }>>
const chromaKeyCache = new Map(); // imagePath -> Promise<string>
const warmedImages = new Map(); // dataUrl -> HTMLImageElement
let preloadedThemeState = null; // { themeFile, xmlDoc }
let activeAnimToken = 0;
let activeAnimTimer = null;

function warmDecodedImage(dataUrl) {
    if (!dataUrl || warmedImages.has(dataUrl)) return;
    const pre = new Image();
    pre.src = dataUrl;
    warmedImages.set(dataUrl, pre);
}

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
function stopIconAnimation() {
    activeAnimToken++;
    if (activeAnimTimer) {
        clearTimeout(activeAnimTimer);
        activeAnimTimer = null;
    }
    const animCanvas = document.getElementById('big-icon-anim-canvas');
    if (animCanvas) animCanvas.style.display = 'none';
}

function loadArrayBuffer(url) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.responseType = 'arraybuffer';
        xhr.onload = () => {
            if (xhr.status === 200 || xhr.status === 0) {
                resolve(xhr.response);
            } else {
                reject(new Error(`XHR ${xhr.status} for ${url}`));
            }
        };
        xhr.onerror = () => reject(new Error(`XHR network error for ${url}`));
        xhr.send();
    });
}

async function decodeChromaGif(url, fallbackDelayMs = 35) {
    if (gifFrameCache.has(url)) return gifFrameCache.get(url);
<<<<<<< HEAD

    const data = await loadArrayBuffer(url);
    const decoder = new ImageDecoder({ data, type: 'image/gif' });
    await decoder.tracks.ready;
    const frameCount = decoder.tracks.selectedTrack.frameCount;
    const frames = [];

    for (let i = 0; i < frameCount; i++) {
        const { image } = await decoder.decode({ frameIndex: i });
        const c = document.createElement('canvas');
        c.width = image.displayWidth;
        c.height = image.displayHeight;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(image, 0, 0);

        // Strip #ff00ff magenta chroma-key
        const imgData = ctx.getImageData(0, 0, c.width, c.height);
        const d = imgData.data;
        for (let p = 0; p < d.length; p += 4) {
            if (d[p] > 240 && d[p + 1] < 15 && d[p + 2] > 240) {
                d[p + 3] = 0;
            }
        }
        ctx.putImageData(imgData, 0, 0);

        const delay = image.duration ? Math.max(16, Math.round(image.duration / 1000)) : fallbackDelayMs;
        image.close();
        frames.push({ canvas: c, delay });
    }

    decoder.close();
    gifFrameCache.set(url, frames);
    return frames;
}

async function playIconTransition(bigIconImg, animUrl, reverse, fallbackDelayMs, onComplete) {
=======
    if (gifDecodePromises.has(url)) return gifDecodePromises.get(url);

    const decodePromise = (async () => {
        const data = await loadArrayBuffer(url);
        const decoder = new ImageDecoder({ data, type: 'image/gif' });
        await decoder.tracks.ready;
        const frameCount = decoder.tracks.selectedTrack.frameCount;
        const frames = [];

        for (let i = 0; i < frameCount; i++) {
            const { image } = await decoder.decode({ frameIndex: i });
            const c = document.createElement('canvas');
            c.width = image.displayWidth;
            c.height = image.displayHeight;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(image, 0, 0);

            // Strip #ff00ff magenta chroma-key
            const imgData = ctx.getImageData(0, 0, c.width, c.height);
            const d = imgData.data;
            for (let p = 0; p < d.length; p += 4) {
                if (d[p] > 240 && d[p + 1] < 15 && d[p + 2] > 240) {
                    d[p + 3] = 0;
                }
            }
            ctx.putImageData(imgData, 0, 0);

            const delay = image.duration ? Math.max(16, Math.round(image.duration / 1000)) : fallbackDelayMs;
            image.close();
            frames.push({ canvas: c, delay });
        }

        decoder.close();
        gifFrameCache.set(url, frames);
        return frames;
    })();

    gifDecodePromises.set(url, decodePromise);
    try {
        return await decodePromise;
    } finally {
        gifDecodePromises.delete(url);
    }
}

function preloadMenuIconAnimations(menuNode) {
    if (!menuNode) return Promise.resolve();

    const gifJobs = [];
    const seenGifs = new Set();
    const staticIcons = new Set();

    const nodes = Array.from(menuNode.children);
    for (const node of nodes) {
        if (node.getAttribute('hd') === 'y') continue;
        const delay = parseInt(node.getAttribute('d') || '35', 10);
        const al2 = sanitizePath(node.getAttribute('al2'));
        const ar2 = sanitizePath(node.getAttribute('ar2'));
        const fi2 = sanitizePath(node.getAttribute('fi2'));

        if (al2 && !seenGifs.has(al2) && !gifFrameCache.has(al2)) {
            seenGifs.add(al2);
            gifJobs.push({ url: al2, delay });
        }
        if (ar2 && !seenGifs.has(ar2) && !gifFrameCache.has(ar2)) {
            seenGifs.add(ar2);
            gifJobs.push({ url: ar2, delay });
        }
        if (fi2) staticIcons.add(fi2);
    }

    const staticPromise = Promise.all(
        Array.from(staticIcons).map((url) => applyChromaKey(url).catch(() => null))
    );

    if (typeof ImageDecoder === 'undefined' || gifJobs.length === 0) {
        return staticPromise;
    }

    let cursor = 0;
    const workerCount = Math.min(2, gifJobs.length);
    const workers = [];
    for (let w = 0; w < workerCount; w++) {
        workers.push((async () => {
            while (cursor < gifJobs.length) {
                const job = gifJobs[cursor++];
                try {
                    await decodeChromaGif(job.url, job.delay);
                } catch (e) {
                    console.warn('Preload GIF skipped:', job.url, e);
                }
                await new Promise((r) => setTimeout(r, 0));
            }
        })());
    }

    return Promise.all([staticPromise, ...workers]);
}

function playIconTransition(bigIconImg, animUrl, reverse, fallbackDelayMs, onComplete, preloadStatic) {
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
    stopIconAnimation();
    const token = ++activeAnimToken;

    if (!animUrl) {
<<<<<<< HEAD
=======
        bigIconImg.style.visibility = 'visible';
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        if (onComplete) onComplete();
        return;
    }

    if (typeof ImageDecoder === 'undefined') {
        console.warn('ImageDecoder not supported in this WebView');
<<<<<<< HEAD
=======
        bigIconImg.style.visibility = 'visible';
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        if (onComplete) onComplete();
        return;
    }

<<<<<<< HEAD
    try {
        const frames = await decodeChromaGif(animUrl, fallbackDelayMs);
        if (token !== activeAnimToken || !frames.length) return;
=======
    function runFrames(frames) {
        if (token !== activeAnimToken || !frames || !frames.length) return;
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)

        let animCanvas = document.getElementById('big-icon-anim-canvas');
        if (!animCanvas) {
            animCanvas = document.createElement('canvas');
            animCanvas.id = 'big-icon-anim-canvas';
            animCanvas.style.position = 'absolute';
            animCanvas.style.pointerEvents = 'none';
            bigIconImg.parentNode.appendChild(animCanvas);
        }

<<<<<<< HEAD
        animCanvas.width = frames[0].canvas.width;
        animCanvas.height = frames[0].canvas.height;
        animCanvas.style.left = bigIconImg.style.left;
        animCanvas.style.top = bigIconImg.style.top;
        animCanvas.style.width = bigIconImg.style.width || `${frames[0].canvas.width}px`;
        animCanvas.style.height = bigIconImg.style.height || `${frames[0].canvas.height}px`;
=======
        const fw = frames[0].canvas.width;
        const fh = frames[0].canvas.height;
        if (animCanvas.width !== fw) animCanvas.width = fw;
        if (animCanvas.height !== fh) animCanvas.height = fh;
        animCanvas.style.left = bigIconImg.style.left;
        animCanvas.style.top = bigIconImg.style.top;
        animCanvas.style.width = bigIconImg.style.width || `${fw}px`;
        animCanvas.style.height = bigIconImg.style.height || `${fh}px`;
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        animCanvas.style.zIndex = bigIconImg.style.zIndex || '5';

        const ctx = animCanvas.getContext('2d');
        bigIconImg.style.visibility = 'hidden';
<<<<<<< HEAD
=======
        if (typeof preloadStatic === 'function') preloadStatic();
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        animCanvas.style.display = 'block';

        let idx = reverse ? frames.length - 1 : 0;
        const step = reverse ? -1 : 1;

        function nextFrame() {
            if (token !== activeAnimToken) return;
            if (idx < 0 || idx >= frames.length) {
<<<<<<< HEAD
                animCanvas.style.display = 'none';
                bigIconImg.style.visibility = 'visible';
                if (onComplete) onComplete();
=======
                if (onComplete) onComplete();
                bigIconImg.style.visibility = 'visible';
                animCanvas.style.display = 'none';
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
                return;
            }
            ctx.clearRect(0, 0, animCanvas.width, animCanvas.height);
            ctx.drawImage(frames[idx].canvas, 0, 0);
            const delay = frames[idx].delay;
            idx += step;
            activeAnimTimer = setTimeout(nextFrame, delay);
        }

        nextFrame();
<<<<<<< HEAD
    } catch (e) {
        console.warn('Icon transition fallback:', e);
        if (token === activeAnimToken) {
            bigIconImg.style.visibility = 'visible';
            if (onComplete) onComplete();
        }
    }
=======
    }

    // Fast path: already pre-cached — start frame 0 synchronously with zero microtask flicker
    const cachedFrames = gifFrameCache.get(animUrl);
    if (cachedFrames && cachedFrames.length) {
        runFrames(cachedFrames);
        return;
    }

    // Cold path fallback: wait for decode without flashing the destination static icon first
    bigIconImg.style.visibility = 'hidden';
    decodeChromaGif(animUrl, fallbackDelayMs)
        .then((frames) => {
            if (token !== activeAnimToken) return;
            if (frames && frames.length) {
                runFrames(frames);
            } else {
                bigIconImg.style.visibility = 'visible';
                if (onComplete) onComplete();
            }
        })
        .catch((e) => {
            console.warn('Icon transition fallback:', e);
            if (token === activeAnimToken) {
                bigIconImg.style.visibility = 'visible';
                if (onComplete) onComplete();
            }
        });
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
}

async function openBluetoothBeamOverlay(screen, itemName, onClose) {
    const existing = document.getElementById('gizmondo-bt-beam-overlay');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    const popupBgUrl = await applyChromaKey(BASE_PATH + 'backgrounds/tat_popupbig.gif');
    const prevKeydown = window.onkeydown;
    const wrap = document.createElement('div');
    wrap.id = 'gizmondo-bt-beam-overlay';
    wrap.style.cssText = 'position:absolute; left:10px; top:20px; width:300px; height:200px; z-index:940;';

    const bg = document.createElement('img');
    bg.src = popupBgUrl;
    bg.style.cssText = 'position:absolute; left:0; top:0; width:300px; height:200px; z-index:0;';
    wrap.appendChild(bg);

    const hdr = document.createElement('div');
    hdr.style.cssText = "position:absolute; left:14px; top:7px; width:272px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:1;";
    hdr.innerText = 'BEAM TO DEVICE';
    wrap.appendChild(hdr);

    const btImg = document.createElement('img');
    btImg.src = BASE_PATH + 'icons/generic/tat_BT_search.gif';
    btImg.onerror = function() { this.onerror = null; this.src = BASE_PATH + 'backgrounds/tat_BT_search.gif'; };
    btImg.style.cssText = 'position:absolute; left:92px; top:34px; width:116px; height:74px; object-fit:contain; z-index:1;';
    wrap.appendChild(btImg);

    const info = document.createElement('div');
    info.style.cssText = "position:absolute; left:16px; top:114px; width:268px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:10px; text-align:center; line-height:1.35; z-index:1;";
    info.innerText = `Searching for Bluetooth devices to send:\n${itemName || 'Selected File'}`;
    wrap.appendChild(info);

    const hint = document.createElement('div');
    hint.style.cssText = "position:absolute; left:16px; bottom:12px; width:268px; color:#333; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; text-align:center; z-index:1;";
    hint.innerText = 'PRESS STOP TO CANCEL';
    wrap.appendChild(hint);

    function close() {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        window.onkeydown = prevKeydown;
        if (typeof onClose === 'function') onClose();
    }

    wrap.onclick = close;
    screen.appendChild(wrap);

    window.onkeydown = function(be) {
        if (be.key === 'Escape' || be.key === 'Enter') {
            be.preventDefault();
            close();
        }
    };
}

// Authentic dark R-button <DM> drawer (backgrounds/tat_new_pop_big.gif at x=189, y=0, 131x215)
// White text (#FFFFFF) on dark background; inverts to black text (#000000) on white bar (#FFFFFF) when selected.
function createGizmondoActionDrawer(screen, items, onToggleCallback) {
    const drawer = document.createElement('div');
    drawer.style.cssText = 'position:absolute; left:189px; top:0px; width:131px; height:215px; display:none; z-index:70;';

    const bgImg = document.createElement('img');
    bgImg.style.cssText = 'position:absolute; left:0; top:0; width:131px; height:215px; z-index:0;';
    applyChromaKey(BASE_PATH + 'backgrounds/tat_new_pop_big.gif').then(url => { bgImg.src = url; });
    drawer.appendChild(bgImg);

    const closeTab = document.createElement('div');
    closeTab.style.cssText = "position:absolute; left:67px; top:0px; width:61px; height:14px; color:#000000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    closeTab.innerText = localization['9'] || 'CLOSE';
    drawer.appendChild(closeTab);

    const listDiv = document.createElement('div');
    listDiv.style.cssText = 'position:absolute; left:7px; top:18px; width:117px; display:flex; flex-direction:column; gap:1px; z-index:2;';
    drawer.appendChild(listDiv);

    screen.appendChild(drawer);

    let isOpen = false;
    let selectedIdx = 0;

    function draw() {
        listDiv.innerHTML = '';
        items.forEach((it, idx) => {
            const isSel = idx === selectedIdx;
            const row = document.createElement('div');
            row.style.cssText = `
                width:100%; height:15px; padding:0 4px; box-sizing:border-box;
                display:flex; align-items:center; cursor:pointer;
                background:${isSel ? '#FFFFFF' : 'transparent'};
                color:${isSel ? '#000000' : '#FFFFFF'};
                font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold;
                white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
            `;
            row.innerText = it.label;
            row.onclick = (ev) => {
                ev.stopPropagation();
                selectedIdx = idx;
                it.run();
            };
            listDiv.appendChild(row);
        });
    }

    function toggle(force = null) {
        isOpen = force !== null ? force : !isOpen;
        drawer.style.display = isOpen ? 'block' : 'none';
        if (isOpen) draw();
        if (typeof onToggleCallback === 'function') onToggleCallback(isOpen);
    }

    closeTab.onclick = (ev) => {
        ev.stopPropagation();
        toggle(false);
    };

    function handleKey(e) {
        if (!isOpen) return false;
        if (e.key === 'ArrowDown') {
            selectedIdx = (selectedIdx + 1) % items.length;
            draw();
            e.preventDefault();
            return true;
        }
        if (e.key === 'ArrowUp') {
            selectedIdx = (selectedIdx - 1 + items.length) % items.length;
            draw();
            e.preventDefault();
            return true;
        }
        if (e.key === 'Enter') {
            items[selectedIdx].run();
            e.preventDefault();
            return true;
        }
        if (e.key === 'Escape') {
            toggle(false);
            e.preventDefault();
            return true;
        }
        return false;
    }

    return {
        toggle,
        isOpen: () => isOpen,
        handleKey
    };
}

// Authentic GTShell <PM> confirmation dialog (tat_popup.gif + tat_popquestion.gif + tat_button_off/on.gif)
async function showGizmondoConfirmDialog(screen, messageText, onYes, onNo) {
    const existing = document.getElementById('gizmondo-confirm-popup');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    const popupUrl = await applyChromaKey(BASE_PATH + 'backgrounds/tat_popup.gif');
    const qIconUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_popquestion.gif');
    const btnOffUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_button_off.gif');
    const btnOnUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_button_on.gif');

    const prevKeydown = window.onkeydown;
    let choice = 0; // 0 = YES, 1 = NO

    const wrap = document.createElement('div');
    wrap.id = 'gizmondo-confirm-popup';
    wrap.style.cssText = 'position:absolute; left:66px; top:40px; width:187px; height:136px; z-index:960;';

    const bg = document.createElement('img');
    bg.src = popupUrl;
    bg.style.cssText = 'position:absolute; left:0; top:0; width:187px; height:136px; z-index:0;';
    wrap.appendChild(bg);

    const qImg = document.createElement('img');
    qImg.src = qIconUrl;
    qImg.style.cssText = 'position:absolute; left:17px; top:16px; z-index:1;';
    wrap.appendChild(qImg);

    const txt = document.createElement('div');
    txt.style.cssText = "position:absolute; left:74px; top:12px; width:104px; height:84px; color:#FFFFFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; line-height:1.3; z-index:1;";
    txt.innerText = messageText;
    wrap.appendChild(txt);

    const yesBtn = document.createElement('div');
    yesBtn.style.cssText = "position:absolute; left:93px; top:100px; width:38px; height:22px; display:flex; align-items:center; justify-content:center; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; cursor:pointer; z-index:2;";
    yesBtn.innerText = localization['17'] || 'YES';
    wrap.appendChild(yesBtn);

    const noBtn = document.createElement('div');
    noBtn.style.cssText = "position:absolute; left:138px; top:100px; width:38px; height:22px; display:flex; align-items:center; justify-content:center; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; cursor:pointer; z-index:2;";
    noBtn.innerText = localization['18'] || 'NO';
    wrap.appendChild(noBtn);

    function syncBtns() {
        yesBtn.style.background = `url('${choice === 0 ? btnOnUrl : btnOffUrl}') no-repeat center center`;
        yesBtn.style.backgroundSize = '100% 100%';
        yesBtn.style.color = choice === 0 ? '#4C2E1A' : '#CDCDCD';

        noBtn.style.background = `url('${choice === 1 ? btnOnUrl : btnOffUrl}') no-repeat center center`;
        noBtn.style.backgroundSize = '100% 100%';
        noBtn.style.color = choice === 1 ? '#4C2E1A' : '#CDCDCD';
    }

    function finish(accepted) {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        window.onkeydown = prevKeydown;
        if (accepted) {
            if (typeof onYes === 'function') onYes();
        } else {
            if (typeof onNo === 'function') onNo();
        }
    }

    yesBtn.onclick = (ev) => { ev.stopPropagation(); finish(true); };
    noBtn.onclick = (ev) => { ev.stopPropagation(); finish(false); };

    syncBtns();
    screen.appendChild(wrap);

    window.onkeydown = function(ce) {
        if (ce.key === 'ArrowLeft' || ce.key === 'ArrowRight' || ce.key === 'ArrowUp' || ce.key === 'ArrowDown') {
            choice = choice === 0 ? 1 : 0;
            syncBtns();
            ce.preventDefault();
        } else if (ce.key === 'Enter') {
            ce.preventDefault();
            finish(choice === 0);
        } else if (ce.key === 'Escape') {
            ce.preventDefault();
            finish(false);
        }
    };
}

// Native GTShell SIP Keyboard (<SG> + tat_sipgrid_*.gif assets from BlueSteel.xml)
// mode = 'messaging' (5x8 grid at x=198, y=44, w=106, h=170)
// mode = 'field'     (5x7 grid at x=205, y=26, w=106, h=176 with OK/Cancel icons)
async function createNativeSipGrid(screen, opts) {
    const mode = opts.mode || 'messaging';
    const xP = mode === 'messaging' ? 198 : 205;
    const yP = mode === 'messaging' ? 44 : 26;
    const xs = 106;
    const ys = mode === 'messaging' ? 170 : 176;
    const cols = 5;
    const rows = mode === 'messaging' ? 8 : 7;

    const icons = {
        capsOff: await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_caps.gif'),
        capsOn:  await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_capsf.gif'),
        smallOff: await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_small.gif'),
        smallOn:  await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_smallf.gif'),
        numOff: await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_numericals.gif'),
        numOn:  await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_numericalsf.gif'),
        symOff: await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_symbols.gif'),
        symOn:  await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_symbolsf.gif'),
        okOff:  await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_ok.gif'),
        okOn:   await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_okf.gif'),
        canOff: await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_can.gif'),
        canOn:  await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgrid_canf.gif')
    };

    // Exact BlueSteel.xml MESSAGE_EDITING_SIPS 40-cell pages (5x8)
    const messagingPages = [
        [
            'A','B','C','D','E',
            'F','G','H','I','J',
            'K','L','M','N','O',
            'P','Q','R','S','T',
            'U','V','W','X','Y',
            'Z',',','.','–','"',
            "'",'@','!','?',{ act: 'BACKSPACE' },
            ' ',{ act: 'PAGE_0' },{ act: 'PAGE_1' },{ act: 'PAGE_2' },{ act: 'PAGE_3' }
        ],
        [
            'a','b','c','d','e',
            'f','g','h','i','j',
            'k','l','m','n','o',
            'p','q','r','s','t',
            'u','v','w','x','y',
            'z',',','.','"',"'",
            '–','@','!','?',{ act: 'BACKSPACE' },
            ' ',{ act: 'PAGE_0' },{ act: 'PAGE_1' },{ act: 'PAGE_2' },{ act: 'PAGE_3' }
        ],
        [
            '«','»','¹','²','³',
            '<','>','¼','½','¾',
            '×','1','2','3','÷',
            '/','4','5','6','^',
            '+','7','8','9','-',
            '~','.','0',',','=',
            '±','@','‰','%',{ act: 'BACKSPACE' },
            ' ',{ act: 'PAGE_0' },{ act: 'PAGE_1' },{ act: 'PAGE_2' },{ act: 'PAGE_3' }
        ],
        [
            '¤','€','¢','£','$',
            '¥','/','\\','[',']',
            '§','#','*','(',')',
            '_','&',':',';','Π',
            'Σ','Λ','Ω','Φ','Γ',
            'Ψ','Θ','Ξ','µ','™',
            '@','©','®','!',{ act: 'BACKSPACE' },
            ' ',{ act: 'PAGE_0' },{ act: 'PAGE_1' },{ act: 'PAGE_2' },{ act: 'PAGE_3' }
        ]
    ];

    // Exact BlueSteel.xml RENAMEFOLDER_MENU / REG_MENU2 / REG_MENU3 35-cell pages (5x7)
    const fieldPages = [
        [
            'A','B','C','D','E',
            'F','G','H','I','J',
            'K','L','M','N','O',
            'P','Q','R','S','T',
            'U','V','W','X','Y',
            'Z',',','.','!',{ act: 'BACKSPACE' },
            ' ',{ act: 'PAGE_1' },{ act: 'PAGE_2' },{ act: 'OK' },{ act: 'CANCEL' }
        ],
        [
            'a','b','c','d','e',
            'f','g','h','i','j',
            'k','l','m','n','o',
            'p','q','r','s','t',
            'u','v','w','x','y',
            'z',',','.','!',{ act: 'BACKSPACE' },
            ' ',{ act: 'PAGE_0' },{ act: 'PAGE_2' },{ act: 'OK' },{ act: 'CANCEL' }
        ],
        [
            '%','-','=','&','@',
            '#',';','(',')','_',
            '[','1','2','3','(',
            ']','4','5','6',')',
            '.','7','8','9',',',
            '{','}','0','+',{ act: 'BACKSPACE' },
            ' ',{ act: 'PAGE_0' },{ act: 'PAGE_1' },{ act: 'OK' },{ act: 'CANCEL' }
        ]
    ];

    const pages = mode === 'messaging' ? messagingPages : fieldPages;
    let pageIdx = opts.initialPage || 0;
    let cellIdx = 0;

    const gridEl = document.createElement('div');
    gridEl.style.cssText = `
        position:absolute; left:${xP}px; top:${yP}px; width:${xs}px; height:${ys}px;
        display:grid; grid-template-columns:repeat(${cols}, 1fr); grid-template-rows:repeat(${rows}, 1fr);
        z-index:15;
    `;
    screen.appendChild(gridEl);

    function getActionIcon(act, focused) {
        if (act === 'PAGE_0') return focused ? icons.capsOn : icons.capsOff;
        if (act === 'PAGE_1') return focused ? icons.smallOn : icons.smallOff;
        if (act === 'PAGE_2') return focused ? icons.numOn : icons.numOff;
        if (act === 'PAGE_3') return focused ? icons.symOn : icons.symOff;
        if (act === 'OK')     return focused ? icons.okOn : icons.okOff;
        if (act === 'CANCEL') return focused ? icons.canOn : icons.canOff;
        return null;
    }

    function activateCell(item) {
        if (typeof item === 'string') {
            if (typeof opts.onChar === 'function') opts.onChar(item);
            return;
        }
        if (item.act === 'BACKSPACE') {
            if (typeof opts.onBackspace === 'function') opts.onBackspace();
        } else if (item.act === 'OK') {
            if (typeof opts.onOk === 'function') opts.onOk();
        } else if (item.act === 'CANCEL') {
            if (typeof opts.onCancel === 'function') opts.onCancel();
        } else if (item.act.startsWith('PAGE_')) {
            pageIdx = parseInt(item.act.replace('PAGE_', ''), 10) % pages.length;
            renderGrid();
            if (typeof opts.onPageChange === 'function') opts.onPageChange(pageIdx);
        }
    }

    function renderGrid() {
        const items = pages[pageIdx];
        if (cellIdx >= items.length) cellIdx = 0;
        gridEl.innerHTML = '';

        items.forEach((item, idx) => {
            const isSel = idx === cellIdx;
            const cell = document.createElement('div');
            cell.style.cssText = `
                display:flex; align-items:center; justify-content:center; cursor:pointer;
                font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold;
                user-select:none;
            `;

            if (typeof item === 'object' && item.act !== 'BACKSPACE') {
                const iconSrc = getActionIcon(item.act, isSel);
                if (iconSrc) {
                    const img = document.createElement('img');
                    img.src = iconSrc;
                    img.style.cssText = 'width:15px; height:15px; object-fit:contain;';
                    cell.appendChild(img);
                }
            } else {
                cell.style.backgroundColor = isSel ? '#000000' : 'transparent';
                cell.style.color = isSel ? '#FFFFFF' : '#000000';
                if (typeof item === 'object' && item.act === 'BACKSPACE') {
                    cell.innerText = '←';
                } else if (item === ' ') {
                    cell.innerText = isSel ? '␣' : '';
                } else {
                    cell.innerText = item;
                }
            }

            cell.onclick = () => {
                cellIdx = idx;
                renderGrid();
                activateCell(item);
            };
            gridEl.appendChild(cell);
        });
    }

    function cyclePage() {
        pageIdx = (pageIdx + 1) % pages.length;
        renderGrid();
        if (typeof opts.onPageChange === 'function') opts.onPageChange(pageIdx);
    }

    function handleKey(e) {
        const items = pages[pageIdx];
        if (isLTriggerKey(e)) {
            e.preventDefault();
            cyclePage();
            return true;
        }
        if (e.key === 'ArrowRight') {
            cellIdx = (cellIdx + 1) % items.length;
            renderGrid();
            e.preventDefault();
            return true;
        }
        if (e.key === 'ArrowLeft') {
            cellIdx = (cellIdx - 1 + items.length) % items.length;
            renderGrid();
            e.preventDefault();
            return true;
        }
        if (e.key === 'ArrowDown') {
            cellIdx = (cellIdx + cols) % items.length;
            renderGrid();
            e.preventDefault();
            return true;
        }
        if (e.key === 'ArrowUp') {
            cellIdx = (cellIdx - cols + items.length) % items.length;
            renderGrid();
            e.preventDefault();
            return true;
        }
        if (e.key === 'Enter') {
            activateCell(items[cellIdx]);
            e.preventDefault();
            return true;
        }
        return false;
    }

    renderGrid();
    return { renderGrid, handleKey, cyclePage, getPage: () => pageIdx };
}

// GT Shell Games Menu State Variables
let installedGamesLibrary = [];
let currentGameIndex = 0;
let gamePageOffset = 0;
const GAME_PAGE_SIZE = 5;

// Homebrew Menu State Variables
let homebrewGamesLibrary = [];
let currentHomebrewIndex = 0;
let homebrewPageOffset = 0;
let currentHomebrewMgrIndex = 0;
let homebrewMgrPageOffset = 0;

// Lost Web Services State Variables
let currentWebMenuIndex = 0;
const webMenuOptions = [
    { title: "Where am I?", html: "whereami.html" },
    { title: "Find Nearest", html: "findnearest.html" },
    { title: "Web Browser", nativeUrl: "https://www.google.com" }
];

// --- PERSISTENCE STATE ---
let menuStateMemory = {}; // Remembers pill positions for every menu

// --- GLOBAL HARDWARE DIAL STATE ---
let sysVolume = 10;     // 0 to 13 (Hardware max is 13)
let sysBrightness = 3;  // 0 to 3  (Hardware max is 3)
let dialHideTimer = null;
let isDialActive = false;
let currentDialType = '';

const AVAILABLE_THEMES = [
    { name: 'Blue Steel', file: 'BlueSteel.xml', preview: 'BlueSteel.gif' },
    { name: 'Contrasto', file: 'Contrasto.xml', preview: 'Contrasto.gif' },
    { name: 'Green Aluminia', file: 'Green Aluminia.xml', preview: 'GreenAluminia.gif' },
    { name: 'Red Steel', file: 'Red Steel.xml', preview: 'RedSteel.gif' },
    { name: 'Redhot Iron', file: 'Redhot Iron.xml', preview: 'RedhotIron.gif' },
    { name: 'Violet Steel', file: 'Violet Steel.xml', preview: 'VioletSteel.gif' }
];

// --- INJECT NATIVE FONT ---
const style = document.createElement('style');
style.innerHTML = `
    @font-face {
        font-family: 'GizmondoNative';
        src: url('fonts/GizmondoFont.ttf') format('truetype');
    }
    #gizmondo-screen, #gizmondo-screen * {
        font-family: 'GizmondoNative', sans-serif !important;
        -webkit-text-size-adjust: 100%;
    }
    #gizmondo-screen {
        font-size: 12px;
    }
`;
document.head.appendChild(style);

function sanitizePath(xmlPath) {
    if (!xmlPath) return null;
    return BASE_PATH + xmlPath.replace(/\\/g, '/');
}

function applyChromaKey(imagePath) {
<<<<<<< HEAD
    return new Promise((resolve) => {
        if (!imagePath) return resolve(null);

=======
    if (!imagePath) return Promise.resolve(null);
    if (chromaKeyCache.has(imagePath)) return chromaKeyCache.get(imagePath);

    const promise = new Promise((resolve) => {
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        const img = new Image();
        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);

                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;
                for (let i = 0; i < data.length; i += 4) {
                    if (data[i] > 240 && data[i + 1] < 15 && data[i + 2] > 240) {
                        data[i + 3] = 0;
                    }
                }
                ctx.putImageData(imageData, 0, 0);
<<<<<<< HEAD
                resolve(canvas.toDataURL());
=======
                const dataUrl = canvas.toDataURL();
                warmDecodedImage(dataUrl);
                resolve(dataUrl);
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
            } catch (e) {
                resolve(imagePath);
            }
        };
<<<<<<< HEAD
        img.onerror = () => resolve(imagePath);
        img.src = imagePath;
    });
=======
        img.onerror = () => {
            chromaKeyCache.delete(imagePath);
            resolve(imagePath);
        };
        img.src = imagePath;
    });

    chromaKeyCache.set(imagePath, promise);
    return promise;
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
}

// --- THEME ASSET EXTRACTORS ---
function xmlHexToCss(val, fallback) {
    if (!val || !val.startsWith('0x')) return fallback;
    return '#' + val.slice(2).padStart(6, '0');
}

function getGlobalThemeAssets() {
    const gpsDataMenu = findMenuByTitle('GPS_DATA');
    const longPillMi = gpsDataMenu ? gpsDataMenu.getElementsByTagName('MI')[0] : null;
    const allMis = globalXmlDoc ? Array.from(globalXmlDoc.getElementsByTagName('MI')) : [];
    const barMi = allMis.find(n => n.getAttribute('ti') === 'BAR');

    return {
        bg: gpsDataMenu?.getAttribute('bi') || 'backgrounds/tat_general_back.gif',
        idlePill: longPillMi?.getAttribute('il') || 'icons/generic/tat_highlight_long_under.gif',
        focusPill: longPillMi?.getAttribute('fi') || 'icons/n_b_tat/n_b_tat_highlight_long.gif',
        statusBar: barMi?.getAttribute('di') || 'icons/n_b_tat/n_b_tat_statusbar.gif'
    };
}

function getMediaThemeAssets(menuNode, isMusic) {
    const mis = menuNode ? Array.from(menuNode.getElementsByTagName('MI')) : [];
    const findMiDi = (ti) => mis.find(n => n.getAttribute('ti') === ti)?.getAttribute('di');
    const mediaBarMi = mis.find(n => n.getAttribute('xP') === '58' && n.getAttribute('yP') === '183');
    const listTag = menuNode ? menuNode.getElementsByTagName(isMusic ? 'MU2' : 'MB')[0] : null;
    const prefix = isMusic ? 'AUDIO_' : 'VIDEO_';

    return {
        bg: menuNode?.getAttribute('bi') || 'backgrounds/tat_media_back.gif',
        selectBar: (isMusic ? listTag?.getAttribute('SelectBarIconR') : listTag?.getAttribute('SelectBarIcon'))
            || (isMusic ? 'icons/n_b_tat/n_b_tat_highlight_side_long.gif' : 'icons/n_b_tat/n_b_tat_highlight_side_short.gif'),
        mediaBar: mediaBarMi?.getAttribute('di') || 'icons/n_b_tat/n_b_tat_mediaplayer.gif',
        statusBar: findMiDi('BAR') || 'icons/n_b_tat/n_b_tat_statusbar.gif',
        iconPlay: findMiDi(prefix + 'PLAYING') || 'icons/generic/tat_media_playa.gif',
        iconPause: findMiDi(prefix + 'PAUSED') || 'icons/generic/tat_media_pausea.gif',
        iconStop: findMiDi(prefix + 'STOPPED') || 'icons/generic/tat_media_stopa.gif',
        iconRw: findMiDi(prefix + 'RW') || 'icons/generic/tat_media_preva.gif',
        iconFf: findMiDi(prefix + 'FF') || 'icons/generic/tat_media_nexta.gif',
        idleColor: xmlHexToCss(listTag?.getAttribute('tic'), '#000000'),
        playingColor: xmlHexToCss(listTag?.getAttribute('textPlayingColor'), '#009418')
    };
}

// --- HARDWARE DIAL RENDERER (Mimics APP2_MENU & APP3_MENU) ---
async function showSystemDial(type, adjust = 0) {
    let overlay = document.getElementById('gizmondo-sys-dial');

    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'gizmondo-sys-dial';
        overlay.style.position = 'absolute';
        overlay.style.left = '92px';
        overlay.style.top = '70px';
        overlay.style.width = '135px';
        overlay.style.height = '125px';
        overlay.style.zIndex = '9999';

        const bgImg = document.createElement('img');
        bgImg.style.position = 'absolute';
        bgImg.style.width = '100%';
        bgImg.style.height = '100%';
        applyChromaKey(sanitizePath('icons/dial/tat_volbri_back.gif')).then(src => bgImg.src = src);
        overlay.appendChild(bgImg);

        const fgImg = document.createElement('img');
        fgImg.id = 'sys-dial-fg';
        fgImg.style.position = 'absolute';
        fgImg.style.left = '28px';
        fgImg.style.top = '26px';
        fgImg.style.width = '79px';
        fgImg.style.height = '79px';
        overlay.appendChild(fgImg);

        const title = document.createElement('div');
        title.id = 'sys-dial-title';
        title.style.position = 'absolute';
        title.style.top = '3px';
        title.style.width = '135px';
        title.style.textAlign = 'center';
        title.style.color = '#fff';
        title.style.fontFamily = "'GizmondoNative', sans-serif";
        title.style.fontSize = '12px';
        title.style.fontWeight = 'bold';
        overlay.appendChild(title);

        document.getElementById('gizmondo-screen').appendChild(overlay);
    }

    isDialActive = true;
    currentDialType = type;
    overlay.style.display = 'block';

    if (dialHideTimer) clearTimeout(dialHideTimer);
    dialHideTimer = setTimeout(() => {
        overlay.style.display = 'none';
        isDialActive = false;
    }, 3000);

    if (type === 'Volume') {
        sysVolume += adjust;
        if (sysVolume > 13) sysVolume = (adjust > 0 && adjust === 1) ? 0 : 13;
        if (sysVolume < 0) sysVolume = 0;

        const fgPath = sanitizePath(`icons/dial/tat_vol${sysVolume}.gif`);
        applyChromaKey(fgPath).then(src => document.getElementById('sys-dial-fg').src = src);
        document.getElementById('sys-dial-title').innerText = localization['356'] || 'VOLUME';

        if (window.NativeBridge && typeof window.NativeBridge.setGlobalVolume === 'function') {
            window.NativeBridge.setGlobalVolume(Math.round((sysVolume / 13) * 100));
        }
    }
    else if (type === 'Brightness') {
        sysBrightness += adjust;
        if (sysBrightness > 3) sysBrightness = (adjust > 0 && adjust === 1) ? 0 : 3;
        if (sysBrightness < 0) sysBrightness = 0;

        const fgPath = sanitizePath(`icons/dial/tat_bri${sysBrightness}.gif`);
        applyChromaKey(fgPath).then(src => document.getElementById('sys-dial-fg').src = src);
        document.getElementById('sys-dial-title').innerText = localization['360'] || 'BRIGHTNESS';

        if (window.NativeBridge && typeof window.NativeBridge.setGlobalBrightness === 'function') {
            const brightScale = [15, 45, 75, 100];
            window.NativeBridge.setGlobalBrightness(brightScale[sysBrightness]);
        }
    }
}

async function loadLanguage() {
    try {
        const response = await fetch(BASE_PATH + 'English.xml');
        if (!response.ok) throw new Error("English.xml file not found.");
        const xmlText = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "text/xml");

        const themeNode = xmlDoc.getElementsByTagName('THEME')[0];
        if (themeNode) {
            for (let i = 0; i < themeNode.attributes.length; i++) {
                const attr = themeNode.attributes[i];
                if (attr.name.startsWith('tag')) {
                    localization[attr.name.replace('tag', '')] = attr.value;
                }
            }
        }
    } catch (error) {
        console.error("Language load error:", error);
    }
}

async function fetchInstalledGames() {
    try {
        if (window.NativeBridge && typeof window.NativeBridge.listGames === 'function') {
            const rootDir = window.LibraryPaths ? window.LibraryPaths.root() : '';
            const rawJson = window.NativeBridge.listGames(rootDir);
            const parsedData = JSON.parse(rawJson);

            installedGamesLibrary = parsedData.games ? parsedData.games : parsedData;

            if (!Array.isArray(installedGamesLibrary)) {
                installedGamesLibrary = [];
            }

            installedGamesLibrary = installedGamesLibrary.filter(game => {
                const id = (game.id || '').toLowerCase();
                const name = (game.display_name || game.displayName || '').toLowerCase();
                return id !== 'gtshell' && !name.includes('gtshell');
            });
        } else {
            installedGamesLibrary = [];
        }
    } catch (e) {
        console.error("Failed to load game library:", e);
        installedGamesLibrary = [];
    }

    installedGamesLibrary.unshift({
        id: "add_gizmondo_games",
        display_name: "Add Gizmondo Games",
        isSystemLauncher: true
    });
    installedGamesLibrary.unshift({
        id: "homebrew_launcher",
        display_name: "Gizmondo Homebrew Launcher",
        isSystemLauncher: true
    });
}

function getHomebrewBasePath(game) {
    if (game && game.base_path) return game.base_path;
    return `flash_disk/Homebrew/${game.id}/`;
}

async function loadHomebrewLibrary() {
    try {
        if (window.NativeBridge && typeof window.NativeBridge.listHomebrew === 'function') {
            const rawJson = window.NativeBridge.listHomebrew();
            const data = JSON.parse(rawJson);
            homebrewGamesLibrary = Array.isArray(data.games) ? data.games : [];
            return;
        }
        const response = await fetch('flash_disk/Homebrew/homebrew.json');
        if (response.ok) {
            const data = await response.json();
            homebrewGamesLibrary = data.games || [];
        } else {
            homebrewGamesLibrary = [];
        }
    } catch (e) {
        console.error("Failed to load homebrew library:", e);
        homebrewGamesLibrary = [];
    }
}

<<<<<<< HEAD
=======
async function preloadThemeDuringBoot(themeFile = null) {
    try {
        const savedTheme = localStorage.getItem('gizmondo_active_theme');
        const targetTheme = themeFile || savedTheme || 'BlueSteel.xml';

        if (Object.keys(localization).length === 0) {
            await loadLanguage();
        }

        const response = await fetch(BASE_PATH + targetTheme);
        if (!response.ok) return;
        const xmlText = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "text/xml");
        preloadedThemeState = { themeFile: targetTheme, xmlDoc };

        const menus = Array.from(xmlDoc.getElementsByTagName('MN'));
        const mainMenu = menus.find(mn => mn.getAttribute('ti') === 'main_menu');
        if (mainMenu) {
            await preloadMenuIconAnimations(mainMenu);
        }
    } catch (e) {
        console.warn("Boot preload skipped:", e);
    }
}

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
async function initGizmondo(themeFile = null, skipToHomebrew = false, skipToLostWeb = false) {
    try {
        const savedTheme = localStorage.getItem('gizmondo_active_theme');
        currentThemeFile = themeFile || savedTheme || 'BlueSteel.xml';
        localStorage.setItem('gizmondo_active_theme', currentThemeFile);

<<<<<<< HEAD
        await loadLanguage();
        await fetchInstalledGames();

        const response = await fetch(BASE_PATH + currentThemeFile);
        if (!response.ok) throw new Error(`${currentThemeFile} file not found.`);
        const xmlText = await response.text();
        const parser = new DOMParser();
        globalXmlDoc = parser.parseFromString(xmlText, "text/xml");
=======
        if (Object.keys(localization).length === 0) {
            await loadLanguage();
        }
        await fetchInstalledGames();

        if (preloadedThemeState && preloadedThemeState.themeFile === currentThemeFile && preloadedThemeState.xmlDoc) {
            globalXmlDoc = preloadedThemeState.xmlDoc;
        } else {
            const response = await fetch(BASE_PATH + currentThemeFile);
            if (!response.ok) throw new Error(`${currentThemeFile} file not found.`);
            const xmlText = await response.text();
            const parser = new DOMParser();
            globalXmlDoc = parser.parseFromString(xmlText, "text/xml");
            preloadedThemeState = { themeFile: currentThemeFile, xmlDoc: globalXmlDoc };
        }
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)

        menuStack = [];
        const menus = Array.from(globalXmlDoc.getElementsByTagName('MN'));
        const mainMenu = menus.find(mn => mn.getAttribute('ti') === 'main_menu');

<<<<<<< HEAD
=======
        if (mainMenu) {
            // Ensure all main menu transition GIFs are warm in gifFrameCache (covers skin switches & Homebrew return)
            preloadMenuIconAnimations(mainMenu);
        }

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        if (skipToHomebrew) {
            renderHomebrewMenu(document.getElementById('gizmondo-screen'));
        } else if (skipToLostWeb) {
            renderLostWebServicesMenu(document.getElementById('gizmondo-screen'));
        } else if (mainMenu) {
            navigateToMenu(mainMenu);
        }
    } catch (error) {
        console.error("Failed to load GT Shell XML:", error);
    }
}

async function navigateToMenu(menuNode) {
    menuStack.push(menuNode);
    await renderMenu(menuNode);
}

async function popMenu() {
    if (menuStack.length > 1) {
        menuStack.pop();
        const previousMenu = menuStack[menuStack.length - 1];
        await renderMenu(previousMenu);
    }
}

function findMenuByTitle(title) {
    if (!globalXmlDoc) return null;
    const menus = Array.from(globalXmlDoc.getElementsByTagName('MN'));
    return menus.find(mn => mn.getAttribute('ti') === title);
}

function updateCalcDisplay() {
    const d = document.getElementById('gizmondo-calc-display');
    if (d) d.innerText = calcDisp;
}

async function updateIbDisplay(itemObj, direction = 1) {
    if (!itemObj.ibKeys || itemObj.ibKeys.length === 0) return;

    itemObj.ibIndex = (itemObj.ibIndex + direction + itemObj.ibKeys.length) % itemObj.ibKeys.length;
    const actualKey = itemObj.ibKeys[itemObj.ibIndex];
    const newTx = itemObj.ibItems[actualKey];

    if (itemObj.att === 'WallpaperEnabled') {
        const enabled = actualKey === 1 || String(newTx).toLowerCase() === 'on';
        localStorage.setItem('gizmondo_wallpaper_enabled', enabled ? '1' : '0');
        if (window.NativeBridge && typeof window.NativeBridge.setWallpaperEnabled === 'function') {
            window.NativeBridge.setWallpaperEnabled(enabled);
        }
        const activeScreen = document.getElementById('gizmondo-screen');
        if (activeScreen && menuStack.length > 0) {
            applyCustomWallpaperToScreen(activeScreen, menuStack[menuStack.length - 1]);
        }
    }

    let dispText = newTx;
    if (newTx && newTx.startsWith('#')) {
        dispText = localization[newTx.substring(1)] || newTx;
    }

    if (itemObj.textSpan) {
        itemObj.textSpan.innerText = dispText;
    }

    if (itemObj.att === 'TimeZone' && window.timezoneScMappings && window.timezoneScMappings[actualKey]) {
        const overlay = document.getElementById('timezone-overlay');
        if (overlay) {
            const cleanPath = sanitizePath(window.timezoneScMappings[actualKey]);
            overlay.src = await applyChromaKey(cleanPath);
            overlay.style.display = 'block';
        }
    }
}


function isWallpaperToggleActive() {
    if (window.NativeBridge && typeof window.NativeBridge.isWallpaperEnabled === 'function') {
        return Boolean(window.NativeBridge.isWallpaperEnabled());
    }
    return localStorage.getItem('gizmondo_wallpaper_enabled') === '1';
}

function getSavedWallpaperUrl() {
    if (window.NativeBridge && typeof window.NativeBridge.getWallpaper === 'function') {
        const nativeUrl = window.NativeBridge.getWallpaper();
        if (nativeUrl) return nativeUrl;
    }
    return localStorage.getItem('gizmondo_wallpaper_url') || '';
}

function applyCustomWallpaperToScreen(screen, menuNode) {
    if (!screen || !menuNode) return;
    const menuId = menuNode.getAttribute('ti') || '';
    const isContrasto = currentThemeFile.toLowerCase().includes('contrasto');
    const wpUrl = getSavedWallpaperUrl();
    const wpEnabled = isWallpaperToggleActive();

    const oldLayer = document.getElementById('gizmondo-custom-wallpaper-layer');
    if (oldLayer && oldLayer.parentNode) oldLayer.parentNode.removeChild(oldLayer);

    if (menuId === 'main_menu' && isContrasto && wpEnabled && wpUrl) {
        screen.style.backgroundImage = `url('${wpUrl}')`;
        screen.style.backgroundSize = '100% 100%';
        screen.style.backgroundPosition = 'center center';
        screen.style.backgroundRepeat = 'no-repeat';
    } else {
        const bgPath = sanitizePath(menuNode.getAttribute('bi'));
        if (bgPath) {
            screen.style.backgroundImage = `url('${bgPath}')`;
            screen.style.backgroundSize = 'cover';
        } else {
            screen.style.backgroundImage = 'none';
            screen.style.backgroundColor = '#111';
        }
    }
}

async function renderMenu(menuNode) {
    stopIconAnimation();
    const screen = document.getElementById('gizmondo-screen');
    screen.innerHTML = '';
    applyCustomWallpaperToScreen(screen, menuNode);

    const menuId = menuNode.getAttribute('ti') || 'unknown_menu';
    const children = Array.from(menuNode.children);

    let liveGpsElements = [];

    if (menuId.startsWith('GPS_') && window.NativeBridge && typeof window.NativeBridge.startGps === 'function') {
        window.NativeBridge.startGps();
    } else if (window.NativeBridge && typeof window.NativeBridge.stopGps === 'function') {
        window.NativeBridge.stopGps();
    }

    window.timezoneScMappings = {};

    const vfNode = children.find(child => child.tagName === 'VF');

if (vfNode) {
        screen.style.backgroundImage = 'none';
        screen.style.backgroundColor = 'transparent';
        document.body.style.backgroundColor = 'transparent';
        document.documentElement.style.backgroundColor = 'transparent';

        if (window.NativeBridge && typeof window.NativeBridge.startCamera === 'function') {
            window.NativeBridge.startCamera();
        }
    } else {
        applyCustomWallpaperToScreen(screen, menuNode);

        if (window.NativeBridge && typeof window.NativeBridge.stopCamera === 'function') {
            window.NativeBridge.stopCamera();
        }
        document.body.style.backgroundColor = '#000000';
        document.documentElement.style.backgroundColor = '#000000';
    }

    const bigIconImg = document.createElement('img');
    bigIconImg.style.position = 'absolute';
    bigIconImg.style.zIndex = '0';
    screen.appendChild(bigIconImg);

    const tbNode = children.find(child => {
        if (child.tagName !== 'TB') return false;
        const y = parseInt(child.getAttribute('yP') || '0', 10);
        const x = parseInt(child.getAttribute('xP') || '0', 10);
        return y >= 218 && x >= 45 && x <= 160;
    });

    let defaultFooterText = '';
    if (tbNode) {
        const rawTx = tbNode.getAttribute('tx') || '';
        defaultFooterText = rawTx.startsWith('#') ? (localization[rawTx.substring(1)] || '') : rawTx;
    }

    const footerBarDiv = document.createElement('div');
    footerBarDiv.style.position = 'absolute';
    footerBarDiv.style.left = `${tbNode ? tbNode.getAttribute('xP') : 64}px`;
    footerBarDiv.style.top = `${tbNode ? parseInt(tbNode.getAttribute('yP'), 10) - 2 : 223}px`;
    footerBarDiv.style.width = `${tbNode ? tbNode.getAttribute('xs') : 112}px`;
    footerBarDiv.style.height = `${tbNode ? tbNode.getAttribute('ys') : 20}px`;
    footerBarDiv.style.color = '#000000';
    footerBarDiv.style.display = 'flex';
    footerBarDiv.style.alignItems = 'center';
    footerBarDiv.style.justifyContent = 'center';
    footerBarDiv.style.textAlign = 'center';
    footerBarDiv.style.overflow = 'hidden';
    footerBarDiv.style.whiteSpace = 'nowrap';
    footerBarDiv.style.zIndex = '10';
    footerBarDiv.style.fontFamily = "'GizmondoNative', sans-serif";
    footerBarDiv.style.fontSize = '11px';
    footerBarDiv.style.fontWeight = 'bold';
    footerBarDiv.innerText = defaultFooterText;
    screen.appendChild(footerBarDiv);

    let focusableItems = [];
    let currentFocusIndex = menuStateMemory[menuId] || 0;

    if (menuNode.getAttribute('ti') === 'SKIN_SELECTION') {
        const activeIndex = AVAILABLE_THEMES.findIndex(t => t.file === currentThemeFile);
        currentFocusIndex = activeIndex >= 0 ? activeIndex : 0;
        menuStateMemory[menuId] = currentFocusIndex;

        const previewWrapper = document.createElement('div');
        previewWrapper.style.position = 'absolute';
        previewWrapper.style.left = '87px';
        previewWrapper.style.top = '68px';
        previewWrapper.style.width = '146px';
        previewWrapper.style.height = '110px';
        previewWrapper.style.overflow = 'hidden';
        previewWrapper.style.zIndex = '5';
        screen.appendChild(previewWrapper);

        const previewBg = document.createElement('img');
        previewBg.src = BASE_PATH + 'icons/generic/tat_skinprev_empty.gif';
        previewBg.style.position = 'absolute';
        previewBg.style.left = '0px';
        previewBg.style.top = '0px';
        previewBg.style.width = '146px';
        previewBg.style.height = '110px';
        previewWrapper.appendChild(previewBg);

        const previewImg = document.createElement('img');
        previewImg.src = BASE_PATH + AVAILABLE_THEMES[currentFocusIndex].preview;
        previewImg.style.position = 'absolute';
        previewImg.style.left = '3px';
        previewImg.style.top = '3px';
        previewImg.style.width = '140px';
        previewImg.style.height = '104px';
        previewWrapper.appendChild(previewImg);

        const pillContainer = document.createElement('div');
        pillContainer.style.position = 'absolute';
        pillContainer.style.left = '26px';
        pillContainer.style.top = '42px';
        pillContainer.style.width = '268px';
        pillContainer.style.height = '18px';
        pillContainer.style.display = 'flex';
        pillContainer.style.alignItems = 'center';
        pillContainer.style.justifyContent = 'center';
        pillContainer.style.padding = '0 10px';
        pillContainer.style.boxSizing = 'border-box';
        pillContainer.style.cursor = 'pointer';
        pillContainer.style.zIndex = '5';

        const pillGraphic = document.createElement('img');
        pillGraphic.src = await applyChromaKey(BASE_PATH + 'icons/n_b_tat/n_b_tat_highlight_longcircle.gif');
        pillGraphic.style.position = 'absolute';
        pillGraphic.style.left = '0';
        pillGraphic.style.top = '0';
        pillGraphic.style.width = '100%';
        pillGraphic.style.height = '100%';
        pillGraphic.style.zIndex = '0';
        pillContainer.appendChild(pillGraphic);

        const leftArrow = document.createElement('span');
        leftArrow.style.position = 'relative';
        leftArrow.style.zIndex = '1';
        leftArrow.style.color = '#FFFFFF';
        leftArrow.style.fontFamily = "'GizmondoNative', sans-serif";
        leftArrow.style.fontSize = '11px';
        leftArrow.innerText = '';
        pillContainer.appendChild(leftArrow);

        const pillText = document.createElement('span');
        pillText.style.position = 'relative';
        pillText.style.zIndex = '1';
        pillText.style.color = '#FFFFFF';
        pillText.style.fontFamily = "'GizmondoNative', sans-serif";
        pillText.style.fontSize = '11px';
        pillText.innerText = AVAILABLE_THEMES[currentFocusIndex].name;
        pillContainer.appendChild(pillText);

        const rightArrow = document.createElement('span');
        rightArrow.style.position = 'relative';
        rightArrow.style.zIndex = '1';
        rightArrow.style.color = '#FFFFFF';
        rightArrow.style.fontFamily = "'GizmondoNative', sans-serif";
        rightArrow.style.fontSize = '11px';
        rightArrow.innerText = '';
        pillContainer.appendChild(rightArrow);

        screen.appendChild(pillContainer);

        pillContainer.addEventListener('click', () => {
            if (focusableItems[currentFocusIndex]) {
                focusableItems[currentFocusIndex].action();
            }
        });

        AVAILABLE_THEMES.forEach((theme) => {
            const itemObj = {
                div: document.createElement('div'),
                footerText: localization['1062'] || 'SKINS',
                previewSrc: BASE_PATH + theme.preview,
                themeName: theme.name,
                action: () => initGizmondo(theme.file)
            };
            focusableItems.push(itemObj);
        });

        const originalUpdateFocus = updateFocus;
        updateFocus = function(direction = 'none') {
            originalUpdateFocus(direction);
            const currentItem = focusableItems[currentFocusIndex];
            if (currentItem) {
                if (currentItem.previewSrc) {
                    previewImg.src = currentItem.previewSrc;
                }
                if (currentItem.themeName) {
                    pillText.innerText = currentItem.themeName;
                }
            }
        };
    }

    for (let index = 0; index < children.length; index++) {
        const node = children[index];
        let isHidden = node.getAttribute('hd') === 'y';

        if (node.getAttribute('ti') === 'MSG_PR_TITLE_INBOX') {
            continue;
        }

        if (isHidden) continue;
        if (node.getAttribute('ti') === 'GSM_NETWORKNAME') continue;
        if (node === tbNode) continue;
        if (node.tagName === 'VF') continue;

        if (node.tagName === 'SC' && node.getAttribute('att') === 'TimeZone') {
            const overlayImg = document.createElement('img');
            overlayImg.id = 'timezone-overlay';
            overlayImg.style.position = 'absolute';
            overlayImg.style.left = `${node.getAttribute('xP')}px`;
            overlayImg.style.top = `${node.getAttribute('yP')}px`;
            overlayImg.style.width = `${node.getAttribute('xs')}px`;
            overlayImg.style.height = `${node.getAttribute('ys')}px`;
            overlayImg.style.zIndex = '-1';
            overlayImg.style.display = 'none';
            screen.appendChild(overlayImg);

            for (let i = 0; i < 200; i++) {
                if (node.hasAttribute(`valueDisabledBitmap${i}`)) {
                    window.timezoneScMappings[i] = node.getAttribute(`valueDisabledBitmap${i}`);
                }
            }
            continue;
        }

        if (node.tagName === 'SC' && node.getAttribute('att')?.startsWith('SatVisible')) {
            const barIndex = parseInt(node.getAttribute('att').replace('SatVisible', '')) - 1;
            const bgPath = sanitizePath(node.getAttribute('di') || 'icons/generic/tat_sat_visible3.gif');

            const barWrapper = document.createElement('div');
            barWrapper.style.position = 'absolute';
            barWrapper.style.left = `${node.getAttribute('xP')}px`;
            barWrapper.style.bottom = `${240 - parseInt(node.getAttribute('yP')) - parseInt(node.getAttribute('ys'))}px`;
            barWrapper.style.width = `${node.getAttribute('xs')}px`;
            barWrapper.style.height = `0px`;
            barWrapper.style.overflow = 'hidden';
            barWrapper.style.zIndex = '5';

            const barImg = document.createElement('img');
            applyChromaKey(bgPath).then(src => barImg.src = src);
            barImg.style.position = 'absolute';
            barImg.style.bottom = '0px';
            barImg.style.width = '100%';
            barImg.style.height = `${node.getAttribute('ys')}px`;

            barWrapper.appendChild(barImg);
            screen.appendChild(barWrapper);

            liveGpsElements.push({
                el: barWrapper,
                att: 'SatBar',
                index: barIndex,
                maxHeight: parseInt(node.getAttribute('ys'))
            });
            continue;
        }

        if (node.tagName === 'SC' && (node.getAttribute('att')?.startsWith('SatAcqEph') || node.getAttribute('att')?.startsWith('SatEphAvail') || node.getAttribute('att')?.startsWith('SatInFix'))) {
            continue;
        }

        if (node.tagName === 'TB' && menuId === 'GPS_COVDATA' && (node.getAttribute('tx') === '#925' || node.getAttribute('tx') === '#926')) {
            continue;
        }

        if (node.tagName === 'TB' && menuId === 'GPS_COVDATA' && (node.getAttribute('att') === 'GPSLat' || node.getAttribute('att') === 'GPSLong' || node.getAttribute('att') === 'GPSLatCached' || node.getAttribute('att') === 'GPSLongCached')) {
            continue;
        }

        if (node.tagName === 'GPSSatView') {
            const radarContainer = document.createElement('div');
            radarContainer.style.position = 'absolute';
            radarContainer.style.left = `${node.getAttribute('xP')}px`;
            radarContainer.style.top = `${node.getAttribute('yP')}px`;
            radarContainer.style.width = `${node.getAttribute('xs')}px`;
            radarContainer.style.height = `${node.getAttribute('ys')}px`;
            radarContainer.style.zIndex = '5';
            screen.appendChild(radarContainer);

            liveGpsElements.push({
                el: radarContainer,
                att: 'SatRadar',
                centerX: parseInt(node.getAttribute('xs')) / 2,
                centerY: parseInt(node.getAttribute('ys')) / 2,
                radius: parseInt(node.getAttribute('xs')) / 2,
                satIcon: await applyChromaKey(sanitizePath(node.getAttribute('visible') || 'icons/generic/tat_sat black.gif'))
            });
            continue;
        }

        if (node.tagName === 'TB' || node.tagName === 'CA') {
            const xP = node.getAttribute('xP');
            let yP = node.getAttribute('yP');
            let xs = node.getAttribute('xs');
            const ys = node.getAttribute('ys');
            const txAttr = node.getAttribute('tx') || "";
            const attAttr = node.getAttribute('att') || "";
            const tiAttr = node.getAttribute('ti') || "";

            const hiddenOverlaps = [
                'NO_EMAIL_ITEMS_STRING', 'NO_SMS_ITEMS_STRING', 'NO_MMS_ITEMS_STRING', 'NO_ITEMS_STRING',
                'MSG_BROWSER_TOT_VIEW', 'MSG_BROWSER_TOT_FOLDER', 'MSG_BROWSER_TOT_UNREAD'
            ];
            if (hiddenOverlaps.includes(tiAttr)) {
                continue;
            }

            let dispText = txAttr.startsWith('#') ? localization[txAttr.substring(1)] : txAttr;
            if (node.tagName === 'CA') dispText = calcDisp;

            if (attAttr === 'ConversionRate') dispText = convRate;
            if (attAttr === 'ConversionValueFrom') dispText = convValueFrom;
            if (attAttr === 'ConversionValueTo') dispText = convValueTo;
            if (attAttr === 'ConversionNameFrom') dispText = 'GBP';
            if (attAttr === 'ConversionNameTo') dispText = 'USD';

            const deviceStats = {
                'TerminalID': 'GIZ-S26-ULTRA',
                'LIBGLES_VER': 'PocketGiz v1.0',
                'GTFreeDiskSpace': '850 MB',
                'SDFreeDiskSpace': '1024 GB',
                'SIMNumber': 'Unknown',
                'FreeMemory': '12054 KB',
                'IMEI': '359881030312345',
                'IMSI': '234159000123456',
                'GSMModemInfo': 'Emulated Modem',
                'PCB_VER': 'Rev 2.0',
                'BOOT_VER': '1.0.3',
                'OAL_VER': '1.2.0',
                'GTSHELL_VER': '1.19.0009',
                'NVDDI_VER': '1.0.1',
                'GFSDK_VER': '1.5.0',
                'GPSVer': 'PocketGiz GPS v1'
            };
            if (deviceStats[attAttr]) dispText = deviceStats[attAttr];
            if (attAttr && attAttr.startsWith('GPS')) dispText = "Wait...";

            const tbDiv = document.createElement('div');
            tbDiv.style.position = 'absolute';
            tbDiv.style.fontSize = '11px';
            if (xP) tbDiv.style.left = `${xP}px`;

            if (node.tagName === 'CA') {
                tbDiv.style.top = parseInt(yP) + 'px';
                tbDiv.style.width = (parseInt(xs) - 10) + 'px';
                tbDiv.style.height = '12px';
                tbDiv.style.paddingRight = "10px";
                tbDiv.style.fontSize = '12px';
            } else {
                if (yP) tbDiv.style.top = `${yP}px`;
                if (xs) tbDiv.style.width = `${xs}px`;
                if (ys) tbDiv.style.height = `${ys}px`;
            }

            tbDiv.style.display = 'flex';
            tbDiv.style.alignItems = 'center';
            tbDiv.style.justifyContent = node.getAttribute('rightJust') === 'y' ? 'flex-end' : (node.getAttribute('ctr') === 'y' ? 'center' : 'flex-start');

            let textColor = '#FFF';
            if (node.tagName === 'CA' || node.getAttribute('tic') === 'color5') {
                textColor = '#000';
            }
            tbDiv.style.color = textColor;

            tbDiv.innerText = dispText || "";

            if ((attAttr && attAttr.startsWith('GPS')) || attAttr.startsWith('SatVehicleNbr')) {
                liveGpsElements.push({ el: tbDiv, att: attAttr });
            }

            if (tiAttr === 'GPS_RECEPTIONSTATUS_PLEASEWAIT' || tiAttr === 'GPS_RECEPTIONSTATUS_TRACKING') {
                liveGpsElements.push({ el: tbDiv, att: tiAttr });
            }

            if (node.tagName === 'CA') tbDiv.id = 'gizmondo-calc-display';
            screen.appendChild(tbDiv);
            continue;
        }

        if (node.tagName === 'SG') {
            const xP = parseInt(node.getAttribute('xP') || 0);
            const yP = parseInt(node.getAttribute('yP') || 0);
            const xs = parseInt(node.getAttribute('xs') || 0);
            const ys = parseInt(node.getAttribute('ys') || 0);
            const xNum = parseInt(node.getAttribute('xNum') || 1);
            const yNum = parseInt(node.getAttribute('yNum') || 1);
            const cw = xs / xNum;
            const ch = ys / yNum;
            const hasCalcFrame = node.getAttribute('selectionIcon') === 'icons\\generic\\tat_calcframe.gif';

            let chars = node.getAttribute('characters') || "";

            if (menuId === 'CONVERTER_MENU') {
                chars = "\\4\\\\4\\\\4\\\\4\\\\4\\\\4\\\\4\\\\4\\\\4\\\\4\\\\4\\123\\4\\\\4\\456\\4\\\\4\\789\\4\\\\4\\\\4\\0\\4\\\\4\\\\4\\\\5\\.\\7\\\\4\\";
            }
            let tokens = [];
            let i = 0;
            while (i < chars.length) {
                if (chars[i] === '\\') {
                    let nxt = chars.indexOf('\\', i + 1);
                    if (nxt !== -1) {
                        tokens.push({ type: 'action', val: chars.substring(i + 1, nxt) });
                        i = nxt + 1;
                    } else i++;
                } else {
                    tokens.push({ type: 'char', val: chars[i] });
                    i++;
                }
            }

            const sgDiv = document.createElement('div');
            sgDiv.style.position = 'absolute';
            sgDiv.style.left = xP + 'px';
            sgDiv.style.top = yP + 'px';
            sgDiv.style.width = xs + 'px';
            sgDiv.style.height = ys + 'px';
            screen.appendChild(sgDiv);

            tokens.forEach((tok, idx) => {
                const col = idx % xNum;
                const row = Math.floor(idx / xNum);

                let actionStr = "";
                let dispText = "";

                if (tok.type === 'action') {
                    actionStr = node.getAttribute('action' + tok.val) || node.getAttribute('actions' + tok.val) || "";
                    if (actionStr === "ACTION_DISABLED" || !actionStr) return;

                    if (actionStr === 'CAL_CE') dispText = 'CE';
                    else if (actionStr === 'CAL_C') dispText = 'C';
                    else if (actionStr === 'PREVIOUS_MENU') dispText = 'Exit';
                    else if (actionStr === 'TB_CANCEL') dispText = 'C';
                    else if (actionStr === 'CAL_MEMORYCLEAR') dispText = 'mc';
                    else if (actionStr === 'CAL_DIV') dispText = '/';
                    else if (actionStr === 'CAL_SQRT') dispText = 'Sqrt';
                    else if (actionStr === 'CAL_MEMORYRECALL') dispText = 'mR';
                    else if (actionStr === 'CAL_MUL') dispText = '*';
                    else if (actionStr === 'CAL_PERCENT') dispText = '%';
                    else if (actionStr === 'CAL_MEMORYSET') dispText = 'mS';
                    else if (actionStr === 'CAL_SUB') dispText = '-';
                    else if (actionStr === 'CAL_INV') dispText = '1/x';
                    else if (actionStr === 'CAL_MEMORYADD') dispText = 'M+';
                    else if (actionStr === 'CAL_ADD') dispText = '+';
                    else if (actionStr === 'CAL_EQUALS') dispText = '=';
                } else {
                    actionStr = "INPUT_" + tok.val;
                    dispText = tok.val;
                }

                const cellDiv = document.createElement('div');
                cellDiv.style.position = 'absolute';
                cellDiv.style.left = (col * cw) + 'px';
                cellDiv.style.top = (row * ch) + 'px';
                cellDiv.style.width = (cw - 4) + 'px';
                cellDiv.style.height = (ch - 4) + 'px';
                cellDiv.style.display = 'flex';
                cellDiv.style.alignItems = 'center';
                cellDiv.style.justifyContent = 'center';
                cellDiv.style.backgroundColor = 'transparent';
                cellDiv.style.border = 'none';
                cellDiv.style.cursor = 'pointer';
                cellDiv.style.fontSize = '11px';

                cellDiv.innerText = dispText;

                let sgTextColor = '#FFFFFF';
                if (hasCalcFrame || node.getAttribute('tic') === 'color5') {
                    sgTextColor = '#000000';
                }
                cellDiv.style.color = sgTextColor;

                sgDiv.appendChild(cellDiv);

                const itemObj = {
                    div: cellDiv,
                    footerText: dispText,
                    action: actionStr,
                    isSipGridCell: true,
                    gridCols: xNum,
                    gridCol: col,
                    gridRow: row
                };

                const itemIndex = focusableItems.length;
                focusableItems.push(itemObj);

                cellDiv.addEventListener('mouseenter', () => {
                    currentFocusIndex = itemIndex;
                    menuStateMemory[menuId] = currentFocusIndex;
                    updateFocus('hover');
                });
                cellDiv.addEventListener('click', () => {
                    triggerItemAction(itemObj);
                });
            });
            continue;
        }

        if (node.tagName !== 'MI' && node.tagName !== 'MN' && node.tagName !== 'IB') continue;

        const xP = node.getAttribute('xP');
        const yP = node.getAttribute('yP');

        let ibItems = {};
        let ibKeys = [];
        if (node.tagName === 'IB') {
            for (let i = 0; i < 200; i++) {
                if (node.hasAttribute(`item${i}`)) {
                    ibItems[i] = node.getAttribute(`item${i}`);
                    ibKeys.push(i);
                }
            }
        }

        if (xP && yP) {
            let xs = node.getAttribute('xs');
            let ys = node.getAttribute('ys');

            if (node.tagName === 'IB' && node.getAttribute('att') === 'TimeZone') {
                ys = '16';
                node.setAttribute('il', 'icons/generic/tat_highlight_longcircle_under.gif');
                node.setAttribute('fi', 'icons/n_b_tat/n_b_tat_highlight_longcircle.gif');
            }

            const itemDiv = document.createElement('div');
            itemDiv.style.position = 'absolute';
            itemDiv.style.left = `${xP}px`;
            itemDiv.style.top = `${yP}px`;
            itemDiv.style.fontSize = '11px';

            if (xs) itemDiv.style.width = `${xs}px`;
            if (ys) itemDiv.style.height = `${ys}px`;

            const hasChromaKey = node.getAttribute('tc') === '0xff00ff';

            let rawBgAsset = node.getAttribute('di') || node.getAttribute('il');
            if (node.tagName === 'IB' && node.getAttribute('att') === 'WallpaperEnabled') {
                rawBgAsset = 'icons/generic/tat_highlight_long_under.gif';
            } else if (rawBgAsset && rawBgAsset.includes('highlight_longcircle_under')) {
                rawBgAsset = null;
            }
            const bgAssetPath = sanitizePath(rawBgAsset);
            if (bgAssetPath) {
                const finalBg = hasChromaKey ? await applyChromaKey(bgAssetPath) : bgAssetPath;
                const bgImg = document.createElement('img');
                bgImg.src = finalBg;
                bgImg.style.position = 'absolute';
                bgImg.style.zIndex = '-2';
                if (xs) bgImg.style.width = '100%';
                if (ys) bgImg.style.height = '100%';
                itemDiv.appendChild(bgImg);
            }

            const rawFi = sanitizePath(node.getAttribute('fi') || node.getAttribute('fi2'));
            let fiImg = null;
            if (rawFi) {
                const finalFi = hasChromaKey ? await applyChromaKey(rawFi) : rawFi;
                fiImg = document.createElement('img');
                fiImg.src = finalFi;
                fiImg.style.position = 'absolute';
                fiImg.style.zIndex = '-1';
                fiImg.style.display = 'none';
                if (xs) fiImg.style.width = '100%';
                if (ys) fiImg.style.height = '100%';
                itemDiv.appendChild(fiImg);
            }

            let textSpan = null;
            let tx = node.getAttribute('tx');

            if (node.tagName === 'IB' && !tx && ibKeys.length > 0) {
                tx = ibItems[ibKeys[0]];
            }

            if (node.tagName === 'MI' && !tx) {
                tx = node.getAttribute('formatting');
            }

            const ctr = node.getAttribute('ctr') === 'y' || node.tagName === 'IB';

            if (tx) {
                let dispText = tx;
                if (tx.startsWith('#')) {
                    const tagId = tx.substring(1);
                    dispText = localization[tagId] || "";
                }

                if (dispText && (dispText.includes('%d') || dispText.includes('%s'))) {
                    dispText = dispText.replace(/%[ds]/g, "0");
                }

                if (dispText) {
                    textSpan = document.createElement('span');
                    textSpan.style.display = 'flex';
                    textSpan.style.alignItems = 'center';
                    textSpan.style.justifyContent = ctr ? 'center' : 'flex-start';
                    if (!ctr) textSpan.style.paddingLeft = '5px';

                    textSpan.style.width = '100%';
                    textSpan.style.height = '100%';
                    textSpan.style.position = 'relative';
                    textSpan.style.zIndex = '1';
                    textSpan.style.fontSize = '11px';
                    textSpan.style.lineHeight = '1.15';
                    textSpan.innerText = dispText;
                    textSpan.style.color = '#000000';
                    textSpan.style.whiteSpace = 'pre';
                    itemDiv.appendChild(textSpan);
                }
            }

            screen.appendChild(itemDiv);

            const rawFi2 = sanitizePath(node.getAttribute('fi2'));
            const hasSubMenuTag = node.tagName === 'MN' && node.children.length > 0;
            const actionAttr = node.getAttribute('ac') || '';

            if ((rawFi || hasSubMenuTag || actionAttr || node.tagName === 'IB') && menuNode.getAttribute('ti') !== 'SKIN_SELECTION') {
                itemDiv.style.cursor = 'pointer';
                const processedFi2 = rawFi2 ? await applyChromaKey(rawFi2) : null;

                let footerText = '';
                if (tx && tx.startsWith('#')) {
                    footerText = localization[tx.substring(1)] || '';
                }

                const itemObj = {
                    div: itemDiv,
                    fiImg: fiImg,
                    textSpan: textSpan,
                    fi2: processedFi2,
                    rawAr2: sanitizePath(node.getAttribute('ar2')),
                    rawAl2: sanitizePath(node.getAttribute('al2')),
                    xP2: node.getAttribute('xP2'),
                    yP2: node.getAttribute('yP2'),
                    footerText: footerText.trim(),
                    nodeRef: node,
                    action: actionAttr,
                    ibItems: ibItems,
                    ibKeys: ibKeys,
                    ibIndex: 0,
                    att: node.getAttribute('att')
                };

                const itemIndex = focusableItems.length;
                focusableItems.push(itemObj);

                itemDiv.addEventListener('mouseenter', () => {
                    currentFocusIndex = itemIndex;
                    menuStateMemory[menuId] = currentFocusIndex;
                    updateFocus('hover');
                });

                itemDiv.addEventListener('click', () => {
                    currentFocusIndex = itemIndex;
                    menuStateMemory[menuId] = currentFocusIndex;
                    updateFocus('hover');
                    triggerItemAction(itemObj);
                });
            }
        }
    }

    // --- CAMERA VIEWFINDER OVERLAY & DARK R-TRIGGER DRAWER ---
    let cameraMenuBadge = null;
    let cameraActionDrawer = null;

    if (vfNode) {
        const camTopBar = document.createElement('div');
        camTopBar.style.cssText = 'position:absolute; left:0; top:0; width:320px; height:16px; background:rgba(0,0,0,0.45); z-index:20;';
        screen.appendChild(camTopBar);

        cameraMenuBadge = document.createElement('div');
        cameraMenuBadge.style.cssText = "position:absolute; right:8px; top:1px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; cursor:pointer; z-index:25;";
        cameraMenuBadge.innerText = 'MENU';
        screen.appendChild(cameraMenuBadge);

        const shotCounter = document.createElement('div');
        shotCounter.style.cssText = "position:absolute; right:52px; top:222px; width:44px; height:14px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:20;";
        shotCounter.innerText = '629';
        screen.appendChild(shotCounter);

        footerBarDiv.innerText = 'CAMERA & IMAGES';

        cameraActionDrawer = createGizmondoActionDrawer(screen, [
            {
                label: 'Capture',
                run: () => {
                    cameraActionDrawer.toggle(false);
                    if (window.NativeBridge && typeof window.NativeBridge.takePicture === 'function') {
                        window.NativeBridge.takePicture();
                    }
                }
            },
            {
                label: 'My Pictures',
                run: () => {
                    cameraActionDrawer.toggle(false);
                    renderPictureBrowser(document.getElementById('gizmondo-screen'), 'view');
                }
            }
        ], (open) => {
            if (cameraMenuBadge) cameraMenuBadge.style.visibility = open ? 'hidden' : 'visible';
        });

        cameraMenuBadge.onclick = () => cameraActionDrawer.toggle();
    }

    // --- AUTHENTIC MESSAGING BROWSER (BlueSteel.xml MESSAGEBROWSER2 + 2-LINE ROWS) ---
    if (menuId === 'MessageBrowserMenu') {
        const msgSelectBarUrl = await applyChromaKey(BASE_PATH + 'icons/n_b_tat/n_b_tat_highlight_msg.gif');
        const folderSpineUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_music_folders_collapsed.gif');
        const folderPanelUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_music_folders.gif');
        const folderSideBarUrl = await applyChromaKey(BASE_PATH + 'icons/n_b_tat/n_b_tat_highlight_side_short.gif');
        const smsReadIconUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_MsgSMSRead.bmp');

        const shiftTop = document.createElement('div');
        shiftTop.style.cssText = "position:absolute; left:4px; top:1px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:20;";
        shiftTop.innerText = 'SHIFT';
        screen.appendChild(shiftTop);

        const menuTop = document.createElement('div');
        menuTop.id = 'msg-menu-badge';
        menuTop.style.cssText = "position:absolute; right:8px; top:1px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; cursor:pointer; z-index:25;";
        menuTop.innerText = 'MENU';
        screen.appendChild(menuTop);

        const folderHeader = document.createElement('div');
        folderHeader.style.cssText = "position:absolute; left:6px; top:23px; width:140px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; cursor:pointer; z-index:15;";
        folderHeader.innerText = activeSmsFolder.toUpperCase();
        screen.appendChild(folderHeader);

        const timeFilterHeader = document.createElement('div');
        timeFilterHeader.style.cssText = "position:absolute; right:8px; top:23px; width:120px; text-align:right; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:15;";
        timeFilterHeader.innerText = 'ALL';
        screen.appendChild(timeFilterHeader);

        // Left vertical folder tab rail
        const spineImg = document.createElement('img');
        spineImg.src = folderSpineUrl;
        spineImg.style.cssText = 'position:absolute; left:0px; top:42px; width:18px; height:152px; cursor:pointer; z-index:12;';
        screen.appendChild(spineImg);

        // Column headers: FROM (61), SUBJECT (151), DATE (270)
        const hdrFrom = document.createElement('div');
        hdrFrom.style.cssText = "position:absolute; left:61px; top:47px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; z-index:12;";
        hdrFrom.innerText = 'FROM';
        screen.appendChild(hdrFrom);

        const hdrSubj = document.createElement('div');
        hdrSubj.style.cssText = "position:absolute; left:151px; top:47px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; z-index:12;";
        hdrSubj.innerText = 'SUBJECT';
        screen.appendChild(hdrSubj);

        const hdrDate = document.createElement('div');
        hdrDate.style.cssText = "position:absolute; left:270px; top:47px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; z-index:12;";
        hdrDate.innerText = 'DATE';
        screen.appendChild(hdrDate);

        const msgListArea = document.createElement('div');
        msgListArea.style.cssText = 'position:absolute; left:0px; top:60px; width:320px; height:136px; z-index:10;';
        screen.appendChild(msgListArea);

        const msgCountFooter = document.createElement('div');
        msgCountFooter.style.cssText = "position:absolute; left:80px; top:200px; width:232px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; text-align:right; z-index:15;";
        screen.appendChild(msgCountFooter);

        // Left-hand Folder Drawer (icons/generic/tat_music_folders.gif at x=0, y=42, w=145, h=148)
        const folderDrawer = document.createElement('div');
        folderDrawer.style.cssText = 'position:absolute; left:0px; top:42px; width:145px; height:148px; display:none; z-index:55;';
        const folderBg = document.createElement('img');
        folderBg.src = folderPanelUrl;
        folderBg.style.cssText = 'position:absolute; left:0; top:0; width:145px; height:148px; z-index:0;';
        folderDrawer.appendChild(folderBg);

        const folderTitle = document.createElement('div');
        folderTitle.style.cssText = "position:absolute; left:10px; top:8px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:1;";
        folderTitle.innerText = 'SMS';
        folderDrawer.appendChild(folderTitle);

        const folderListDiv = document.createElement('div');
        folderListDiv.style.cssText = 'position:absolute; left:2px; top:26px; width:136px; display:flex; flex-direction:column; gap:2px; z-index:1;';
        folderDrawer.appendChild(folderListDiv);
        screen.appendChild(folderDrawer);

        const folderNames = ['Inbox', 'Archive', 'Sent', 'Drafts'];
        let folderDrawerOpen = false;
        let folderDrawerIdx = Math.max(0, folderNames.indexOf(activeSmsFolder));
        let selectedMsgIdx = 0;

        function renderSmsMessages() {
            const items = smsFolders[activeSmsFolder] || [];
            folderHeader.innerText = activeSmsFolder.toUpperCase();
            hdrFrom.innerText = (activeSmsFolder === 'Sent' || activeSmsFolder === 'Drafts') ? 'TO' : 'FROM';
            msgListArea.innerHTML = '';
            msgCountFooter.innerText = `${items.length} items in list   ${items.length} items in folder`;

            if (items.length === 0) {
                const emptyDiv = document.createElement('div');
                emptyDiv.style.cssText = "width:100%; padding-top:34px; text-align:center; color:#575656; font-family:'GizmondoNative',sans-serif; font-size:12px; font-weight:bold;";
                emptyDiv.innerText = `No ${activeSmsFolder} Messages`;
                msgListArea.appendChild(emptyDiv);
                return;
            }

            items.slice(0, 4).forEach((m, idx) => {
                const isSel = idx === selectedMsgIdx;
                const row = document.createElement('div');
                row.style.cssText = `
                    position:relative; width:320px; height:32px; cursor:pointer;
                    background:${isSel ? `url('${msgSelectBarUrl}') no-repeat center center` : 'transparent'};
                    background-size:100% 100%;
                    color:${isSel ? '#FFFFFF' : '#000000'};
                    font-family:'GizmondoNative',sans-serif; font-size:10px;
                `;

                const iconImg = document.createElement('img');
                iconImg.src = smsReadIconUrl;
                iconImg.style.cssText = 'position:absolute; left:32px; top:4px; width:14px; height:12px;';
                row.appendChild(iconImg);

                const senderCol = document.createElement('div');
                senderCol.style.cssText = 'position:absolute; left:61px; top:2px; width:86px; line-height:1.35; overflow:hidden; white-space:nowrap;';
                senderCol.innerHTML = `<div>${m.from || m.to || '60911'}</div><div>0.1k</div>`;
                row.appendChild(senderCol);

                const subjCol = document.createElement('div');
                subjCol.style.cssText = 'position:absolute; left:151px; top:2px; width:116px; height:28px; line-height:1.35; overflow:hidden; word-break:break-word;';
                subjCol.innerText = m.subject || m.body || '';
                row.appendChild(subjCol);

                const dateCol = document.createElement('div');
                dateCol.style.cssText = 'position:absolute; left:270px; top:2px; width:46px; line-height:1.35; overflow:hidden; white-space:nowrap;';
                dateCol.innerHTML = `<div>${m.date || '311205'}</div><div>${m.time || '01:24'}</div>`;
                row.appendChild(dateCol);

                row.onclick = () => {
                    selectedMsgIdx = idx;
                    renderSmsMessages();
                    renderSmsMessageViewer(screen, m, idx);
                };
                msgListArea.appendChild(row);
            });
        }

        function drawFolderDrawer() {
            folderListDiv.innerHTML = '';
            folderNames.forEach((fn, idx) => {
                const isSel = idx === folderDrawerIdx;
                const fRow = document.createElement('div');
                fRow.style.cssText = `
                    width:136px; height:18px; padding-left:16px; box-sizing:border-box;
                    display:flex; align-items:center; cursor:pointer;
                    background:${isSel ? `url('${folderSideBarUrl}') no-repeat center center` : 'transparent'};
                    background-size:100% 100%;
                    color:${isSel ? '#FFFFFF' : '#000000'};
                    font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold;
                `;
                fRow.innerText = fn;
                fRow.onclick = (ev) => {
                    ev.stopPropagation();
                    activeSmsFolder = fn;
                    selectedMsgIdx = 0;
                    toggleFolderDrawer(false);
                    renderSmsMessages();
                };
                folderListDiv.appendChild(fRow);
            });
        }

        function toggleFolderDrawer(force = null) {
            folderDrawerOpen = force !== null ? force : !folderDrawerOpen;
            folderDrawer.style.display = folderDrawerOpen ? 'block' : 'none';
            if (folderDrawerOpen) drawFolderDrawer();
        }

        spineImg.onclick = () => toggleFolderDrawer();
        folderHeader.onclick = () => toggleFolderDrawer();

        const msgActionDrawer = createGizmondoActionDrawer(screen, [
            { label: 'Delete Message', run: () => {
                msgActionDrawer.toggle(false);
                const list = smsFolders[activeSmsFolder] || [];
                if (list.length > 0) {
                    showGizmondoConfirmDialog(screen, 'Are you sure you want to delete message?', () => {
                        list.splice(selectedMsgIdx, 1);
                        selectedMsgIdx = Math.max(0, selectedMsgIdx - 1);
                        renderSmsMessages();
                    });
                }
            }},
            { label: 'New Message', run: () => {
                msgActionDrawer.toggle(false);
                renderNewSmsComposer(screen, savedContactsList[0] || { name: 'HR, HGNR', number: '455651595555' });
            }},
            { label: 'Reply to Message', run: () => {
                msgActionDrawer.toggle(false);
                const m = (smsFolders[activeSmsFolder] || [])[selectedMsgIdx];
                renderNewSmsComposer(screen, { name: m?.from || '60911', number: m?.from || '60911' });
            }},
            { label: 'Forward Message', run: () => {
                msgActionDrawer.toggle(false);
                const m = (smsFolders[activeSmsFolder] || [])[selectedMsgIdx];
                renderNewSmsComposer(screen, savedContactsList[0] || { name: 'HR, HGNR', number: '455651595555' }, m?.body || '');
            }},
            { label: 'Archive', run: () => {
                msgActionDrawer.toggle(false);
                const list = smsFolders[activeSmsFolder] || [];
                if (list.length > 0 && activeSmsFolder !== 'Archive') {
                    const [moved] = list.splice(selectedMsgIdx, 1);
                    smsFolders.Archive.unshift(moved);
                    selectedMsgIdx = Math.max(0, selectedMsgIdx - 1);
                    renderSmsMessages();
                }
            }},
            { label: 'Go to Folder...', run: () => {
                msgActionDrawer.toggle(false);
                toggleFolderDrawer(true);
            }},
            { label: 'Delete All in List', run: () => {
                msgActionDrawer.toggle(false);
                showGizmondoConfirmDialog(screen, 'Are you sure you want to delete all messages in this list?', () => {
                    smsFolders[activeSmsFolder] = [];
                    selectedMsgIdx = 0;
                    renderSmsMessages();
                });
            }}
        ], (open) => {
            menuTop.style.visibility = open ? 'hidden' : 'visible';
        });

        menuTop.onclick = () => msgActionDrawer.toggle();
        renderSmsMessages();

        window._msgCustomKeyHandler = function(e) {
            if (isRTriggerKey(e)) {
                e.preventDefault();
                if (folderDrawerOpen) toggleFolderDrawer(false);
                msgActionDrawer.toggle();
                return true;
            }
            if (isLTriggerKey(e)) {
                e.preventDefault();
                if (msgActionDrawer.isOpen()) msgActionDrawer.toggle(false);
                toggleFolderDrawer();
                return true;
            }
            if (msgActionDrawer.handleKey(e)) {
                return true;
            }
            if (folderDrawerOpen) {
                if (e.key === 'ArrowDown') {
                    folderDrawerIdx = (folderDrawerIdx + 1) % folderNames.length;
                    drawFolderDrawer();
                    e.preventDefault();
                    return true;
                }
                if (e.key === 'ArrowUp') {
                    folderDrawerIdx = (folderDrawerIdx - 1 + folderNames.length) % folderNames.length;
                    drawFolderDrawer();
                    e.preventDefault();
                    return true;
                }
                if (e.key === 'Enter') {
                    activeSmsFolder = folderNames[folderDrawerIdx];
                    selectedMsgIdx = 0;
                    toggleFolderDrawer(false);
                    renderSmsMessages();
                    e.preventDefault();
                    return true;
                }
                if (e.key === 'Escape') {
                    toggleFolderDrawer(false);
                    e.preventDefault();
                    return true;
                }
            }
            const items = smsFolders[activeSmsFolder] || [];
            if (e.key === 'ArrowDown' && items.length > 0) {
                selectedMsgIdx = (selectedMsgIdx + 1) % items.length;
                renderSmsMessages();
                e.preventDefault();
                return true;
            }
            if (e.key === 'ArrowUp' && items.length > 0) {
                selectedMsgIdx = (selectedMsgIdx - 1 + items.length) % items.length;
                renderSmsMessages();
                e.preventDefault();
                return true;
            }
            if (e.key === 'Enter' && items[selectedMsgIdx]) {
                renderSmsMessageViewer(screen, items[selectedMsgIdx], selectedMsgIdx);
                e.preventDefault();
                return true;
            }
            return false;
        };
    } else {
        window._msgCustomKeyHandler = null;
    }

    if (menuId === 'main_menu') {
        const dateDiv = document.createElement('div');
        dateDiv.style.position = 'absolute';
        dateDiv.style.left = '3px';
        dateDiv.style.top = '208px';
        dateDiv.style.width = '100px';
        dateDiv.style.height = '14px';
        dateDiv.style.display = 'flex';
        dateDiv.style.alignItems = 'center';
        dateDiv.style.justifyContent = 'flex-start';
        dateDiv.style.color = '#000000';
        dateDiv.style.zIndex = '15';
        dateDiv.style.fontFamily = "'GizmondoNative', sans-serif";
        dateDiv.style.fontSize = '11px';

        const now = new Date();
        const day = now.getDate().toString().padStart(2, '0');
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const year = now.getFullYear().toString().slice(-2);
        dateDiv.innerText = `${day}/${month}/${year}`;

        screen.appendChild(dateDiv);
    }

    const clockDiv = document.createElement('div');
    clockDiv.style.position = 'absolute';
    clockDiv.style.left = '5px';
    clockDiv.style.top = '220px';
    clockDiv.style.width = '42px';
    clockDiv.style.height = '14px';
    clockDiv.style.display = 'flex';
    clockDiv.style.alignItems = 'center';
    clockDiv.style.justifyContent = 'center';
    clockDiv.style.color = '#000000';
    clockDiv.style.fontSize = '11px';
    clockDiv.style.zIndex = '15';

    function updateClock() {
        const now = new Date();
        const hrs = now.getHours().toString().padStart(2, '0');
        const mins = now.getMinutes().toString().padStart(2, '0');
        clockDiv.innerText = `${hrs}:${mins}`;

        if (window.NativeBridge && typeof window.NativeBridge.getGpsJson === 'function') {
            try {
                const gpsStr = window.NativeBridge.getGpsJson();
                let gps = { lat: 0, lon: 0, speed: 0, accuracy: 0, time: 0 };

                if (gpsStr && gpsStr !== "{}") {
                    gps = JSON.parse(gpsStr);
                }

                const hasLock = (gps.lat !== 0 && gps.lon !== 0);

                const latStr = hasLock ? gps.lat.toFixed(6) : "Wait...";
                const lonStr = hasLock ? gps.lon.toFixed(6) : "Wait...";
                const speedStr = hasLock ? (gps.speed * 2.23694).toFixed(1) : "0";
                const accStr = hasLock ? gps.accuracy.toFixed(1) : "0";

                const satsVis = hasLock ? 7 : (Math.floor(Date.now() / 1000) % 5 + 1);
                const satsUsed = hasLock ? 5 : 0;

                let dateStr = "Wait...";
                if (gps.time > 0) {
                    const d = new Date(gps.time);
                    dateStr = d.getHours().toString().padStart(2, '0') + ":" +
                              d.getMinutes().toString().padStart(2, '0') + ":" +
                              d.getSeconds().toString().padStart(2, '0');
                }

                const dynamicStats = {
                    'GPSLat': latStr,
                    'GPSLong': lonStr,
                    'GPSLatCached': latStr,
                    'GPSLongCached': lonStr,
                    'GPSSpeed': speedStr + ' mph',
                    'GPSHError': accStr + ' m',
                    'GPSFixTime': dateStr,
                    'GPSSatsVis': satsVis.toString(),
                    'GPSSatsUsed': satsUsed.toString()
                };

                liveGpsElements.forEach(item => {
                    if (item.att && dynamicStats[item.att]) {
                        item.el.innerText = dynamicStats[item.att];
                    }

                    if (item.att === 'GPS_RECEPTIONSTATUS_PLEASEWAIT') {
                        item.el.style.display = hasLock ? 'none' : 'flex';
                    }
                    if (item.att === 'GPS_RECEPTIONSTATUS_TRACKING') {
                        item.el.style.display = hasLock ? 'flex' : 'none';
                    }

                    if (item.att === 'SatBar') {
                        let targetHeight = 0;
                        if (item.index < satsVis) {
                            targetHeight = hasLock ? (item.maxHeight * 0.8) : (item.maxHeight * 0.3 * (1 + (item.index % 2)));
                        }
                        item.el.style.height = `${targetHeight}px`;
                    }

                    if (item.att === 'SatRadar' && item.satIcon) {
                        item.el.innerHTML = '';
                        if (satsVis > 0) {
                            for (let i = 0; i < satsVis; i++) {
                                const angle = (i * (Math.PI * 2 / satsVis)) + (Date.now() / 2000);
                                const dist = item.radius * (hasLock ? 0.5 : 0.8);

                                const blip = document.createElement('img');
                                blip.src = item.satIcon;
                                blip.style.position = 'absolute';
                                blip.style.left = `${item.centerX + Math.cos(angle) * dist - 8}px`;
                                blip.style.top = `${item.centerY + Math.sin(angle) * dist - 8}px`;
                                blip.style.width = '16px';
                                blip.style.height = '16px';
                                item.el.appendChild(blip);
                            }
                        }
                    }
                });
            } catch (e) {
                console.error("GPS JSON parsing failed: ", e);
            }
        }
    }
    updateClock();
    screen.appendChild(clockDiv);

    if (window.gizmondoClockInterval) {
        clearInterval(window.gizmondoClockInterval);
    }
    window.gizmondoClockInterval = setInterval(updateClock, 1000);

    function updateFocus(direction = 'none') {
        if (currentFocusIndex >= focusableItems.length) currentFocusIndex = 0;

        focusableItems.forEach((item, idx) => {
            if (idx === currentFocusIndex) {
                if (item.isSipGridCell) {
                    item.div.style.backgroundColor = 'rgba(74, 144, 226, 0.5)';
                    item.div.style.borderRadius = '4px';
                }

                if (item.fiImg) item.fiImg.style.display = 'block';
                if (item.textSpan) item.textSpan.style.color = '#FFFFFF';
                footerBarDiv.innerText = item.footerText || defaultFooterText;

                const focusedNode = item.nodeRef;
                const rawAr2 = focusedNode ? focusedNode.getAttribute('ar2') : null;
                const rawAl2 = focusedNode ? focusedNode.getAttribute('al2') : null;
                const frameDelay = focusedNode ? parseInt(focusedNode.getAttribute('d') || '35', 10) : 35;

                const setStaticIcon = () => {
                    if (item.fi2) {
                        bigIconImg.src = item.fi2;
                        bigIconImg.style.left = `${item.xP2}px`;
                        bigIconImg.style.top = `${item.yP2}px`;
                        bigIconImg.style.display = 'block';
                    } else {
                        bigIconImg.style.display = 'none';
                    }
                };

                if (item.xP2 != null) bigIconImg.style.left = `${item.xP2}px`;
                if (item.yP2 != null) bigIconImg.style.top = `${item.yP2}px`;

                if (menuId === 'main_menu' && direction === 'down' && rawAl2) {
<<<<<<< HEAD
                    setStaticIcon();
                    playIconTransition(bigIconImg, sanitizePath(rawAl2), false, frameDelay, setStaticIcon);
                } else if (menuId === 'main_menu' && direction === 'up' && rawAr2) {
                    setStaticIcon();
                    playIconTransition(bigIconImg, sanitizePath(rawAr2), true, frameDelay, setStaticIcon);
=======
                    playIconTransition(bigIconImg, sanitizePath(rawAl2), false, frameDelay, setStaticIcon, setStaticIcon);
                } else if (menuId === 'main_menu' && direction === 'up' && rawAr2) {
                    playIconTransition(bigIconImg, sanitizePath(rawAr2), true, frameDelay, setStaticIcon, setStaticIcon);
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
                } else {
                    stopIconAnimation();
                    bigIconImg.style.visibility = 'visible';
                    setStaticIcon();
                }
            } else {
                if (item.isSipGridCell) {
                    item.div.style.backgroundColor = 'transparent';
                }
                if (item.fiImg) item.fiImg.style.display = 'none';
                if (item.textSpan) item.textSpan.style.color = '#000000';
            }
        });
    }

    function triggerItemAction(itemObj) {
        if (typeof itemObj.action === 'function') {
            itemObj.action();
            return;
        }

        if (itemObj.ibItems && itemObj.ibKeys.length > 0) {
            updateIbDisplay(itemObj, 1);
        }

        const node = itemObj.nodeRef;
        const ac = itemObj.action || '';
        const currentMenuId = menuStack[menuStack.length - 1] ? menuStack[menuStack.length - 1].getAttribute('ti') : '';

        if (ac === 'ALARM_ENABLE' || ac === 'ALARM_DISABLE') {
            popMenu();
            return;
        }

        if (currentMenuId === 'CONVERTER_MENU') {
            if (ac.startsWith('INPUT_')) {
                let val = ac.replace('INPUT_', '');
                if (!/[0-9.]/.test(val)) return;

                if (convValueFrom === '0' && val !== '.') {
                    convValueFrom = val;
                } else {
                    convValueFrom += val;
                }
                convValueTo = (parseFloat(convValueFrom || 0) * parseFloat(convRate)).toFixed(2).toString();
                renderMenu(menuStack[menuStack.length - 1]);
                return;
            }
            if (ac === 'TB_CANCEL') {
                convValueFrom = '0';
                convValueTo = '0.00';
                renderMenu(menuStack[menuStack.length - 1]);
                return;
            }
        }

        if (ac === 'AUTORUN_EXECUTABLE' || ac === 'ACTION_APP_EXECUTABLE') {
            renderCustomGameMenu(screen);
            return;
        }

        if (ac === 'JUMP_TO MyPictures') {
            const action2 = itemObj.nodeRef ? itemObj.nodeRef.getAttribute('action2') : '';
            const mode = action2 && action2.includes('WallpaperImage') ? 'wallpaper' : 'view';
            renderPictureBrowser(document.getElementById('gizmondo-screen'), mode);
            return;
        }

        if (ac === 'VF_TAKEPICTURE') {
            if (window.NativeBridge && typeof window.NativeBridge.takePicture === 'function') {
                window.NativeBridge.takePicture();
            }
            return;
        }

        const upperAc = ac.toUpperCase();
        const upperFooter = (itemObj.footerText || '').toUpperCase();
        const nodeTi = (node ? (node.getAttribute('ti') || '') : '').toUpperCase();

        if (upperAc.includes('GEOFENCE') || upperFooter.includes('GEOFENCE') || nodeTi.includes('GEOFENCE')) {
            renderSetGeofenceMenu(screen);
            return;
        }

        if (upperAc === 'JUMP_TO CONTACTS' || upperFooter === 'CONTACTS' || nodeTi === 'CONTACTS') {
            renderContactsMenu(screen);
            return;
        }

        if (upperAc === 'JUMP_TO CONVERTER_MENU' || upperFooter.includes('CURRENCY') || nodeTi === 'CONVERTER_MENU') {
            renderCurrencyConverterMenu(screen);
            return;
        }

        if (upperAc.includes('BLUETOOTH') || upperFooter.includes('BLUETOOTH') || nodeTi.includes('BLUETOOTH')) {
            renderBluetoothReceiveMenu(screen);
            return;
        }

        if (upperAc.includes('PROTECTED') || upperFooter.includes('PROTECTED') || nodeTi.includes('PROTECTED')) {
            renderProtectedPinScreen(screen);
            return;
        }

        if (upperAc.includes('REGISTER') || upperFooter.includes('REGISTER') || nodeTi.includes('REGISTER')) {
            renderRegistrationWizard(screen);
            return;
        }

        if (ac === 'JUMP_TO WEB_SERVICES') {
            const screen = document.getElementById('gizmondo-screen');
            screen.innerHTML = '';
            screen.style.backgroundImage = 'none';
            screen.style.backgroundColor = '#FFFFFF';

            const bootImg = document.createElement('img');
            bootImg.src = BASE_PATH + 'backgrounds/tat_connecting.gif';
            bootImg.style.position = 'absolute';
            bootImg.style.left = '0px';
            bootImg.style.top = '0px';
            bootImg.style.width = '320px';
            bootImg.style.height = '240px';
            bootImg.style.zIndex = '100';
            screen.appendChild(bootImg);

            setTimeout(() => {
                renderLostWebServicesMenu(screen);
            }, 2000);
            return;
        }

        const isSmartAddsTrigger =
            ac.toUpperCase().includes('SMART') ||
            (node && (node.getAttribute('ti') || '').toUpperCase().includes('SMART')) ||
            (itemObj.footerText && itemObj.footerText.toUpperCase().includes('SMART ADD'));
        if (isSmartAddsTrigger) {
            const targetTi = ac.startsWith('JUMP_TO ') ? ac.replace('JUMP_TO ', '').trim() : null;
            const targetMenu = (node && node.tagName === 'MN' && node.children.length > 0)
                ? node
                : (targetTi ? findMenuByTitle(targetTi) : null);
            renderSmartAddsMenu(screen, targetMenu);
            return;
        }

        if (node && node.tagName === 'MN' && node.children.length > 0) {
            if (node.getElementsByTagName('MU2').length > 0) {
                renderMusicPlayer(screen, node);
                return;
            }
            if (node.getElementsByTagName('MB').length > 0) {
                renderMoviePlayer(screen, node);
                return;
            }
            navigateToMenu(node);
            return;
        }

        if (ac.startsWith('INPUT_')) {
            let val = ac.replace('INPUT_', '');
            if (calcWait) {
                calcDisp = val;
                calcWait = false;
            } else {
                calcDisp = calcDisp === '0' ? val : calcDisp + val;
            }
            updateCalcDisplay();
            return;
        }

        if (ac === 'CAL_C' || ac === 'CAL_CE') {
            calcDisp = '0';
            calcOp = '';
            calcStored = 0;
            updateCalcDisplay();
            return;
        }

        if (ac === 'CAL_ADD' || ac === 'CAL_SUB' || ac === 'CAL_MUL' || ac === 'CAL_DIV') {
            calcStored = parseFloat(calcDisp);
            calcOp = ac;
            calcWait = true;
            return;
        }

        if (ac === 'CAL_EQUALS') {
            let cur = parseFloat(calcDisp);
            if (calcOp === 'CAL_ADD') calcDisp = (calcStored + cur).toString();
            if (calcOp === 'CAL_SUB') calcDisp = (calcStored - cur).toString();
            if (calcOp === 'CAL_MUL') calcDisp = (calcStored * cur).toString();
            if (calcOp === 'CAL_DIV') calcDisp = cur !== 0 ? (calcStored / cur).toString() : 'Error';
            calcWait = true;
            updateCalcDisplay();
            return;
        }

        if (ac === 'PREVIOUS_MENU') {
            popMenu();
            return;
        }

        if (ac.startsWith('JUMP_TO ')) {
            const targetTi = ac.replace('JUMP_TO ', '').trim();
            const targetMenu = findMenuByTitle(targetTi);
            if (targetMenu) {
                navigateToMenu(targetMenu);
            }
        }
    }

    window.onkeydown = function(e) {
        if (e.key === 'Volume') {
            e.preventDefault();
            showSystemDial('Volume', isDialActive && currentDialType === 'Volume' ? 1 : 0);
            return;
        }
        if (e.key === 'Brightness') {
            e.preventDefault();
            showSystemDial('Brightness', isDialActive && currentDialType === 'Brightness' ? 1 : 0);
            return;
        }

        if (isDialActive) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                showSystemDial(currentDialType, 1);
                return;
            }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                showSystemDial(currentDialType, -1);
                return;
            }
            if (e.key === 'Escape' || e.key === 'Enter') {
                e.preventDefault();
                const overlay = document.getElementById('gizmondo-sys-dial');
                if (overlay) overlay.style.display = 'none';
                isDialActive = false;
                if (dialHideTimer) clearTimeout(dialHideTimer);
                return;
            }
        }

        if (e.key === 'Geofence') {
            e.preventDefault();
            renderSetGeofenceMenu(screen);
            return;
        }

        if (typeof window._msgCustomKeyHandler === 'function' && window._msgCustomKeyHandler(e)) {
            return;
        }

        if (e.key === 'Home' && menuId !== 'main_menu') {
            e.preventDefault();
            initGizmondo(currentThemeFile);
            return;
        }

        if (vfNode && cameraActionDrawer) {
            if (isRTriggerKey(e)) {
                e.preventDefault();
                cameraActionDrawer.toggle();
                return;
            }
            if (cameraActionDrawer.handleKey(e)) {
                return;
            }
        }

        if (focusableItems.length === 0) {
            if (e.key === 'Escape') {
                popMenu();
                e.preventDefault();
            } else if (e.key === 'Enter' && vfNode && window.NativeBridge && typeof window.NativeBridge.takePicture === 'function') {
                try {
                    window.NativeBridge.takePicture();
                } catch (err) {
                    console.error("Error executing takePicture:", err);
                }
                e.preventDefault();
            }
            return;
        }

        const currentItem = focusableItems[currentFocusIndex];

        if (e.key === 'ArrowRight') {
            if (currentItem && currentItem.ibKeys && currentItem.ibKeys.length > 0) {
                updateIbDisplay(currentItem, 1);
                e.preventDefault();
                return;
            }
            currentFocusIndex = (currentFocusIndex + 1) % focusableItems.length;
            menuStateMemory[menuId] = currentFocusIndex;
            updateFocus('right');
            e.preventDefault();
        } else if (e.key === 'ArrowLeft') {
            if (currentItem && currentItem.ibKeys && currentItem.ibKeys.length > 0) {
                updateIbDisplay(currentItem, -1);
                e.preventDefault();
                return;
            }
            currentFocusIndex = (currentFocusIndex - 1 + focusableItems.length) % focusableItems.length;
            menuStateMemory[menuId] = currentFocusIndex;
            updateFocus('left');
            e.preventDefault();
        } else if (e.key === 'ArrowDown') {
            if (currentItem && currentItem.isSipGridCell) {
                const colItems = focusableItems
                    .map((item, index) => ({ item, index }))
                    .filter(obj => obj.item.isSipGridCell && obj.item.gridCol === currentItem.gridCol);

                if (colItems.length > 0) {
                    let idxInCol = colItems.findIndex(obj => obj.index === currentFocusIndex);
                    let nextIdxInCol = (idxInCol + 1) % colItems.length;
                    currentFocusIndex = colItems[nextIdxInCol].index;
                } else {
                    currentFocusIndex = (currentFocusIndex + 1) % focusableItems.length;
                }
            } else {
                currentFocusIndex = (currentFocusIndex + 1) % focusableItems.length;
            }
            menuStateMemory[menuId] = currentFocusIndex;
            updateFocus('down');
            e.preventDefault();
        } else if (e.key === 'ArrowUp') {
            if (currentItem && currentItem.isSipGridCell) {
                const colItems = focusableItems
                    .map((item, index) => ({ item, index }))
                    .filter(obj => obj.item.isSipGridCell && obj.item.gridCol === currentItem.gridCol);

                if (colItems.length > 0) {
                    let idxInCol = colItems.findIndex(obj => obj.index === currentFocusIndex);
                    let nextIdxInCol = (idxInCol - 1 + colItems.length) % colItems.length;
                    currentFocusIndex = colItems[nextIdxInCol].index;
                } else {
                    currentFocusIndex = (currentFocusIndex - 1 + focusableItems.length) % focusableItems.length;
                }
            } else {
                currentFocusIndex = (currentFocusIndex - 1 + focusableItems.length) % focusableItems.length;
            }
            menuStateMemory[menuId] = currentFocusIndex;
            updateFocus('up');
            e.preventDefault();
        } else if (e.key === 'Enter') {
            if (vfNode && window.NativeBridge && typeof window.NativeBridge.takePicture === 'function') {
                window.NativeBridge.takePicture();
            } else if (focusableItems[currentFocusIndex]) {
                triggerItemAction(focusableItems[currentFocusIndex]);
            }
            e.preventDefault();
        } else if (e.key === 'Escape') {
            popMenu();
            e.preventDefault();
        }
    };

    if (focusableItems.length > 0) {
        updateFocus('none');
        focusableItems.forEach((item) => {
            if (item.ibKeys && item.ibKeys.length > 0) {
                if (item.att === 'WallpaperEnabled') {
                    const enabled = isWallpaperToggleActive();
                    const idxForState = item.ibKeys.findIndex(k => enabled ? (k === 1) : (k === 0));
                    if (idxForState >= 0) {
                        item.ibIndex = (idxForState - 0 + item.ibKeys.length) % item.ibKeys.length;
                    }
                }
                updateIbDisplay(item, 0);
            }
        });
    }
}

// --- CUSTOM RENDERER FOR SMART ADDS (LIVE GIST HUB, 4 SLOTS) ---
async function renderSmartAddsMenu(screen, menuNode) {
    const theme = getGlobalThemeAssets();
    const bgAsset = menuNode?.getAttribute('bi') || theme.bg;

    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath(bgAsset)}')`;
    screen.style.backgroundColor = '#FFFFFF';
    screen.style.backgroundSize = '100% 100%';

    const focusPillUrl = await applyChromaKey(sanitizePath(theme.focusPill));
    const statusBarUrl = await applyChromaKey(sanitizePath(theme.statusBar));
    const popupBgUrl = await applyChromaKey(sanitizePath('backgrounds/tat_popupbig.gif'));

    const header = document.createElement('div');
    header.style.cssText = `
        position:absolute; left:5px; top:23px; width:240px; color:#FFFFFF;
        font-family:'GizmondoNative', sans-serif; font-size:12px; font-weight:bold; z-index:5;
    `;
    header.innerText = "SMART ADDS";
    screen.appendChild(header);

    const statusBadge = document.createElement('div');
    statusBadge.style.cssText = `
        position:absolute; right:8px; top:24px; color:#E0E0E0;
        font-family:'GizmondoNative', sans-serif; font-size:10px; z-index:5;
    `;
    statusBadge.innerText = "SYNCING...";
    screen.appendChild(statusBadge);

    const slotsContainer = document.createElement('div');
    slotsContainer.style.cssText = `
        position:absolute; left:0px; top:43px; width:320px; height:166px;
        display:flex; flex-direction:column; justify-content:space-between; z-index:5;
    `;
    screen.appendChild(slotsContainer);

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = `position:absolute; left:0; bottom:0; width:320px; height:27px; z-index:10;`;
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = `
        position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000000;
        font-family:'GizmondoNative', sans-serif; font-size:11px; font-weight:bold;
        display:flex; align-items:center; justify-content:center;
        overflow:hidden; white-space:nowrap; text-overflow:ellipsis; z-index:11;
    `;
    footer.innerText = "SMART ADDS";
    screen.appendChild(footer);

    attachMediaClock(screen);

    const defaultSlots = [
        {
            header: "POCKETGIZ v3.7 Update",
            title: "GTShell Accuracy Overhaul!",
            action: "popup",
            body: "Welcome to PocketGiz v3.7! Featuring authentic R-button MENU drawers in Movies, Music & Camera, Set Geofence, Currency Converter, Contacts & SMS Composer, Bluetooth Receive, and game boot splash animations."
        },
        {
            header: "HOMEBREW SPOTLIGHT",
            title: "Play Punchy Face",
            action: "homebrew",
            target: ""
        },
        {
            header: "APPYDEV YOUTUBE",
            title: "Watch @Appy_Dev Videos",
            action: "url",
            target: "https://www.youtube.com/@Appy_Dev"
        },
        {
            header: "POCKETGIZ PRO TIP",
            title: "Join the Project Gizmondo Reddit Community",
            action: "url",
            target: "https://www.reddit.com/r/ProjectGizmondo/"
        }
    ];

    let slots = defaultSlots;
    try {
        const cached = localStorage.getItem('gizmondo_smart_adds_cache');
        if (cached) {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed.slots) && parsed.slots.length > 0) {
                slots = parsed.slots.slice(0, 4);
            }
        }
    } catch (e) {
        console.error("Smart Adds cache parse error:", e);
    }

    let selectedIndex = 0;
    let isPopupOpen = false;
    let isActiveScreen = true;

    function drawSlots() {
        slotsContainer.innerHTML = '';
        slots.forEach((slot, idx) => {
            const isSel = idx === selectedIndex;
            const row = document.createElement('div');
            row.style.cssText = `
                width: 320px; height: 40px; padding: 3px 14px; box-sizing: border-box;
                display: flex; flex-direction: column; justify-content: center;
                cursor: pointer;
                background: ${isSel ? `url('${focusPillUrl}') no-repeat center center` : 'transparent'};
                background-size: 100% 100%;
            `;

            const hdr = document.createElement('div');
            hdr.style.cssText = `
                font-size: 9px; font-weight: bold; letter-spacing: 0.5px;
                color: ${isSel ? '#E8F4FF' : '#4A4A4A'};
                white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
            `;
            hdr.innerText = slot.header || `SMART ADD #${idx + 1}`;

            const ttl = document.createElement('div');
            ttl.style.cssText = `
                font-size: 11px; font-weight: bold; margin-top: 1px;
                color: ${isSel ? '#FFFFFF' : '#000000'};
                white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
            `;
            ttl.innerText = slot.title || '';

            row.appendChild(hdr);
            row.appendChild(ttl);

            row.onclick = () => {
                if (selectedIndex === idx) {
                    activateSlot(slot);
                } else {
                    selectedIndex = idx;
                    drawSlots();
                }
            };

            slotsContainer.appendChild(row);
        });

        const active = slots[selectedIndex];
        footer.innerText = active ? (active.header || 'SMART ADDS') : 'SMART ADDS';
    }

    function openSlotPopup(slot) {
        if (isPopupOpen) return;
        isPopupOpen = true;

        const popupWrap = document.createElement('div');
        popupWrap.id = 'smart-adds-popup';
        popupWrap.style.cssText = `
            position:absolute; left:10px; top:20px; width:300px; height:200px; z-index:100;
        `;

        const bg = document.createElement('img');
        bg.src = popupBgUrl;
        bg.style.cssText = `position:absolute; left:0; top:0; width:300px; height:200px; z-index:0;`;
        popupWrap.appendChild(bg);

        const pTitle = document.createElement('div');
        pTitle.style.cssText = `
            position:absolute; left:12px; top:6px; width:276px; color:#FFFFFF;
            font-size:11px; font-weight:bold; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:1;
        `;
        pTitle.innerText = slot.header || 'SMART ADDS';
        popupWrap.appendChild(pTitle);

        const pSub = document.createElement('div');
        pSub.style.cssText = `
            position:absolute; left:14px; top:30px; width:272px; color:#000000;
            font-size:11px; font-weight:bold; z-index:1;
        `;
        pSub.innerText = slot.title || '';
        popupWrap.appendChild(pSub);

        const pBody = document.createElement('div');
        pBody.style.cssText = `
            position:absolute; left:14px; top:52px; width:272px; height:114px; color:#000000;
            font-size:10px; line-height:1.35; overflow-y:auto; z-index:1;
        `;
        pBody.innerText = slot.body || '';
        popupWrap.appendChild(pBody);

        const pHint = document.createElement('div');
        pHint.style.cssText = `
            position:absolute; left:14px; bottom:10px; width:272px; text-align:center;
            color:#444444; font-size:10px; z-index:1;
        `;
        pHint.innerText = "PRESS STOP OR PLAY TO CLOSE";
        popupWrap.appendChild(pHint);

        popupWrap.onclick = closePopup;
        screen.appendChild(popupWrap);

        function closePopup() {
            if (!isPopupOpen) return;
            isPopupOpen = false;
            if (popupWrap.parentNode) popupWrap.parentNode.removeChild(popupWrap);
            window.onkeydown = smartAddsKeydown;
        }

        window.onkeydown = function(pe) {
            if (pe.key === 'Escape' || pe.key === 'Enter') {
                pe.preventDefault();
                closePopup();
            } else if (pe.key === 'ArrowDown') {
                pBody.scrollTop += 20;
                pe.preventDefault();
            } else if (pe.key === 'ArrowUp') {
                pBody.scrollTop -= 20;
                pe.preventDefault();
            }
        };
    }

    async function activateSlot(slot) {
        if (!slot) return;
        const action = (slot.action || 'none').toLowerCase();
        if (action === 'popup') {
            openSlotPopup(slot);
        } else if (action === 'url' && slot.target) {
            if (window.NativeBridge && typeof window.NativeBridge.openNativeBrowser === 'function') {
                window.NativeBridge.openNativeBrowser(slot.target);
            }
        } else if (action === 'homebrew') {
            isActiveScreen = false;
            if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
            if (slot.target) {
                await loadHomebrewLibrary();
                const match = homebrewGamesLibrary.find(g => (g.id || '').toLowerCase() === slot.target.toLowerCase());
                if (match && match.executable) {
                    sessionStorage.setItem('resume_homebrew_menu', 'true');
                    window.location.href = encodeURI(getHomebrewBasePath(match) + match.executable);
                    return;
                }
            }
            renderHomebrewMenu(screen);
        }
    }

    const smartAddsKeydown = function(e) {
        if (e.key === 'Volume') { e.preventDefault(); showSystemDial('Volume', isDialActive && currentDialType === 'Volume' ? 1 : 0); return; }
        if (e.key === 'Brightness') { e.preventDefault(); showSystemDial('Brightness', isDialActive && currentDialType === 'Brightness' ? 1 : 0); return; }
        if (isDialActive) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); showSystemDial(currentDialType, 1); return; }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); showSystemDial(currentDialType, -1); return; }
            if (e.key === 'Escape' || e.key === 'Enter') {
                e.preventDefault();
                document.getElementById('gizmondo-sys-dial').style.display = 'none';
                isDialActive = false;
                if (dialHideTimer) clearTimeout(dialHideTimer);
                return;
            }
        }

        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            if (selectedIndex < slots.length - 1) {
                selectedIndex++;
                drawSlots();
            }
            e.preventDefault();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            if (selectedIndex > 0) {
                selectedIndex--;
                drawSlots();
            }
            e.preventDefault();
        } else if (e.key === 'Enter') {
            activateSlot(slots[selectedIndex]);
            e.preventDefault();
        } else if (e.key === 'Escape') {
            isActiveScreen = false;
            if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
            if (menuStack.length > 0) {
                renderMenu(menuStack[menuStack.length - 1]);
            } else {
                initGizmondo(currentThemeFile);
            }
            e.preventDefault();
        }
    };

    window.onkeydown = smartAddsKeydown;
    drawSlots();

    try {
        const res = await fetch(`${SMART_ADDS_GIST_URL}?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const liveData = await res.json();
        if (Array.isArray(liveData.slots) && liveData.slots.length > 0) {
            localStorage.setItem('gizmondo_smart_adds_cache', JSON.stringify(liveData));
            if (isActiveScreen) {
                slots = liveData.slots.slice(0, 4);
                if (selectedIndex >= slots.length) selectedIndex = 0;
                statusBadge.innerText = liveData.version ? `v${liveData.version} LIVE` : 'LIVE';
                drawSlots();
            }
        }
    } catch (err) {
        console.warn("Smart Adds offline/fetch fallback:", err);
        if (isActiveScreen) {
            statusBadge.innerText = "OFFLINE";
        }
    }
}

// --- CUSTOM RENDERER FOR LOST WEB SERVICES MENU (THEMED) ---
async function renderLostWebServicesMenu(screen) {
    const theme = getGlobalThemeAssets();

    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath(theme.bg)}')`;
    screen.style.backgroundColor = '#FFFFFF';
    screen.style.backgroundSize = '100% 100%';

    const container = document.createElement('div');
    container.style.cssText = `position: absolute; top: 0; left: 0; width: 320px; height: 240px;`;
    screen.appendChild(container);

    const header = document.createElement('div');
    header.style.cssText = `
        position: absolute; top: 24px; left: 14px; width: 300px; text-align: left;
        color: #FFFFFF; font-family: 'GizmondoNative', sans-serif; font-size: 12px; font-weight: bold;
    `;
    header.innerText = "GPS & WEB SERVICES";
    container.appendChild(header);

    const optionsContainer = document.createElement('div');
    optionsContainer.style.cssText = `
        position: absolute; top: 66px; left: 26px; width: 268px; display: flex; flex-direction: column; gap: 10px;
    `;
    container.appendChild(optionsContainer);

    const idlePillUrl = await applyChromaKey(sanitizePath(theme.idlePill));
    const focusPillUrl = await applyChromaKey(sanitizePath(theme.focusPill));

    function drawWebOptions() {
        optionsContainer.innerHTML = '';
        webMenuOptions.forEach((opt, index) => {
            const isSelected = (index === currentWebMenuIndex);

            const optDiv = document.createElement('div');
            optDiv.style.cssText = `
                width: 268px; height: 16px;
                background: url('${isSelected ? focusPillUrl : idlePillUrl}') no-repeat center center;
                background-size: 100% 100%;
                display: flex; align-items: center; justify-content: center;
                cursor: pointer;
            `;

            const textSpan = document.createElement('span');
            textSpan.style.cssText = `
                color: ${isSelected ? '#FFFFFF' : '#000000'};
                font-family: 'GizmondoNative', sans-serif; font-size: 11px; font-weight: bold;
            `;
            textSpan.innerText = opt.title;
            optDiv.appendChild(textSpan);

            optDiv.addEventListener('click', () => {
                if (currentWebMenuIndex === index) {
                    if (opt.nativeUrl) {
                        if (window.NativeBridge && typeof window.NativeBridge.openNativeBrowser === 'function') {
                            window.NativeBridge.openNativeBrowser(opt.nativeUrl);
                        }
                    } else {
                        launchCustomHtmlOverlay(opt.html);
                    }
                } else {
                    currentWebMenuIndex = index;
                    drawWebOptions();
                    footerText.innerText = opt.title;
                }
            });

            optionsContainer.appendChild(optDiv);
        });
    }

    drawWebOptions();

    const statusBar = document.createElement('img');
    statusBar.src = await applyChromaKey(sanitizePath(theme.statusBar));
    statusBar.style.cssText = `position: absolute; bottom: 0; left: 0; width: 320px; height: 27px; z-index: 10;`;
    container.appendChild(statusBar);

    const footerText = document.createElement('div');
    footerText.style.cssText = `
        position: absolute; top: 223px; left: 64px; width: 112px; height: 20px; color: #000;
        font-family: 'GizmondoNative', sans-serif; font-size: 11px; font-weight: bold;
        display: flex; align-items: center; justify-content: center; white-space: nowrap; z-index: 11;
    `;
    container.appendChild(footerText);

    const clockDiv = document.createElement('div');
    clockDiv.style.cssText = `
        position: absolute; left: 5px; top: 220px; width: 42px; height: 14px;
        display: flex; align-items: center; justify-content: center; color: #000;
        font-family: 'GizmondoNative', sans-serif; font-size: 11px; z-index: 15;
    `;
    container.appendChild(clockDiv);

    function updateLostWebClock() {
        const now = new Date();
        const hrs = now.getHours().toString().padStart(2, '0');
        const mins = now.getMinutes().toString().padStart(2, '0');
        clockDiv.innerText = `${hrs}:${mins}`;
    }
    updateLostWebClock();

    if (window.gizmondoLostWebClockInterval) {
        clearInterval(window.gizmondoLostWebClockInterval);
    }
    window.gizmondoLostWebClockInterval = setInterval(updateLostWebClock, 1000);

    const menuKeydown = function(e) {
        if (e.key === 'Volume') { e.preventDefault(); showSystemDial('Volume', isDialActive && currentDialType === 'Volume' ? 1 : 0); return; }
        if (e.key === 'Brightness') { e.preventDefault(); showSystemDial('Brightness', isDialActive && currentDialType === 'Brightness' ? 1 : 0); return; }
        if (isDialActive) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); showSystemDial(currentDialType, 1); return; }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); showSystemDial(currentDialType, -1); return; }
            if (e.key === 'Escape' || e.key === 'Enter') {
                e.preventDefault();
                document.getElementById('gizmondo-sys-dial').style.display = 'none';
                isDialActive = false;
                if (dialHideTimer) clearTimeout(dialHideTimer);
                return;
            }
        }

        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            if (currentWebMenuIndex < webMenuOptions.length - 1) {
                currentWebMenuIndex++;
                drawWebOptions();
                footerText.innerText = webMenuOptions[currentWebMenuIndex].title;
            }
            e.preventDefault();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            if (currentWebMenuIndex > 0) {
                currentWebMenuIndex--;
                drawWebOptions();
                footerText.innerText = webMenuOptions[currentWebMenuIndex].title;
            }
            e.preventDefault();
        } else if (e.key === 'Enter') {
            const opt = webMenuOptions[currentWebMenuIndex];
            if (opt.nativeUrl) {
                if (window.NativeBridge && typeof window.NativeBridge.openNativeBrowser === 'function') {
                    window.NativeBridge.openNativeBrowser(opt.nativeUrl);
                }
            } else {
                launchCustomHtmlOverlay(opt.html);
            }
            e.preventDefault();
        } else if (e.key === 'Escape') {
            if (menuStack.length > 0) {
                renderMenu(menuStack[menuStack.length - 1]);
            } else {
                initGizmondo(currentThemeFile);
            }
            e.preventDefault();
        }
    };

    window.onkeydown = menuKeydown;
    footerText.innerText = webMenuOptions[currentWebMenuIndex].title;

    function launchCustomHtmlOverlay(htmlFile) {
        const overlay = document.createElement('iframe');
        overlay.id = 'gizmondo-webview-overlay';
        overlay.src = htmlFile;
        overlay.style.cssText = `
            position: absolute; top: 0; left: 0;
            width: 320px; height: 240px;
            border: none; z-index: 100; background: white;
        `;
        screen.appendChild(overlay);

        window.onkeydown = function(overlayEvent) {
            if (overlayEvent.key === 'Volume') { overlayEvent.preventDefault(); showSystemDial('Volume', isDialActive && currentDialType === 'Volume' ? 1 : 0); return; }
            if (overlayEvent.key === 'Brightness') { overlayEvent.preventDefault(); showSystemDial('Brightness', isDialActive && currentDialType === 'Brightness' ? 1 : 0); return; }
            if (isDialActive) {
                if (overlayEvent.key === 'ArrowRight' || overlayEvent.key === 'ArrowUp') { overlayEvent.preventDefault(); showSystemDial(currentDialType, 1); return; }
                if (overlayEvent.key === 'ArrowLeft' || overlayEvent.key === 'ArrowDown') { overlayEvent.preventDefault(); showSystemDial(currentDialType, -1); return; }
                if (overlayEvent.key === 'Escape' || overlayEvent.key === 'Enter') {
                    overlayEvent.preventDefault();
                    document.getElementById('gizmondo-sys-dial').style.display = 'none';
                    isDialActive = false;
                    if (dialHideTimer) clearTimeout(dialHideTimer);
                    return;
                }
            }

            if (overlayEvent.key === 'Escape') {
                overlayEvent.preventDefault();
                screen.removeChild(overlay);
                window.onkeydown = menuKeydown;
            }
        };
    }
}

function buildGameGraphicUrl(game) {
    if (!game || !game.id) return 'stock.bmp';

    if (game.id === "homebrew_launcher") {
        return 'homebrew.bmp';
    }
    if (game.id === "add_gizmondo_games") {
        return 'addgames.bmp';
    }

    const rootDir = window.LibraryPaths ? window.LibraryPaths.root() : '';

    if (window.NativeBridge && typeof window.NativeBridge.findGameGraphic === 'function') {
        const foundUrl = window.NativeBridge.findGameGraphic(rootDir, game.id, game.executable || '');
        if (foundUrl && !foundUrl.toLowerCase().endsWith('icon.png') && !foundUrl.startsWith('data:')) {
            return foundUrl;
        }
    }

    const gameFolder = rootDir + '/games/' + game.id + '/extracted/';
    const title = game.display_name || game.displayName || "Unknown Game";
    return 'file://' + gameFolder + title + '.bmp';
}

async function launchGameWithGizmondoSplash(screen, selectedGame) {
    const rootDir = window.LibraryPaths ? window.LibraryPaths.root() : '';

    screen.innerHTML = '';
    screen.style.backgroundImage = 'none';
    screen.style.backgroundColor = '#FFFFFF';

    const bgImg = document.createElement('img');
    bgImg.src = BASE_PATH + 'backgrounds/tat_loadgame_back.gif';
    bgImg.style.cssText = 'position:absolute; left:0; top:0; width:320px; height:240px; z-index:1;';
    screen.appendChild(bgImg);

    // Clipped wrapper stretches tat_loadgame_anim.gif cleanly to the inner card boundary
    // while hiding the 1px vertical edge line on the right side of the GIF.
    const animWrap = document.createElement('div');
    animWrap.style.cssText = 'position:absolute; left:74px; top:146px; width:172px; height:14px; overflow:hidden; z-index:6;';

    const animImg = document.createElement('img');
    animImg.src = BASE_PATH + 'icons/generic/tat_loadgame_anim.gif';
    animImg.onerror = function() {
        this.onerror = null;
        this.src = BASE_PATH + 'backgrounds/tat_loadgame_anim.gif';
    };
    animImg.style.cssText = 'position:absolute; left:-1px; top:0px; width:176px; height:14px;';
    animWrap.appendChild(animImg);
    screen.appendChild(animWrap);

    const loadingText = document.createElement('div');
    loadingText.style.cssText = "position:absolute; left:0; top:168px; width:320px; height:14px; color:#000000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:6;";
    loadingText.innerText = localization['985'] || 'LOADING';
    screen.appendChild(loadingText);

    window.onkeydown = function(e) { e.preventDefault(); };

    setTimeout(() => {
        if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
        window.NativeBridge.runGame(rootDir, selectedGame.id);
        setTimeout(() => {
            renderCustomGameMenu(screen);
        }, 250);
    }, 2200);
}

// --- GAMES LAUNCHER (THEMED PILL) ---
async function renderCustomGameMenu(screen) {
    const theme = getGlobalThemeAssets();

    screen.innerHTML = '';
    screen.style.backgroundImage = `url('gamemenu.bmp')`;
    screen.style.backgroundSize = '100% 100%';

    const selectedPillUrl = await applyChromaKey(sanitizePath(theme.focusPill));
    const borderPillUrl = await applyChromaKey('border.bmp');
    const upArrowUrl = await applyChromaKey('up.bmp');
    const downArrowUrl = await applyChromaKey('down.bmp');

    const container = document.createElement('div');
    container.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 320px;
        height: 240px;
        font-size: 11px;
    `;
    screen.appendChild(container);

    const graphicContainer = document.createElement('div');
    graphicContainer.id = 'game-graphic-container';
    graphicContainer.style.cssText = `
        position: absolute;
        top: 10px;
        left: 26px;
        width: 268px;
        height: 88px;
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 5;
    `;

    const graphicImg = document.createElement('img');
    graphicImg.id = 'game-graphic-img';
    graphicImg.style.cssText = `
        width: 268px;
        height: 88px;
        display: none;
    `;
    graphicContainer.appendChild(graphicImg);
    container.appendChild(graphicContainer);

    const arrowUp = document.createElement('div');
    arrowUp.style.cssText = `
        position: absolute;
        top: 102px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
    `;
    arrowUp.innerHTML = `<img src="${upArrowUrl}" style="width: 20px; height: 10px;">`;
    container.appendChild(arrowUp);

    const slotList = document.createElement('div');
    slotList.style.cssText = `
        position: absolute;
        top: 116px;
        left: 26px;
        width: 268px;
        height: 96px;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        gap: 4px;
    `;
    container.appendChild(slotList);

    const arrowDown = document.createElement('div');
    arrowDown.style.cssText = `
        position: absolute;
        top: 216px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
    `;
    arrowDown.innerHTML = `<img src="${downArrowUrl}" style="width: 20px; height: 10px;">`;
    container.appendChild(arrowDown);

function updateGraphic() {
        if (installedGamesLibrary.length === 0) {
            graphicImg.onerror = null;
            graphicImg.src = 'stock.bmp';
            graphicImg.style.display = 'block';
            return;
        }

        const selectedGame = installedGamesLibrary[currentGameIndex];
        const candidates = [];

        const primaryUrl = buildGameGraphicUrl(selectedGame);
        if (primaryUrl) candidates.push(primaryUrl);

        if (selectedGame && !selectedGame.isSystemLauncher && selectedGame.executable) {
            const exeName = selectedGame.executable.split('/').pop();
            const bmpName = exeName.replace(/\.exe$/i, '.bmp');
            const rootDir = window.LibraryPaths ? window.LibraryPaths.root() : '';
            const gameFolder = rootDir + '/games/' + selectedGame.id + '/extracted/';
            const exeBmpUrl = 'file://' + gameFolder + bmpName;
            if (!candidates.includes(exeBmpUrl)) {
                candidates.push(exeBmpUrl);
            }
        }

        if (!candidates.includes('stock.bmp')) {
            candidates.push('stock.bmp');
        }

        let attemptIdx = 0;
        graphicImg.onerror = function() {
            attemptIdx++;
            if (attemptIdx < candidates.length) {
                this.src = candidates[attemptIdx];
                this.style.display = 'block';
            } else {
                this.onerror = null;
                this.style.display = 'none';
            }
        };

        graphicImg.src = candidates[0];
        graphicImg.style.display = 'block';
    }

    function drawSlots() {
        slotList.innerHTML = '';
        const visibleGames = installedGamesLibrary.slice(gamePageOffset, gamePageOffset + GAME_PAGE_SIZE);

        visibleGames.forEach((game, index) => {
            const absoluteIndex = gamePageOffset + index;
            const isSelected = (absoluteIndex === currentGameIndex);

            const bgImg = isSelected ? selectedPillUrl : borderPillUrl;
            const textColor = isSelected ? '#FFFFFF' : '#000000';

            const gameTitle = game.display_name || game.displayName || "Unknown Game";

            const slotDiv = document.createElement('div');
            slotDiv.style.cssText = `
                width: 100%;
                height: 16px;
                background: url('${bgImg}') no-repeat center center;
                background-size: 100% 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
                font-size: 11px;
            `;

            slotDiv.innerHTML = `<span style="color: ${textColor}; font-family: 'GizmondoNative', sans-serif; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 230px; text-align: center;">${gameTitle}</span>`;
            slotList.appendChild(slotDiv);
        });

        arrowUp.style.display = gamePageOffset > 0 ? 'block' : 'none';
        arrowDown.style.display = (gamePageOffset + GAME_PAGE_SIZE < installedGamesLibrary.length) ? 'block' : 'none';
        updateGraphic();
    }

    drawSlots();

    window.onGameAddedFromNative = async function() {
        await fetchInstalledGames();
        drawSlots();
    };

    window.onkeydown = function(e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            if (installedGamesLibrary.length > 0) {
                if (currentGameIndex < installedGamesLibrary.length - 1) {
                    currentGameIndex++;
                    if (currentGameIndex >= gamePageOffset + GAME_PAGE_SIZE) {
                        gamePageOffset += GAME_PAGE_SIZE;
                    }
                    drawSlots();
                }
            }
            e.preventDefault();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            if (installedGamesLibrary.length > 0) {
                if (currentGameIndex > 0) {
                    currentGameIndex--;
                    if (currentGameIndex < gamePageOffset) {
                        gamePageOffset -= GAME_PAGE_SIZE;
                    }
                    drawSlots();
                }
            }
            e.preventDefault();
        } else if (e.key === 'Enter') {
            const selectedGame = installedGamesLibrary[currentGameIndex];
            if (selectedGame) {
                if (selectedGame.id === "homebrew_launcher") {
                    renderHomebrewMenu(screen);
                } else if (selectedGame.id === "add_gizmondo_games") {
                    if (window.NativeBridge && typeof window.NativeBridge.openAddGamePicker === 'function') {
                        window.NativeBridge.openAddGamePicker();
                    }
                } else if (window.NativeBridge && typeof window.NativeBridge.runGame === 'function') {
                    launchGameWithGizmondoSplash(screen, selectedGame);
                }
            }
            e.preventDefault();
        } else if (e.key === 'Escape') {
            initGizmondo(currentThemeFile);
            e.preventDefault();
        }
    };
}

// --- HOMEBREW LAUNCHER (THEMED PILL) ---
async function renderHomebrewMenu(screen) {
    await loadHomebrewLibrary();
    const theme = getGlobalThemeAssets();

    screen.innerHTML = '';
    screen.style.backgroundImage = `url('gamemenu.bmp')`;
    screen.style.backgroundSize = '100% 100%';

    const selectedPillUrl = await applyChromaKey(sanitizePath(theme.focusPill));
    const borderPillUrl = await applyChromaKey('border.bmp');
    const upArrowUrl = await applyChromaKey('up.bmp');
    const downArrowUrl = await applyChromaKey('down.bmp');

    const container = document.createElement('div');
    container.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 320px;
        height: 240px;
        font-size: 11px;
    `;
    screen.appendChild(container);

    const graphicContainer = document.createElement('div');
    graphicContainer.id = 'homebrew-graphic-container';
    graphicContainer.style.cssText = `
        position: absolute;
        top: 10px;
        left: 26px;
        width: 268px;
        height: 88px;
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 5;
    `;

    const graphicImg = document.createElement('img');
    graphicImg.id = 'homebrew-graphic-img';
    graphicImg.style.cssText = `
        width: 268px;
        height: 88px;
        display: none;
    `;
    graphicContainer.appendChild(graphicImg);
    container.appendChild(graphicContainer);

    const arrowUp = document.createElement('div');
    arrowUp.style.cssText = `
        position: absolute;
        top: 102px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
    `;
    arrowUp.innerHTML = `<img src="${upArrowUrl}" style="width: 20px; height: 10px;">`;
    container.appendChild(arrowUp);

    const slotList = document.createElement('div');
    slotList.style.cssText = `
        position: absolute;
        top: 116px;
        left: 26px;
        width: 268px;
        height: 96px;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        gap: 4px;
    `;
    container.appendChild(slotList);

    const arrowDown = document.createElement('div');
    arrowDown.style.cssText = `
        position: absolute;
        top: 216px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
    `;
    arrowDown.innerHTML = `<img src="${downArrowUrl}" style="width: 20px; height: 10px;">`;
    container.appendChild(arrowDown);

    function getMenuEntries() {
        return [
            { id: "homebrew_manager", display_name: "Homebrew Manager", isSystemLauncher: true },
            ...homebrewGamesLibrary
        ];
    }

    function updateGraphic(entries) {
        if (entries.length === 0) {
            graphicImg.src = 'homebrew.bmp';
            graphicImg.style.display = 'block';
            return;
        }

        const selected = entries[currentHomebrewIndex];
        if (!selected) return;

        if (selected.id === "homebrew_manager") {
            graphicImg.onerror = function() {
                this.onerror = null;
                this.src = 'homebrew.bmp';
            };
            graphicImg.src = 'homebrewmanager.bmp';
            graphicImg.style.display = 'block';
            return;
        }

        const graphicPath = selected.graphic
            ? encodeURI(getHomebrewBasePath(selected) + selected.graphic)
            : 'homebrew.bmp';

        graphicImg.onerror = function() {
            this.onerror = null;
            this.src = 'homebrew.bmp';
        };
        graphicImg.src = graphicPath;
        graphicImg.style.display = 'block';
    }

    function drawSlots() {
        slotList.innerHTML = '';
        const entries = getMenuEntries();

        if (currentHomebrewIndex >= entries.length) {
            currentHomebrewIndex = Math.max(0, entries.length - 1);
        }
        if (homebrewPageOffset > currentHomebrewIndex) {
            homebrewPageOffset = Math.floor(currentHomebrewIndex / GAME_PAGE_SIZE) * GAME_PAGE_SIZE;
        }

        const visibleGames = entries.slice(homebrewPageOffset, homebrewPageOffset + GAME_PAGE_SIZE);

        visibleGames.forEach((game, index) => {
            const absoluteIndex = homebrewPageOffset + index;
            const isSelected = (absoluteIndex === currentHomebrewIndex);
            const bgImg = isSelected ? selectedPillUrl : borderPillUrl;
            const textColor = isSelected ? '#FFFFFF' : '#000000';
            const gameTitle = game.display_name || "Unknown Game";

            const slotDiv = document.createElement('div');
            slotDiv.style.cssText = `
                width: 100%;
                height: 16px;
                background: url('${bgImg}') no-repeat center center;
                background-size: 100% 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
                cursor: pointer;
                font-size: 11px;
            `;

            slotDiv.innerHTML = `<span style="color: ${textColor}; font-family: 'GizmondoNative', sans-serif; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 230px; text-align: center;">${gameTitle}</span>`;

            slotDiv.addEventListener('click', () => {
                if (currentHomebrewIndex === absoluteIndex) {
                    if (game.id === "homebrew_manager") {
                        renderHomebrewManager(screen);
                    } else {
                        sessionStorage.setItem('resume_homebrew_menu', 'true');
                        const gamePath = encodeURI(getHomebrewBasePath(game) + game.executable);
                        window.location.href = gamePath;
                    }
                } else {
                    currentHomebrewIndex = absoluteIndex;
                    drawSlots();
                }
            });

            slotList.appendChild(slotDiv);
        });

        arrowUp.style.display = homebrewPageOffset > 0 ? 'block' : 'none';
        arrowDown.style.display = (homebrewPageOffset + GAME_PAGE_SIZE < entries.length) ? 'block' : 'none';
        updateGraphic(entries);
    }

    drawSlots();

    window.onHomebrewUpdatedFromNative = async function() {
        await loadHomebrewLibrary();
        drawSlots();
    };

    window.onkeydown = function(e) {
        const entries = getMenuEntries();
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            if (entries.length > 0 && currentHomebrewIndex < entries.length - 1) {
                currentHomebrewIndex++;
                if (currentHomebrewIndex >= homebrewPageOffset + GAME_PAGE_SIZE) {
                    homebrewPageOffset += GAME_PAGE_SIZE;
                }
                drawSlots();
            }
            e.preventDefault();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            if (entries.length > 0 && currentHomebrewIndex > 0) {
                currentHomebrewIndex--;
                if (currentHomebrewIndex < homebrewPageOffset) {
                    homebrewPageOffset -= GAME_PAGE_SIZE;
                }
                drawSlots();
            }
            e.preventDefault();
        } else if (e.key === 'Enter') {
            if (entries.length > 0) {
                const activeSlot = slotList.children[currentHomebrewIndex - homebrewPageOffset];
                if (activeSlot) {
                    activeSlot.click();
                }
            }
            e.preventDefault();
        } else if (e.key === 'Escape') {
            renderCustomGameMenu(screen);
            e.preventDefault();
        }
    };
}

// --- HOMEBREW MANAGER (INSTALL, DOWNLOAD & DELETE) ---
async function renderHomebrewManager(screen) {
    await loadHomebrewLibrary();
    const theme = getGlobalThemeAssets();

    screen.innerHTML = '';
    screen.style.backgroundImage = `url('gamemenu.bmp')`;
    screen.style.backgroundSize = '100% 100%';

    const selectedPillUrl = await applyChromaKey(sanitizePath(theme.focusPill));
    const borderPillUrl = await applyChromaKey('border.bmp');
    const upArrowUrl = await applyChromaKey('up.bmp');
    const downArrowUrl = await applyChromaKey('down.bmp');
    const popupBgUrl = await applyChromaKey(sanitizePath('backgrounds/tat_popupbig.gif'));

    const container = document.createElement('div');
    container.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 320px;
        height: 240px;
        font-size: 11px;
    `;
    screen.appendChild(container);

    const graphicContainer = document.createElement('div');
    graphicContainer.id = 'homebrew-mgr-graphic-container';
    graphicContainer.style.cssText = `
        position: absolute;
        top: 10px;
        left: 26px;
        width: 268px;
        height: 88px;
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 5;
    `;

    const graphicImg = document.createElement('img');
    graphicImg.id = 'homebrew-mgr-graphic-img';
    graphicImg.style.cssText = `
        width: 268px;
        height: 88px;
        display: none;
    `;
    graphicContainer.appendChild(graphicImg);
    container.appendChild(graphicContainer);

    const arrowUp = document.createElement('div');
    arrowUp.style.cssText = `
        position: absolute;
        top: 102px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
    `;
    arrowUp.innerHTML = `<img src="${upArrowUrl}" style="width: 20px; height: 10px;">`;
    container.appendChild(arrowUp);

    const slotList = document.createElement('div');
    slotList.style.cssText = `
        position: absolute;
        top: 116px;
        left: 26px;
        width: 268px;
        height: 96px;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        gap: 4px;
    `;
    container.appendChild(slotList);

    const arrowDown = document.createElement('div');
    arrowDown.style.cssText = `
        position: absolute;
        top: 216px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
    `;
    arrowDown.innerHTML = `<img src="${downArrowUrl}" style="width: 20px; height: 10px;">`;
    container.appendChild(arrowDown);

    let isConfirmOpen = false;

    function getManagerEntries() {
        return [
            { id: "install_homebrew", display_name: "+ Install Homebrew (.zip)", isInstaller: true },
            { id: "download_homebrew", display_name: "Download Homebrew (Web)", isDownloader: true },
            ...homebrewGamesLibrary
        ];
    }

    function updateGraphic(entries) {
        const selected = entries[currentHomebrewMgrIndex];
        if (!selected) {
            graphicImg.src = 'homebrew.bmp';
            graphicImg.style.display = 'block';
            return;
        }

        if (selected.isInstaller) {
            graphicImg.onerror = function() {
                this.onerror = null;
                this.src = 'addgames.bmp';
            };
            graphicImg.src = 'installhomebrew.bmp';
            graphicImg.style.display = 'block';
            return;
        }

        if (selected.isDownloader) {
            graphicImg.onerror = function() {
                this.onerror = null;
                this.src = 'homebrew.bmp';
            };
            graphicImg.src = 'downloadhomebrew.bmp';
            graphicImg.style.display = 'block';
            return;
        }

        const graphicPath = selected.graphic
            ? encodeURI(getHomebrewBasePath(selected) + selected.graphic)
            : 'homebrew.bmp';

        graphicImg.onerror = function() {
            this.onerror = null;
            this.src = 'homebrew.bmp';
        };
        graphicImg.src = graphicPath;
        graphicImg.style.display = 'block';
    }

    function openDeleteConfirm(game) {
        if (isConfirmOpen) return;
        isConfirmOpen = true;

        const popupWrap = document.createElement('div');
        popupWrap.id = 'homebrew-delete-popup';
        popupWrap.style.cssText = `
            position:absolute; left:10px; top:20px; width:300px; height:200px; z-index:100;
        `;

        const bg = document.createElement('img');
        bg.src = popupBgUrl;
        bg.style.cssText = `position:absolute; left:0; top:0; width:300px; height:200px; z-index:0;`;
        popupWrap.appendChild(bg);

        const pTitle = document.createElement('div');
        pTitle.style.cssText = `
            position:absolute; left:12px; top:6px; width:276px; color:#FFFFFF;
            font-size:11px; font-weight:bold; z-index:1;
        `;
        pTitle.innerText = "DELETE HOMEBREW";
        popupWrap.appendChild(pTitle);

        const pSub = document.createElement('div');
        pSub.style.cssText = `
            position:absolute; left:14px; top:48px; width:272px; color:#000000;
            font-size:12px; font-weight:bold; text-align:center; z-index:1;
        `;
        pSub.innerText = game.display_name || game.id;
        popupWrap.appendChild(pSub);

        const pBody = document.createElement('div');
        pBody.style.cssText = `
            position:absolute; left:14px; top:80px; width:272px; color:#222222;
            font-size:11px; text-align:center; line-height:1.4; z-index:1;
        `;
        pBody.innerText = "Remove this homebrew app from your Homebrew folder?";
        popupWrap.appendChild(pBody);

        const pHint = document.createElement('div');
        pHint.style.cssText = `
            position:absolute; left:14px; bottom:18px; width:272px; text-align:center;
            color:#444444; font-size:10px; font-weight:bold; z-index:1;
        `;
        pHint.innerText = "PLAY = DELETE   |   STOP = CANCEL";
        popupWrap.appendChild(pHint);

        screen.appendChild(popupWrap);

        function closePopup() {
            if (!isConfirmOpen) return;
            isConfirmOpen = false;
            if (popupWrap.parentNode) popupWrap.parentNode.removeChild(popupWrap);
            window.onkeydown = managerKeydown;
        }

        window.onkeydown = function(pe) {
            if (pe.key === 'Enter') {
                pe.preventDefault();
                closePopup();
                if (window.NativeBridge && typeof window.NativeBridge.deleteHomebrew === 'function') {
                    window.NativeBridge.deleteHomebrew(game.id);
                }
            } else if (pe.key === 'Escape') {
                pe.preventDefault();
                closePopup();
            }
        };
    }

    function drawSlots() {
        slotList.innerHTML = '';
        const entries = getManagerEntries();

        if (currentHomebrewMgrIndex >= entries.length) {
            currentHomebrewMgrIndex = Math.max(0, entries.length - 1);
        }
        if (homebrewMgrPageOffset > currentHomebrewMgrIndex) {
            homebrewMgrPageOffset = Math.floor(currentHomebrewMgrIndex / GAME_PAGE_SIZE) * GAME_PAGE_SIZE;
        }

        const visibleEntries = entries.slice(homebrewMgrPageOffset, homebrewMgrPageOffset + GAME_PAGE_SIZE);

        visibleEntries.forEach((entry, index) => {
            const absoluteIndex = homebrewMgrPageOffset + index;
            const isSelected = (absoluteIndex === currentHomebrewMgrIndex);
            const bgImg = isSelected ? selectedPillUrl : borderPillUrl;
            const textColor = isSelected ? '#FFFFFF' : '#000000';
            const label = (entry.isInstaller || entry.isDownloader)
                ? entry.display_name
                : `[DEL] ${entry.display_name || entry.id}`;

            const slotDiv = document.createElement('div');
            slotDiv.style.cssText = `
                width: 100%;
                height: 16px;
                background: url('${bgImg}') no-repeat center center;
                background-size: 100% 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
                cursor: pointer;
                font-size: 11px;
            `;

            slotDiv.innerHTML = `<span style="color: ${textColor}; font-family: 'GizmondoNative', sans-serif; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 230px; text-align: center;">${label}</span>`;

            slotDiv.addEventListener('click', () => {
                if (currentHomebrewMgrIndex === absoluteIndex) {
                    if (entry.isInstaller) {
                        if (window.NativeBridge && typeof window.NativeBridge.openHomebrewInstaller === 'function') {
                            window.NativeBridge.openHomebrewInstaller();
                        }
                    } else if (entry.isDownloader) {
                        if (window.NativeBridge && typeof window.NativeBridge.openExternalUrl === 'function') {
                            window.NativeBridge.openExternalUrl(HOMEBREW_HUB_URL);
                        }
                    } else {
                        openDeleteConfirm(entry);
                    }
                } else {
                    currentHomebrewMgrIndex = absoluteIndex;
                    drawSlots();
                }
            });

            slotList.appendChild(slotDiv);
        });

        arrowUp.style.display = homebrewMgrPageOffset > 0 ? 'block' : 'none';
        arrowDown.style.display = (homebrewMgrPageOffset + GAME_PAGE_SIZE < entries.length) ? 'block' : 'none';
        updateGraphic(entries);
    }

    const managerKeydown = function(e) {
        const entries = getManagerEntries();
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            if (entries.length > 0 && currentHomebrewMgrIndex < entries.length - 1) {
                currentHomebrewMgrIndex++;
                if (currentHomebrewMgrIndex >= homebrewMgrPageOffset + GAME_PAGE_SIZE) {
                    homebrewMgrPageOffset += GAME_PAGE_SIZE;
                }
                drawSlots();
            }
            e.preventDefault();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            if (entries.length > 0 && currentHomebrewMgrIndex > 0) {
                currentHomebrewMgrIndex--;
                if (currentHomebrewMgrIndex < homebrewMgrPageOffset) {
                    homebrewMgrPageOffset -= GAME_PAGE_SIZE;
                }
                drawSlots();
            }
            e.preventDefault();
        } else if (e.key === 'Enter') {
            if (entries.length > 0) {
                const activeSlot = slotList.children[currentHomebrewMgrIndex - homebrewMgrPageOffset];
                if (activeSlot) {
                    activeSlot.click();
                }
            }
            e.preventDefault();
        } else if (e.key === 'Escape') {
            renderHomebrewMenu(screen);
            e.preventDefault();
        }
    };

    window.onHomebrewUpdatedFromNative = async function() {
        await loadHomebrewLibrary();
        drawSlots();
    };

    window.onkeydown = managerKeydown;
    drawSlots();
}

// --- PICTURE BROWSER LOGIC ---
let currentPicIndex = 0;
let picPageOffset = 0;
const PIC_PAGE_SIZE = 12;

async function renderPictureBrowser(screen, mode = 'view') {
    let currentFolder = 'root'; // 'root' (\MyPictures) | 'wallpapers' (\MyPictures\Wallpapers)

    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath('backgrounds/tat_general_back.gif')}')`;
    screen.style.backgroundSize = '100% 100%';

    const popupImg = document.createElement('img');
    popupImg.src = await applyChromaKey(sanitizePath('backgrounds/tat_popupbig.gif'));
    popupImg.style.cssText = 'position:absolute; left:10px; top:20px; width:300px; height:200px; z-index:1;';
    screen.appendChild(popupImg);

    const folderIconUrl = await applyChromaKey(sanitizePath('icons/generic/tat_picturefolder.gif'));
    const statusBarUrl = await applyChromaKey(sanitizePath('icons/n_b_tat/n_b_tat_statusbar.gif'));

    const titleText = document.createElement('div');
    titleText.style.cssText = "position:absolute; left:20px; top:25px; width:280px; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; color:#FFFFFF; z-index:2;";
    screen.appendChild(titleText);

    const gridContainer = document.createElement('div');
    gridContainer.style.cssText = 'position:absolute; left:22px; top:50px; width:276px; height:148px; display:grid; grid-template-columns:repeat(4, 60px); grid-template-rows:repeat(3, 44px); gap:6px 12px; z-index:2;';
    screen.appendChild(gridContainer);

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = 'position:absolute; left:0; bottom:0; width:320px; height:27px; z-index:10;';
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = "position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;";
    footer.innerText = 'MY PICTURES';
    screen.appendChild(footer);

    attachMediaClock(screen);

    let gridEntries = [];

    function loadPicturesForFolder() {
        const rootDir = window.LibraryPaths ? window.LibraryPaths.root() : '';
        const targetSub = currentFolder === 'wallpapers' ? 'MyPictures/Wallpapers' : 'MyPictures';
        titleText.innerText = currentFolder === 'wallpapers' ? 'MyPictures\\wallpapers' : 'MyPictures';

        let rawList = [];
        try {
            if (window.NativeBridge && typeof window.NativeBridge.listPictures === 'function') {
                rawList = JSON.parse(window.NativeBridge.listPictures(rootDir, targetSub));
            }
        } catch (e) {
            console.error('Failed to load pictures:', e);
        }

        gridEntries = [];
        if (currentFolder === 'root') {
            gridEntries.push({ type: 'folder', name: 'wallpapers' });
        }
        if (Array.isArray(rawList)) {
            rawList.forEach(fn => {
                gridEntries.push({
                    type: 'file',
                    name: fn,
                    url: `file://${rootDir}/${targetSub}/${encodeURIComponent(fn)}`
                });
            });
        }
        currentPicIndex = 0;
        picPageOffset = 0;
    }

    function drawGrid() {
        gridContainer.innerHTML = '';
        const visible = gridEntries.slice(picPageOffset, picPageOffset + PIC_PAGE_SIZE);

        visible.forEach((item, index) => {
            const absoluteIndex = picPageOffset + index;
            const isSelected = (absoluteIndex === currentPicIndex);

            const slot = document.createElement('div');
            slot.style.cssText = `
                width:60px; height:44px; box-sizing:border-box; overflow:hidden;
                border:${isSelected ? '2px solid #C53030' : '1px solid #CBD5E0'};
                background:${item.type === 'folder' ? '#FFFFFF' : '#1A202C'};
                display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer;
            `;

            if (item.type === 'folder') {
                const fImg = document.createElement('img');
                fImg.src = folderIconUrl;
                fImg.style.cssText = 'width:30px; height:24px; object-fit:contain;';
                slot.appendChild(fImg);

                const fLbl = document.createElement('div');
                fLbl.style.cssText = "color:#000; font-family:'GizmondoNative',sans-serif; font-size:8px; font-weight:bold; margin-top:1px;";
                fLbl.innerText = item.name;
                slot.appendChild(fLbl);
            } else {
                const img = document.createElement('img');
                img.src = item.url;
                img.style.cssText = 'width:100%; height:100%; object-fit:cover;';
                slot.appendChild(img);
            }

            slot.onclick = () => {
                currentPicIndex = absoluteIndex;
                drawGrid();
                activateSelectedPicture();
            };

            gridContainer.appendChild(slot);
        });
    }

    function activateSelectedPicture() {
        const selected = gridEntries[currentPicIndex];
        if (!selected) return;

        if (selected.type === 'folder') {
            currentFolder = 'wallpapers';
            loadPicturesForFolder();
            drawGrid();
            return;
        }

        if (mode === 'wallpaper') {
            if (window.NativeBridge && typeof window.NativeBridge.setWallpaper === 'function') {
                localStorage.setItem('gizmondo_wallpaper_url', selected.url); localStorage.setItem('gizmondo_wallpaper_enabled', '1'); window.NativeBridge.setWallpaper(selected.url);
            }
            popMenu();
            return;
        }

        const fsDiv = document.createElement('div');
        fsDiv.id = 'gizmondo-fullscreen-pic';
        fsDiv.style.cssText = 'position:absolute; left:0; top:0; width:320px; height:240px; background:#000; z-index:100;';

        const img = document.createElement('img');
        img.src = selected.url;
        img.style.cssText = 'width:100%; height:100%; object-fit:contain;';
        fsDiv.appendChild(img);
        screen.appendChild(fsDiv);

        const oldKeydown = window.onkeydown;
        window.onkeydown = function(fsEvent) {
            if (fsEvent.key === 'Escape' || fsEvent.key === 'Enter') {
                if (fsDiv.parentNode) screen.removeChild(fsDiv);
                window.onkeydown = oldKeydown;
                fsEvent.preventDefault();
            }
        };
    }

    loadPicturesForFolder();
    drawGrid();

    window.onPicturesUpdatedFromNative = function() {
        loadPicturesForFolder();
        drawGrid();
    };

    const picShift = document.createElement('div');
    picShift.style.cssText = "position:absolute; left:6px; top:1px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:20;";
    picShift.innerText = 'SHIFT';
    screen.appendChild(picShift);

    const picMenuBadge = document.createElement('div');
    picMenuBadge.style.cssText = "position:absolute; right:8px; top:1px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; cursor:pointer; z-index:25;";
    picMenuBadge.innerText = 'MENU';
    screen.appendChild(picMenuBadge);

    const picActionDrawer = createGizmondoActionDrawer(screen, [
        { label: 'Fullscreen', run: () => { picActionDrawer.toggle(false); activateSelectedPicture(); } },
        { label: 'Set Wallpaper', run: () => {
            picActionDrawer.toggle(false);
            const sel = gridEntries[currentPicIndex];
            if (sel && sel.type === 'file') {
                if (window.NativeBridge && typeof window.NativeBridge.setWallpaper === 'function') {
                    localStorage.setItem('gizmondo_wallpaper_url', sel.url); localStorage.setItem('gizmondo_wallpaper_enabled', '1'); window.NativeBridge.setWallpaper(sel.url);
                }
                showShellPopupNotice(screen, 'WALLPAPER', 'Wallpaper updated.');
            }
        }},
        { label: 'Beam to Device', run: () => {
            picActionDrawer.toggle(false);
            const sel = gridEntries[currentPicIndex];
            openBluetoothBeamOverlay(screen, sel ? sel.name : 'Image');
        }},
        { label: 'Back', run: () => { picActionDrawer.toggle(false); popMenu(); } }
    ], (open) => {
        picMenuBadge.style.visibility = open ? 'hidden' : 'visible';
    });

    picMenuBadge.onclick = () => picActionDrawer.toggle();

    window.onkeydown = function(e) {
        if (isRTriggerKey(e)) {
            e.preventDefault();
            picActionDrawer.toggle();
            return;
        }
        if (picActionDrawer.handleKey(e)) {
            return;
        }
        if (e.key === 'Escape') {
            e.preventDefault();
            if (currentFolder === 'wallpapers') {
                currentFolder = 'root';
                loadPicturesForFolder();
                drawGrid();
            } else {
                window.onPicturesUpdatedFromNative = null;
                if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
                popMenu();
            }
            return;
        }
        if (e.key === 'ArrowRight') {
            if (gridEntries.length > 0 && currentPicIndex < gridEntries.length - 1) {
                currentPicIndex++;
                if (currentPicIndex >= picPageOffset + PIC_PAGE_SIZE) picPageOffset += PIC_PAGE_SIZE;
                drawGrid();
            }
            e.preventDefault();
        } else if (e.key === 'ArrowLeft') {
            if (gridEntries.length > 0 && currentPicIndex > 0) {
                currentPicIndex--;
                if (currentPicIndex < picPageOffset) picPageOffset -= PIC_PAGE_SIZE;
                drawGrid();
            }
            e.preventDefault();
        } else if (e.key === 'ArrowDown') {
            if (gridEntries.length > 0 && currentPicIndex + 4 < gridEntries.length) {
                currentPicIndex += 4;
                if (currentPicIndex >= picPageOffset + PIC_PAGE_SIZE) picPageOffset += PIC_PAGE_SIZE;
                drawGrid();
            }
            e.preventDefault();
        } else if (e.key === 'ArrowUp') {
            if (gridEntries.length > 0 && currentPicIndex - 4 >= 0) {
                currentPicIndex -= 4;
                if (currentPicIndex < picPageOffset) picPageOffset -= PIC_PAGE_SIZE;
                drawGrid();
            }
            e.preventDefault();
        } else if (e.key === 'Enter') {
            activateSelectedPicture();
            e.preventDefault();
        }
    };
}

function formatMediaTime(sec) {
    if (!sec || isNaN(sec) || !isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function attachMediaClock(screen) {
    const clockDiv = document.createElement('div');
    clockDiv.style.cssText = `
        position:absolute; left:5px; top:220px; width:42px; height:14px;
        display:flex; align-items:center; justify-content:center; color:#000000;
        font-family:'GizmondoNative', sans-serif; font-size:11px; z-index:15;
    `;
    screen.appendChild(clockDiv);

    function tick() {
        const now = new Date();
        const hrs = now.getHours().toString().padStart(2, '0');
        const mins = now.getMinutes().toString().padStart(2, '0');
        clockDiv.innerText = `${hrs}:${mins}`;
    }
    tick();

    if (window.gizmondoMediaClockInterval) {
        clearInterval(window.gizmondoMediaClockInterval);
    }
    window.gizmondoMediaClockInterval = setInterval(tick, 1000);
}

// ==========================================
// 1. NATIVE GTSHELL MUSIC PLAYER (7-ROW, THEMED)
// ==========================================
async function renderMusicPlayer(screen, menuNode) {
    const theme = getMediaThemeAssets(menuNode, true);

    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath(theme.bg)}')`;
    screen.style.backgroundSize = '100% 100%';

    let tracks = [];
    try {
        if (window.NativeBridge && typeof window.NativeBridge.listMusic === 'function') {
            tracks = JSON.parse(window.NativeBridge.listMusic());
        }
    } catch (e) { console.error("Music list error:", e); }

    const PAGE_SIZE = 7;
    let selectedIndex = 0;
    let pageOffset = 0;
    let playingIndex = -1;
    const audio = new Audio();

    const selectBarUrl = await applyChromaKey(sanitizePath(theme.selectBar));
    const mediaBarUrl  = await applyChromaKey(sanitizePath(theme.mediaBar));
    const statusBarUrl = await applyChromaKey(sanitizePath(theme.statusBar));
    const iconPlay     = await applyChromaKey(sanitizePath(theme.iconPlay));
    const iconPause    = await applyChromaKey(sanitizePath(theme.iconPause));
    const iconStop     = await applyChromaKey(sanitizePath(theme.iconStop));
    const iconRw       = await applyChromaKey(sanitizePath(theme.iconRw));
    const iconFf       = await applyChromaKey(sanitizePath(theme.iconFf));

    const shiftBadge = document.createElement('div');
    shiftBadge.style.cssText = `position:absolute; left:6px; top:1px; color:#000; font-size:11px; font-weight:bold; z-index:20;`;
    shiftBadge.innerText = "SHIFT";
    screen.appendChild(shiftBadge);

    const menuBadge = document.createElement('div');
    menuBadge.style.cssText = `position:absolute; right:8px; top:1px; color:#000; font-size:11px; font-weight:bold; cursor:pointer; z-index:25;`;
    menuBadge.innerText = "MENU";
    screen.appendChild(menuBadge);

    const header = document.createElement('div');
    header.style.cssText = `position:absolute; left:5px; top:23px; width:200px; color:#FFF; font-size:12px; font-weight:bold;`;
    header.innerText = "MUSIC / ALL";
    screen.appendChild(header);

    const listDiv = document.createElement('div');
    listDiv.style.cssText = `position:absolute; left:0px; top:42px; width:320px; height:136px; display:flex; flex-direction:column; gap:2px; font-size:11px;`;
    screen.appendChild(listDiv);

    const mediaBar = document.createElement('img');
    mediaBar.src = mediaBarUrl;
    mediaBar.style.cssText = `position:absolute; left:58px; top:183px; z-index:5;`;
    screen.appendChild(mediaBar);

    const timerDiv = document.createElement('div');
    timerDiv.style.cssText = `position:absolute; left:66px; top:193px; width:150px; height:16px; color:#000; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:6;`;
    timerDiv.innerText = tracks.length ? `001 / ${tracks.length}` : '0:00 / 0:00';
    screen.appendChild(timerDiv);

    const ledImg = document.createElement('img');
    ledImg.style.cssText = `position:absolute; top:193px; z-index:7; display:none;`;
    screen.appendChild(ledImg);

    function setLed(type) {
        if (type === 'play') { ledImg.src = iconPlay; ledImg.style.left = '254px'; ledImg.style.display = 'block'; }
        else if (type === 'pause') { ledImg.src = iconPause; ledImg.style.left = '254px'; ledImg.style.display = 'block'; }
        else if (type === 'stop') { ledImg.src = iconStop; ledImg.style.left = '276px'; ledImg.style.display = 'block'; }
        else if (type === 'rw') { ledImg.src = iconRw; ledImg.style.left = '232px'; ledImg.style.display = 'block'; }
        else if (type === 'ff') { ledImg.src = iconFf; ledImg.style.left = '298px'; ledImg.style.display = 'block'; }
        else { ledImg.style.display = 'none'; }
    }

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = `position:absolute; left:0; bottom:0; width:320px; height:27px; z-index:10;`;
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = `position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;`;
    footer.innerText = "MUSIC";
    screen.appendChild(footer);

    attachMediaClock(screen);

    function drawList() {
        listDiv.innerHTML = '';
        if (tracks.length === 0) {
            listDiv.innerHTML = `<div style="padding:10px 15px; color:${theme.idleColor}; font-size:11px;">No MP3s in library/Music</div>`;
            return;
        }
        const visible = tracks.slice(pageOffset, pageOffset + PAGE_SIZE);
        visible.forEach((track, i) => {
            const absIdx = pageOffset + i;
            const isSel = absIdx === selectedIndex;
            const isPlaying = absIdx === playingIndex;

            const row = document.createElement('div');
            row.style.cssText = `
                width:320px; height:17px; padding:0 12px; box-sizing:border-box;
                display:flex; align-items:center; cursor:pointer;
                background: ${isSel ? `url('${selectBarUrl}') no-repeat center center` : 'transparent'};
                background-size: 100% 100%;
                color: ${isPlaying ? theme.playingColor : (isSel ? '#FFF' : theme.idleColor)};
                font-size:11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
            `;
            row.innerText = track.name;
            row.onclick = () => { selectedIndex = absIdx; playTrack(absIdx); drawList(); };
            listDiv.appendChild(row);
        });
    }

    function playTrack(idx) {
        if (!tracks[idx]) return;
        if (playingIndex === idx && !audio.paused) {
            audio.pause();
            setLed('pause');
            return;
        }
        if (playingIndex !== idx) {
            playingIndex = idx;
            audio.src = tracks[idx].path;
        }
        audio.play().catch(err => console.error("Audio play error:", err));
        setLed('play');
        drawList();
    }

    audio.ontimeupdate = () => {
        if (playingIndex >= 0) {
            timerDiv.innerText = `${formatMediaTime(audio.currentTime)} / ${formatMediaTime(audio.duration)}`;
        }
    };
    let musicPlayMode = 'continuous';

    audio.onended = () => {
        if (tracks.length === 0) return;
        if (musicPlayMode === 'track_repeat' && playingIndex >= 0) {
            audio.currentTime = 0;
            audio.play().catch(() => {});
            setLed('play');
            return;
        }
        if (musicPlayMode === 'random') {
            selectedIndex = Math.floor(Math.random() * tracks.length);
            pageOffset = Math.floor(selectedIndex / PAGE_SIZE) * PAGE_SIZE;
            playTrack(selectedIndex);
            return;
        }
        if (playingIndex < tracks.length - 1) {
            selectedIndex = playingIndex + 1;
            if (selectedIndex >= pageOffset + PAGE_SIZE) pageOffset = selectedIndex - PAGE_SIZE + 1;
            playTrack(selectedIndex);
        } else if (musicPlayMode === 'folder_repeat') {
            selectedIndex = 0;
            pageOffset = 0;
            playTrack(0);
        } else {
            playingIndex = -1;
            setLed('stop');
            drawList();
        }
    };

    const musicActionDrawer = createGizmondoActionDrawer(screen, [
        { label: 'Play', run: () => { musicActionDrawer.toggle(false); playTrack(selectedIndex); } },
        { label: 'Stop', run: () => {
            musicActionDrawer.toggle(false);
            audio.pause(); audio.currentTime = 0; playingIndex = -1;
            timerDiv.innerText = '0:00 / 0:00'; setLed('stop'); drawList();
        }},
        { label: 'Pause', run: () => {
            musicActionDrawer.toggle(false);
            if (!audio.paused) { audio.pause(); setLed('pause'); }
        }},
        { label: 'Track Repeat', run: () => { musicPlayMode = 'track_repeat'; musicActionDrawer.toggle(false); header.innerText = 'MUSIC / REPEAT 1'; } },
        { label: 'Folder Repeat', run: () => { musicPlayMode = 'folder_repeat'; musicActionDrawer.toggle(false); header.innerText = 'MUSIC / REPEAT ALL'; } },
        { label: 'Random Device', run: () => { musicPlayMode = 'random'; musicActionDrawer.toggle(false); header.innerText = 'MUSIC / RANDOM'; } },
        { label: 'Random Folder', run: () => { musicPlayMode = 'random'; musicActionDrawer.toggle(false); header.innerText = 'MUSIC / RANDOM'; } },
        { label: 'Continuous Play', run: () => { musicPlayMode = 'continuous'; musicActionDrawer.toggle(false); header.innerText = 'MUSIC / ALL'; } },
        { label: 'Delete Track', run: () => { musicActionDrawer.toggle(false); showShellPopupNotice(screen, 'MUSIC', 'Remove MP3 files from library/Music on device storage.'); } },
        { label: 'Delete Folder', run: () => { musicActionDrawer.toggle(false); showShellPopupNotice(screen, 'MUSIC', 'Remove MP3 files from library/Music on device storage.'); } },
        { label: 'Beam to Device', run: () => {
            musicActionDrawer.toggle(false);
            const trk = tracks[selectedIndex];
            openBluetoothBeamOverlay(screen, trk ? trk.name : 'Audio Track');
        }}
    ], (open) => {
        menuBadge.style.visibility = open ? 'hidden' : 'visible';
    });

    menuBadge.onclick = () => musicActionDrawer.toggle();

    drawList();

    window.onkeydown = function(e) {
        if (isRTriggerKey(e)) {
            e.preventDefault();
            musicActionDrawer.toggle();
            return;
        }
        if (musicActionDrawer.handleKey(e)) {
            return;
        }
        if (e.key === 'Volume') { e.preventDefault(); showSystemDial('Volume', isDialActive && currentDialType === 'Volume' ? 1 : 0); return; }
        if (e.key === 'Brightness') { e.preventDefault(); showSystemDial('Brightness', isDialActive && currentDialType === 'Brightness' ? 1 : 0); return; }
        if (isDialActive) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); showSystemDial(currentDialType, 1); return; }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); showSystemDial(currentDialType, -1); return; }
            if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); document.getElementById('gizmondo-sys-dial').style.display = 'none'; isDialActive = false; return; }
        }

        if (e.key === 'ArrowDown') {
            if (selectedIndex < tracks.length - 1) {
                selectedIndex++;
                if (selectedIndex >= pageOffset + PAGE_SIZE) pageOffset++;
                drawList();
            }
            e.preventDefault();
        } else if (e.key === 'ArrowUp') {
            if (selectedIndex > 0) {
                selectedIndex--;
                if (selectedIndex < pageOffset) pageOffset--;
                drawList();
            }
            e.preventDefault();
        } else if (e.key === 'Enter') {
            playTrack(selectedIndex);
            e.preventDefault();
        } else if (e.key === 'PageUp') {
            if (playingIndex >= 0) { audio.currentTime = Math.max(0, audio.currentTime - 5); setLed('rw'); }
            e.preventDefault();
        } else if (e.key === 'PageDown') {
            if (playingIndex >= 0 && audio.duration) { audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); setLed('ff'); }
            e.preventDefault();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            if (playingIndex >= 0 && (!audio.paused || audio.currentTime > 0)) {
                audio.pause();
                audio.currentTime = 0;
                playingIndex = -1;
                timerDiv.innerText = '0:00 / 0:00';
                setLed('stop');
                drawList();
            } else {
                audio.pause();
                audio.src = '';
                if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
                renderMenu(menuStack[menuStack.length - 1]);
            }
        }
    };
}

// ==========================================
// 2. NATIVE GTSHELL MOVIE PLAYER (PREVIEW + FULLSCREEN, THEMED)
// ==========================================
async function renderMoviePlayer(screen, menuNode) {
    const theme = getMediaThemeAssets(menuNode, false);

    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath(theme.bg)}')`;
    screen.style.backgroundSize = '100% 100%';

    let movies = [];
    try {
        if (window.NativeBridge && typeof window.NativeBridge.listMovies === 'function') {
            movies = JSON.parse(window.NativeBridge.listMovies());
        }
    } catch (e) { console.error("Movie list error:", e); }

    const PAGE_SIZE = 7;
    let selectedIndex = 0;
    let pageOffset = 0;
    let isFullscreen = false;

    const selectBarUrl = await applyChromaKey(sanitizePath(theme.selectBar));
    const mediaBarUrl  = await applyChromaKey(sanitizePath(theme.mediaBar));
    const statusBarUrl = await applyChromaKey(sanitizePath(theme.statusBar));
    const iconPlay     = await applyChromaKey(sanitizePath(theme.iconPlay));
    const iconStop     = await applyChromaKey(sanitizePath(theme.iconStop));
    const iconRw       = await applyChromaKey(sanitizePath(theme.iconRw));
    const iconFf       = await applyChromaKey(sanitizePath(theme.iconFf));

    const shiftBadge = document.createElement('div');
    shiftBadge.style.cssText = `position:absolute; left:6px; top:1px; color:#000; font-size:11px; font-weight:bold; z-index:20;`;
    shiftBadge.innerText = "SHIFT";
    screen.appendChild(shiftBadge);

    const menuBadge = document.createElement('div');
    menuBadge.style.cssText = `position:absolute; right:8px; top:1px; color:#000; font-size:11px; font-weight:bold; cursor:pointer; z-index:25;`;
    menuBadge.innerText = "MENU";
    screen.appendChild(menuBadge);

    const header = document.createElement('div');
    header.style.cssText = `position:absolute; left:5px; top:23px; width:140px; color:#FFF; font-size:12px; font-weight:bold;`;
    header.innerText = "MOVIES";
    screen.appendChild(header);

    const listDiv = document.createElement('div');
    listDiv.style.cssText = `position:absolute; left:0px; top:44px; width:146px; height:136px; display:flex; flex-direction:column; gap:2px; font-size:11px;`;
    screen.appendChild(listDiv);

    const video = document.createElement('video');
    video.playsInline = true;
    video.style.cssText = `
        position:absolute; left:151px; top:46px; width:164px; height:100px;
        background:#000; object-fit:contain; z-index:8;
    `;
    screen.appendChild(video);

    const mediaBar = document.createElement('img');
    mediaBar.src = mediaBarUrl;
    mediaBar.style.cssText = `position:absolute; left:58px; top:183px; z-index:5;`;
    screen.appendChild(mediaBar);

    const timerDiv = document.createElement('div');
    timerDiv.style.cssText = `position:absolute; left:66px; top:193px; width:150px; height:16px; color:#000; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:6;`;
    timerDiv.innerText = '0:00 / 0:00';
    screen.appendChild(timerDiv);

    const ledImg = document.createElement('img');
    ledImg.style.cssText = `position:absolute; top:193px; z-index:7; display:none;`;
    screen.appendChild(ledImg);

    function setLed(type) {
        if (type === 'play') { ledImg.src = iconPlay; ledImg.style.left = '254px'; ledImg.style.display = 'block'; }
        else if (type === 'stop') { ledImg.src = iconStop; ledImg.style.left = '276px'; ledImg.style.display = 'block'; }
        else if (type === 'rw') { ledImg.src = iconRw; ledImg.style.left = '232px'; ledImg.style.display = 'block'; }
        else if (type === 'ff') { ledImg.src = iconFf; ledImg.style.left = '298px'; ledImg.style.display = 'block'; }
        else { ledImg.style.display = 'none'; }
    }

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = `position:absolute; left:0; bottom:0; width:320px; height:27px; z-index:10;`;
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = `position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;`;
    footer.innerText = "MOVIES";
    screen.appendChild(footer);

    attachMediaClock(screen);

    function setFullscreen(fs) {
        isFullscreen = fs;
        if (fs) {
            video.style.left = '0px';
            video.style.top = '0px';
            video.style.width = '320px';
            video.style.height = '240px';
            video.style.zIndex = '500';
            if (video.paused) video.play().catch(() => {});
        } else {
            video.style.left = '151px';
            video.style.top = '46px';
            video.style.width = '164px';
            video.style.height = '100px';
            video.style.zIndex = '8';
        }
    }

    function loadPreview(idx) {
        if (!movies[idx]) return;
        video.src = movies[idx].path;
        video.play().then(() => setLed('play')).catch(err => console.error("Video play error:", err));
    }

    function drawList() {
        listDiv.innerHTML = '';
        if (movies.length === 0) {
            listDiv.innerHTML = `<div style="padding:8px 5px; color:${theme.idleColor}; font-size:11px;">No MP4s in library/Movies</div>`;
            return;
        }
        const visible = movies.slice(pageOffset, pageOffset + PAGE_SIZE);
        visible.forEach((movie, i) => {
            const absIdx = pageOffset + i;
            const isSel = absIdx === selectedIndex;
            const row = document.createElement('div');
            row.style.cssText = `
                width:146px; height:17px; padding:0 6px; box-sizing:border-box;
                display:flex; align-items:center; cursor:pointer;
                background: ${isSel ? `url('${selectBarUrl}') no-repeat center center` : 'transparent'};
                background-size: 100% 100%;
                color: ${isSel ? '#FFF' : theme.idleColor};
                font-size:11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
            `;
            row.innerText = movie.name;
            row.onclick = () => {
                if (selectedIndex === absIdx) setFullscreen(true);
                else { selectedIndex = absIdx; drawList(); loadPreview(absIdx); }
            };
            listDiv.appendChild(row);
        });
    }

    video.ontimeupdate = () => {
        timerDiv.innerText = `${formatMediaTime(video.currentTime)} / ${formatMediaTime(video.duration)}`;
    };

    const movieActionDrawer = createGizmondoActionDrawer(screen, [
        { label: 'Play', run: () => {
            movieActionDrawer.toggle(false);
            if (movies.length > 0) {
                if (!video.src) loadPreview(selectedIndex);
                else { video.play().catch(() => {}); setLed('play'); }
            }
        }},
        { label: 'Stop', run: () => {
            movieActionDrawer.toggle(false);
            video.pause();
            video.currentTime = 0;
            setLed('stop');
            if (isFullscreen) setFullscreen(false);
        }},
        { label: 'Full Screen', run: () => {
            movieActionDrawer.toggle(false);
            if (movies.length > 0) setFullscreen(!isFullscreen);
        }},
        { label: 'Delete', run: () => {
            movieActionDrawer.toggle(false);
            showShellPopupNotice(screen, 'MOVIES', 'Remove MP4 files from library/Movies on device storage.');
        }},
        { label: 'Repeat On', run: () => {
            video.loop = true;
            movieActionDrawer.toggle(false);
            header.innerText = 'MOVIES (REPEAT)';
        }},
        { label: 'Repeat Off', run: () => {
            video.loop = false;
            movieActionDrawer.toggle(false);
            header.innerText = 'MOVIES';
        }},
        { label: 'Beam to Device', run: () => {
            movieActionDrawer.toggle(false);
            const mv = movies[selectedIndex];
            openBluetoothBeamOverlay(screen, mv ? mv.name : 'Movie');
        }}
    ], (open) => {
        menuBadge.style.visibility = open ? 'hidden' : 'visible';
    });

    menuBadge.onclick = () => movieActionDrawer.toggle();

    drawList();
    if (movies.length > 0) loadPreview(0);

    window.onkeydown = function(e) {
        if (isRTriggerKey(e) && !isFullscreen) {
            e.preventDefault();
            movieActionDrawer.toggle();
            return;
        }
        if (movieActionDrawer.handleKey(e)) {
            return;
        }
        if (e.key === 'Volume') { e.preventDefault(); showSystemDial('Volume', isDialActive && currentDialType === 'Volume' ? 1 : 0); return; }
        if (e.key === 'Brightness') { e.preventDefault(); showSystemDial('Brightness', isDialActive && currentDialType === 'Brightness' ? 1 : 0); return; }
        if (isDialActive) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); showSystemDial(currentDialType, 1); return; }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); showSystemDial(currentDialType, -1); return; }
            if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); document.getElementById('gizmondo-sys-dial').style.display = 'none'; isDialActive = false; return; }
        }

        if (e.key === 'ArrowDown' && !isFullscreen) {
            if (selectedIndex < movies.length - 1) {
                selectedIndex++;
                if (selectedIndex >= pageOffset + PAGE_SIZE) pageOffset++;
                drawList();
                loadPreview(selectedIndex);
            }
            e.preventDefault();
        } else if (e.key === 'ArrowUp' && !isFullscreen) {
            if (selectedIndex > 0) {
                selectedIndex--;
                if (selectedIndex < pageOffset) pageOffset--;
                drawList();
                loadPreview(selectedIndex);
            }
            e.preventDefault();
        } else if (e.key === 'Enter') {
            if (movies.length > 0) {
                if (!isFullscreen) setFullscreen(true);
                else if (video.paused) { video.play(); setLed('play'); }
                else { video.pause(); }
            }
            e.preventDefault();
        } else if (e.key === 'PageUp') {
            video.currentTime = Math.max(0, video.currentTime - 10);
            setLed('rw');
            e.preventDefault();
        } else if (e.key === 'PageDown') {
            if (video.duration) video.currentTime = Math.min(video.duration, video.currentTime + 10);
            setLed('ff');
            e.preventDefault();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            if (isFullscreen) {
                setFullscreen(false);
            } else {
                video.pause();
                video.src = '';
                setLed('stop');
                if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
                renderMenu(menuStack[menuStack.length - 1]);
            }
        }
    };
}

function bootSequence() {
    if (sessionStorage.getItem('resume_homebrew_menu') === 'true') {
        sessionStorage.removeItem('resume_homebrew_menu');
        initGizmondo(null, true);
        return;
    }

    const screen = document.getElementById('gizmondo-screen');
    screen.innerHTML = '';
    screen.style.backgroundImage = 'none';
    screen.style.backgroundColor = '#FFFFFF';

    const bootImg = document.createElement('img');
    bootImg.src = BASE_PATH + 'backgrounds/tat_connecting.gif';
    bootImg.style.position = 'absolute';
    bootImg.style.left = '0px';
    bootImg.style.top = '0px';
    bootImg.style.width = '320px';
    bootImg.style.height = '240px';
    bootImg.style.zIndex = '100';

    screen.appendChild(bootImg);

<<<<<<< HEAD
=======
    // Use the 3.5s boot splash window to pre-decode all main menu icon animations
    preloadThemeDuringBoot();

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
    setTimeout(() => {
        initGizmondo();
    }, 3500);
}

bootSequence();

// =========================================================================
// 3. AUTHENTIC SET GEOFENCE SCREEN (100 km -> 100 m + Cancel Geofence)
// =========================================================================
async function renderSetGeofenceMenu(screen) {
    const theme = getGlobalThemeAssets();
    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath(theme.bg)}')`;
    screen.style.backgroundSize = '100% 100%';

    const focusPillUrl = await applyChromaKey(sanitizePath(theme.focusPill));
    const statusBarUrl = await applyChromaKey(sanitizePath(theme.statusBar));

    const header = document.createElement('div');
    header.style.cssText = "position:absolute; left:10px; top:22px; width:260px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:12px; font-weight:bold; z-index:5;";
    header.innerText = 'SET GEOFENCE';
    screen.appendChild(header);

    const mapBox = document.createElement('div');
    mapBox.style.cssText = 'position:absolute; left:14px; top:48px; width:136px; height:136px; background:#D8DEE9; border:2px solid #2D3748; box-sizing:border-box; overflow:hidden; z-index:5;';
    const radarCanvas = document.createElement('canvas');
    radarCanvas.width = 132;
    radarCanvas.height = 132;
    mapBox.appendChild(radarCanvas);
    screen.appendChild(mapBox);

    const distances = ['100 km', '50 km', '20 km', '10 km', '5 km', '2 km', '1 km', '500 m', '200 m', '100 m'];
    let selectedIdx = activeGeofenceRadius ? Math.max(0, distances.indexOf(activeGeofenceRadius)) : 0;
    let pageOffset = Math.max(0, Math.min(selectedIdx, distances.length - 7));
    let cancelFocused = false;

    const listBox = document.createElement('div');
    listBox.style.cssText = 'position:absolute; left:160px; top:48px; width:146px; height:136px; display:flex; flex-direction:column; gap:2px; z-index:5;';
    screen.appendChild(listBox);

    const cancelBtn = document.createElement('div');
    cancelBtn.style.cssText = "position:absolute; left:70px; top:193px; width:180px; height:18px; display:flex; align-items:center; justify-content:center; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; cursor:pointer; z-index:6;";
    cancelBtn.innerText = 'Cancel Geofence';
    screen.appendChild(cancelBtn);

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = 'position:absolute; left:0; bottom:0; width:320px; height:27px; z-index:10;';
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = "position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;";
    footer.innerText = 'GEOFENCE';
    screen.appendChild(footer);

    attachMediaClock(screen);

    function drawRadar(idx) {
        const ctx = radarCanvas.getContext('2d');
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(0, 0, 132, 132);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1;
        for (let g = 16; g < 132; g += 20) {
            ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 132); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(132, g); ctx.stroke();
        }
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(10, 120); ctx.lineTo(118, 18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(22, 14); ctx.lineTo(110, 118); ctx.stroke();

        const radiusPx = Math.max(12, 58 - idx * 4.5);
        ctx.fillStyle = 'rgba(49, 130, 206, 0.22)';
        ctx.strokeStyle = '#1E40AF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(66, 66, radiusPx, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(66, 66, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawGeofenceUi() {
        listBox.innerHTML = '';
        distances.slice(pageOffset, pageOffset + 7).forEach((dist, i) => {
            const absIdx = pageOffset + i;
            const isSel = !cancelFocused && absIdx === selectedIdx;
            const row = document.createElement('div');
            row.style.cssText = `
                width:100%; height:17px; display:flex; align-items:center; justify-content:center; cursor:pointer;
                background:${isSel ? `url('${focusPillUrl}') no-repeat center center` : 'transparent'};
                background-size:100% 100%;
                color:${isSel ? '#FFF' : '#000'};
                font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold;
            `;
            row.innerText = dist;
            row.onclick = () => {
                cancelFocused = false;
                selectedIdx = absIdx;
                activeGeofenceRadius = dist;
                drawGeofenceUi();
                showShellPopupNotice(screen, 'SET GEOFENCE', `Geofence active at ${dist}.`, () => popMenu());
            };
            listBox.appendChild(row);
        });

        cancelBtn.style.background = cancelFocused ? `url('${focusPillUrl}') no-repeat center center` : 'transparent';
        cancelBtn.style.backgroundSize = '100% 100%';
        cancelBtn.style.color = cancelFocused ? '#FFF' : '#222';
        drawRadar(selectedIdx);
    }

    cancelBtn.onclick = () => {
        activeGeofenceRadius = null;
        showShellPopupNotice(screen, 'GEOFENCE', 'Geofence cancelled.', () => popMenu());
    };

    drawGeofenceUi();

    window.onkeydown = function(e) {
        if (e.key === 'ArrowDown') {
            if (!cancelFocused) {
                if (selectedIdx < distances.length - 1) {
                    selectedIdx++;
                    if (selectedIdx >= pageOffset + 7) pageOffset++;
                } else {
                    cancelFocused = true;
                }
            }
            drawGeofenceUi();
            e.preventDefault();
        } else if (e.key === 'ArrowUp') {
            if (cancelFocused) {
                cancelFocused = false;
            } else if (selectedIdx > 0) {
                selectedIdx--;
                if (selectedIdx < pageOffset) pageOffset--;
            }
            drawGeofenceUi();
            e.preventDefault();
        } else if (e.key === 'Enter') {
            if (cancelFocused) {
                cancelBtn.onclick();
            } else {
                activeGeofenceRadius = distances[selectedIdx];
                showShellPopupNotice(screen, 'SET GEOFENCE', `Geofence active at ${activeGeofenceRadius}.`, () => popMenu());
            }
            e.preventDefault();
        } else if (e.key === 'Escape') {
            if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
            if (menuStack.length > 0) renderMenu(menuStack[menuStack.length - 1]);
            else initGizmondo(currentThemeFile);
            e.preventDefault();
        }
    };
}

// =========================================================================
// 4. CONTACTS & NEW SMS COMPOSER (with L-Shift Case Toggle & R-Menu Drawer)
// =========================================================================
async function renderContactsMenu(screen) {
    const theme = getGlobalThemeAssets();
    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath(theme.bg)}')`;
    screen.style.backgroundSize = '100% 100%';

    const focusPillUrl = await applyChromaKey(sanitizePath(theme.focusPill));
    const statusBarUrl = await applyChromaKey(sanitizePath(theme.statusBar));

    const shiftBadge = document.createElement('div');
    shiftBadge.style.cssText = "position:absolute; left:6px; top:1px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:20;";
    shiftBadge.innerText = 'SHIFT';
    screen.appendChild(shiftBadge);

    const menuBadge = document.createElement('div');
    menuBadge.style.cssText = "position:absolute; right:8px; top:1px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; cursor:pointer; z-index:20;";
    menuBadge.innerText = 'MENU';
    screen.appendChild(menuBadge);

    const alphaBar = document.createElement('div');
    alphaBar.style.cssText = "position:absolute; left:14px; top:20px; width:292px; height:14px; background:#E2E8F0; border:1px solid #4A5568; color:#000; font-family:'GizmondoNative',sans-serif; font-size:9px; display:flex; align-items:center; justify-content:center; letter-spacing:0.6px; z-index:5;";
    alphaBar.innerText = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    screen.appendChild(alphaBar);

    const colHeader = document.createElement('div');
    colHeader.style.cssText = "position:absolute; left:38px; top:38px; width:268px; display:flex; justify-content:space-between; color:#2D3748; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; z-index:5;";
    colHeader.innerHTML = '<span>NAME</span><span>NUMBER</span>';
    screen.appendChild(colHeader);

    const listDiv = document.createElement('div');
    listDiv.style.cssText = 'position:absolute; left:10px; top:54px; width:300px; height:140px; display:flex; flex-direction:column; gap:3px; z-index:5;';
    screen.appendChild(listDiv);

    const itemCountDiv = document.createElement('div');
    itemCountDiv.style.cssText = "position:absolute; right:12px; top:202px; color:#333; font-family:'GizmondoNative',sans-serif; font-size:10px; z-index:6;";
    screen.appendChild(itemCountDiv);

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = 'position:absolute; left:0; bottom:0; width:320px; height:27px; z-index:10;';
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = "position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;";
    footer.innerText = 'CONTACTS';
    screen.appendChild(footer);

    attachMediaClock(screen);

    let selIdx = 0;

    function drawContacts() {
        listDiv.innerHTML = '';
        itemCountDiv.innerText = `Item ${savedContactsList.length ? selIdx + 1 : 0} of ${savedContactsList.length}`;
        savedContactsList.forEach((c, idx) => {
            const isSel = idx === selIdx;
            const row = document.createElement('div');
            row.style.cssText = `
                width:100%; height:18px; padding:0 10px; box-sizing:border-box;
                display:flex; align-items:center; justify-content:space-between; cursor:pointer;
                background:${isSel ? `url('${focusPillUrl}') no-repeat center center` : 'transparent'};
                background-size:100% 100%;
                color:${isSel ? '#FFF' : '#000'};
                font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold;
            `;
            row.innerHTML = `<span>${c.name}</span><span>${c.number}</span>`;
            row.onclick = () => {
                if (selIdx === idx) renderNewSmsComposer(screen, c);
                else { selIdx = idx; drawContacts(); }
            };
            listDiv.appendChild(row);
        });
    }

    drawContacts();

    window.onkeydown = function(e) {
        if (e.key === 'ArrowDown') {
            if (savedContactsList.length > 0) {
                selIdx = (selIdx + 1) % savedContactsList.length;
                drawContacts();
            }
            e.preventDefault();
        } else if (e.key === 'ArrowUp') {
            if (savedContactsList.length > 0) {
                selIdx = (selIdx - 1 + savedContactsList.length) % savedContactsList.length;
                drawContacts();
            }
            e.preventDefault();
        } else if (e.key === 'Enter') {
            if (savedContactsList[selIdx]) {
                renderNewSmsComposer(screen, savedContactsList[selIdx]);
            }
            e.preventDefault();
        } else if (e.key === 'Escape') {
            if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
            if (menuStack.length > 0) renderMenu(menuStack[menuStack.length - 1]);
            else initGizmondo(currentThemeFile);
            e.preventDefault();
        }
    };
}

async function renderSmsMessageViewer(screen, msg, msgIndex) {
    const statusBarUrl = await applyChromaKey(BASE_PATH + 'icons/n_b_tat/n_b_tat_statusbar.gif');
    const upArrowUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_arrowup.gif');
    const downArrowUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_arrowdown.gif');

    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${BASE_PATH}backgrounds/tat_readsms_back.gif')`;
    screen.style.backgroundSize = '100% 100%';

    const shiftTop = document.createElement('div');
    shiftTop.style.cssText = "position:absolute; left:4px; top:1px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:20;";
    shiftTop.innerText = 'SHIFT';
    screen.appendChild(shiftTop);

    const menuTop = document.createElement('div');
    menuTop.style.cssText = "position:absolute; right:8px; top:1px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; cursor:pointer; z-index:25;";
    menuTop.innerText = 'MENU';
    screen.appendChild(menuTop);

    const fromLbl = document.createElement('div');
    fromLbl.style.cssText = "position:absolute; left:48px; top:28px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:10;";
    fromLbl.innerText = (activeSmsFolder === 'Sent' || activeSmsFolder === 'Drafts') ? 'To:' : 'From:';
    screen.appendChild(fromLbl);

    const fromVal = document.createElement('div');
    fromVal.style.cssText = "position:absolute; left:92px; top:28px; width:165px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; overflow:hidden; white-space:nowrap; z-index:10;";
    fromVal.innerText = msg.from || msg.to || '60911';
    screen.appendChild(fromVal);

    const bodyBox = document.createElement('div');
    bodyBox.style.cssText = "position:absolute; left:53px; top:50px; width:206px; height:152px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; line-height:1.35; overflow-y:auto; word-break:break-word; white-space:pre-wrap; z-index:10;";
    bodyBox.innerText = msg.body || msg.subject || '';
    screen.appendChild(bodyBox);

    const upImg = document.createElement('img');
    upImg.src = upArrowUrl;
    upImg.style.cssText = 'position:absolute; left:262px; top:53px; z-index:12;';
    screen.appendChild(upImg);

    const downImg = document.createElement('img');
    downImg.src = downArrowUrl;
    downImg.style.cssText = 'position:absolute; left:262px; top:187px; z-index:12;';
    screen.appendChild(downImg);

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = 'position:absolute; left:0; top:213px; width:320px; height:27px; z-index:10;';
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = "position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;";
    footer.innerText = 'MESSAGING';
    screen.appendChild(footer);

    attachMediaClock(screen);

    const viewerDrawer = createGizmondoActionDrawer(screen, [
        { label: 'Delete Message', run: () => {
            viewerDrawer.toggle(false);
            showGizmondoConfirmDialog(screen, 'Are you sure you want to delete message?', () => {
                const list = smsFolders[activeSmsFolder] || [];
                if (msgIndex >= 0 && msgIndex < list.length) list.splice(msgIndex, 1);
                renderMenu(menuStack[menuStack.length - 1]);
            });
        }},
        { label: 'New Message', run: () => {
            viewerDrawer.toggle(false);
            renderNewSmsComposer(screen, savedContactsList[0] || { name: 'HR, HGNR', number: '455651595555' });
        }},
        { label: 'Reply to Message', run: () => {
            viewerDrawer.toggle(false);
            renderNewSmsComposer(screen, { name: msg.from || '60911', number: msg.from || '60911' });
        }},
        { label: 'Forward Message', run: () => {
            viewerDrawer.toggle(false);
            renderNewSmsComposer(screen, savedContactsList[0] || { name: 'HR, HGNR', number: '455651595555' }, msg.body || msg.subject || '');
        }},
        { label: 'Archive', run: () => {
            viewerDrawer.toggle(false);
            const list = smsFolders[activeSmsFolder] || [];
            if (activeSmsFolder !== 'Archive' && msgIndex >= 0 && msgIndex < list.length) {
                const [moved] = list.splice(msgIndex, 1);
                smsFolders.Archive.unshift(moved);
            }
            renderMenu(menuStack[menuStack.length - 1]);
        }},
        { label: 'Back', run: () => {
            viewerDrawer.toggle(false);
            renderMenu(menuStack[menuStack.length - 1]);
        }}
    ], (open) => {
        menuTop.style.visibility = open ? 'hidden' : 'visible';
    });

    menuTop.onclick = () => viewerDrawer.toggle();

    window.onkeydown = function(e) {
        if (isRTriggerKey(e)) {
            e.preventDefault();
            viewerDrawer.toggle();
            return;
        }
        if (viewerDrawer.handleKey(e)) {
            return;
        }
        if (e.key === 'ArrowDown') {
            bodyBox.scrollTop += 24;
            e.preventDefault();
        } else if (e.key === 'ArrowUp') {
            bodyBox.scrollTop -= 24;
            e.preventDefault();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            renderMenu(menuStack[menuStack.length - 1]);
        }
    };
}

async function renderNewSmsComposer(screen, contact, initialText = '') {
    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${BASE_PATH}backgrounds/tat_composemessage.gif')`;
    screen.style.backgroundSize = '100% 100%';

    let smsText = initialText || '';

    const shiftTop = document.createElement('div');
    shiftTop.style.cssText = "position:absolute; left:4px; top:1px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:20;";
    shiftTop.innerText = 'SHIFT';
    screen.appendChild(shiftTop);

    const charCounter = document.createElement('div');
    charCounter.style.cssText = "position:absolute; left:132px; top:1px; width:64px; text-align:center; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:20;";
    screen.appendChild(charCounter);

    const menuTop = document.createElement('div');
    menuTop.style.cssText = "position:absolute; right:8px; top:1px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; cursor:pointer; z-index:25;";
    menuTop.innerText = 'MENU';
    screen.appendChild(menuTop);

    const toLbl = document.createElement('div');
    toLbl.style.cssText = "position:absolute; left:14px; top:28px; width:120px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; overflow:hidden; white-space:nowrap; z-index:10;";
    toLbl.innerText = `To: ${contact.name}`;
    screen.appendChild(toLbl);

    const toCount = document.createElement('div');
    toCount.style.cssText = "position:absolute; left:132px; top:28px; width:52px; text-align:right; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; z-index:10;";
    toCount.innerText = '(1 of 1)';
    screen.appendChild(toCount);

    const rightHdr = document.createElement('div');
    rightHdr.style.cssText = "position:absolute; left:198px; top:28px; width:109px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; z-index:10;";
    rightHdr.innerText = 'New SMS';
    screen.appendChild(rightHdr);

    const bodyBox = document.createElement('div');
    bodyBox.style.cssText = "position:absolute; left:20px; top:50px; width:150px; height:162px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; line-height:1.35; overflow-y:auto; word-break:break-word; white-space:pre-wrap; z-index:10;";
    screen.appendChild(bodyBox);

    const previewFooter = document.createElement('div');
    previewFooter.style.cssText = "position:absolute; left:10px; top:224px; width:300px; height:14px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; overflow:hidden; white-space:nowrap; z-index:11;";
    screen.appendChild(previewFooter);

    function syncSmsText() {
        charCounter.innerText = `${smsText.length}/160`;
        bodyBox.innerText = smsText + '|';
        previewFooter.innerText = smsText.slice(-36);
    }

    const sipGrid = await createNativeSipGrid(screen, {
        mode: 'messaging',
        onChar: (ch) => {
            if (smsText.length < 160) {
                smsText += ch;
                syncSmsText();
            }
        },
        onBackspace: () => {
            smsText = smsText.slice(0, -1);
            syncSmsText();
        }
    });

    const smsDrawerOptions = [
        { label: 'Send', run: () => {
            smsActionDrawer.toggle(false);
            smsFolders.Sent.unshift({ to: contact.name, subject: smsText.slice(0, 32), date: '091226', time: '12:00', body: smsText });
            showShellPopupNotice(screen, 'SMS', `Message sent to ${contact.name}!`, () => renderContactsMenu(screen));
        }},
        { label: 'Add Contact', run: () => { smsActionDrawer.toggle(false); showShellPopupNotice(screen, 'CONTACTS', `Recipient: ${contact.name}`); } },
        { label: 'Add Number', run: () => { smsActionDrawer.toggle(false); showShellPopupNotice(screen, 'NUMBER', `Number: ${contact.number}`); } },
        { label: 'Browse Recipients', run: () => { smsActionDrawer.toggle(false); renderContactsMenu(screen); } },
        { label: 'Save to Drafts', run: () => {
            smsActionDrawer.toggle(false);
            smsFolders.Drafts.unshift({ to: contact.name, subject: smsText.slice(0, 32), date: '091226', time: '12:00', body: smsText });
            showShellPopupNotice(screen, 'DRAFTS', 'Saved to Drafts.', () => renderContactsMenu(screen));
        }},
        { label: 'Clear Text', run: () => { smsText = ''; smsActionDrawer.toggle(false); syncSmsText(); } },
        { label: 'Back', run: () => {
            smsActionDrawer.toggle(false);
            if (smsText.length > 0) {
                showGizmondoConfirmDialog(screen, 'SMS not sent. Exit anyway?', () => renderContactsMenu(screen));
            } else {
                renderContactsMenu(screen);
            }
        }}
    ];

    const smsActionDrawer = createGizmondoActionDrawer(screen, smsDrawerOptions, (open) => {
        menuTop.style.visibility = open ? 'hidden' : 'visible';
    });

    menuTop.onclick = () => smsActionDrawer.toggle();
    syncSmsText();

    window.onkeydown = function(e) {
        if (isRTriggerKey(e)) {
            e.preventDefault();
            smsActionDrawer.toggle();
            return;
        }
        if (smsActionDrawer.handleKey(e)) {
            return;
        }
        if (sipGrid.handleKey(e)) {
            return;
        }
        if (e.key === 'Escape') {
            e.preventDefault();
            if (smsText.length > 0) {
                showGizmondoConfirmDialog(screen, 'SMS not sent. Exit anyway?', () => renderContactsMenu(screen));
            } else {
                renderContactsMenu(screen);
            }
        }
    };
}

// =========================================================================
// 5. AUTHENTIC CURRENCY CONVERTER (Native GTShell SIP Keyboard + Codefield)
// =========================================================================
async function renderCurrencyConverterMenu(screen) {
    const theme = getGlobalThemeAssets();
    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath(theme.bg)}')`;
    screen.style.backgroundSize = '100% 100%';

    const codeFieldUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_codefield2.gif');
    const sipFieldUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgridfield.gif');
    const currArrowUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_currencyarrow.gif');
    const statusBarUrl = await applyChromaKey(sanitizePath(theme.statusBar));

    const leftCodeBg = document.createElement('img');
    leftCodeBg.src = codeFieldUrl;
    leftCodeBg.style.cssText = 'position:absolute; left:10px; top:20px; z-index:2;';
    screen.appendChild(leftCodeBg);

    const rightSipBg = document.createElement('img');
    rightSipBg.src = sipFieldUrl;
    rightSipBg.style.cssText = 'position:absolute; left:198px; top:25px; z-index:2;';
    screen.appendChild(rightSipBg);

    const arrowImg = document.createElement('img');
    arrowImg.src = currArrowUrl;
    arrowImg.style.cssText = 'position:absolute; left:90px; top:130px; cursor:pointer; z-index:5;';
    arrowImg.onclick = () => {
        const tmpC = convFromCode; convFromCode = convToCode; convToCode = tmpC;
        const tmpV = convValueFrom; convValueFrom = convValueTo; convValueTo = tmpV;
        drawConverter();
    };
    screen.appendChild(arrowImg);

    let focusSlot = 3; // 0=fromCode, 1=rate, 2=toCode, 3=fromAmt, 4=toAmt, 5=Exit

    const leftHdr1 = document.createElement('div');
    leftHdr1.style.cssText = "position:absolute; left:14px; top:24px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; z-index:5;";
    leftHdr1.innerText = 'SET RATE/CURRENCIES';
    screen.appendChild(leftHdr1);

    const rateRow = document.createElement('div');
    rateRow.style.cssText = "position:absolute; left:18px; top:48px; width:166px; height:18px; display:flex; align-items:center; gap:3px; font-family:'GizmondoNative',sans-serif; font-size:10px; color:#000; z-index:5;";
    screen.appendChild(rateRow);

    const leftHdr2 = document.createElement('div');
    leftHdr2.style.cssText = "position:absolute; left:14px; top:77px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; z-index:5;";
    leftHdr2.innerText = 'CONVERT';
    screen.appendChild(leftHdr2);

    const fromBoxRow = document.createElement('div');
    fromBoxRow.style.cssText = 'position:absolute; left:18px; top:106px; width:166px; height:20px; display:flex; align-items:center; gap:6px; z-index:5;';
    screen.appendChild(fromBoxRow);

    const toBoxRow = document.createElement('div');
    toBoxRow.style.cssText = 'position:absolute; left:18px; top:148px; width:166px; height:20px; display:flex; align-items:center; gap:6px; z-index:5;';
    screen.appendChild(toBoxRow);

    const exitBtn = document.createElement('div');
    exitBtn.style.cssText = "position:absolute; left:30px; top:188px; width:138px; height:16px; border-radius:8px; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:5;";
    exitBtn.innerText = 'Exit';
    exitBtn.onclick = () => popMenu();
    screen.appendChild(exitBtn);

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = 'position:absolute; left:0; top:213px; width:320px; height:27px; z-index:10;';
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = "position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;";
    footer.innerText = 'CURRENCY';
    screen.appendChild(footer);

    attachMediaClock(screen);

    const sipGrid = await createNativeSipGrid(screen, {
        mode: 'field',
        initialPage: 2,
        onChar: (ch) => {
            if (focusSlot === 0) {
                if (convFromCode.length < 3 && /[A-Za-z]/.test(ch)) convFromCode += ch.toUpperCase();
            } else if (focusSlot === 2) {
                if (convToCode.length < 3 && /[A-Za-z]/.test(ch)) convToCode += ch.toUpperCase();
            } else if (focusSlot === 1) {
                if (!/[0-9.]/.test(ch) || (ch === '.' && convRate.includes('.'))) return;
                convRate = (convRate === '0' && ch !== '.') ? ch : convRate + ch;
                const r = parseFloat(convRate) || 1;
                convValueTo = ((parseFloat(convValueFrom) || 0) * r).toFixed(2).replace(/\.00$/, '');
            } else if (focusSlot === 3) {
                if (!/[0-9.]/.test(ch) || (ch === '.' && convValueFrom.includes('.'))) return;
                convValueFrom = (convValueFrom === '0' && ch !== '.') ? ch : convValueFrom + ch;
                const r = parseFloat(convRate) || 1;
                convValueTo = ((parseFloat(convValueFrom) || 0) * r).toFixed(2).replace(/\.00$/, '');
            } else if (focusSlot === 4) {
                if (!/[0-9.]/.test(ch) || (ch === '.' && convValueTo.includes('.'))) return;
                convValueTo = (convValueTo === '0' && ch !== '.') ? ch : convValueTo + ch;
                const r = parseFloat(convRate) || 1;
                convValueFrom = r !== 0 ? ((parseFloat(convValueTo) || 0) / r).toFixed(2).replace(/\.00$/, '') : '0';
            }
            drawConverter();
        },
        onBackspace: () => {
            if (focusSlot === 0) convFromCode = convFromCode.slice(0, -1);
            else if (focusSlot === 2) convToCode = convToCode.slice(0, -1);
            else if (focusSlot === 1) convRate = convRate.slice(0, -1) || '1';
            else if (focusSlot === 3) {
                convValueFrom = convValueFrom.slice(0, -1) || '0';
                const r = parseFloat(convRate) || 1;
                convValueTo = ((parseFloat(convValueFrom) || 0) * r).toFixed(2).replace(/\.00$/, '');
            } else if (focusSlot === 4) {
                convValueTo = convValueTo.slice(0, -1) || '0';
                const r = parseFloat(convRate) || 1;
                convValueFrom = r !== 0 ? ((parseFloat(convValueTo) || 0) / r).toFixed(2).replace(/\.00$/, '') : '0';
            }
            drawConverter();
        },
        onOk: () => {
            focusSlot = (focusSlot + 1) % 6;
            drawConverter();
        },
        onCancel: () => popMenu()
    });

    function drawConverter() {
        const boxStyle = (active, w) => `
            width:${w}px; height:16px; padding:0 3px; box-sizing:border-box;
            background:#FFF; border:${active ? '2px solid #000' : '1px solid #718096'};
            display:flex; align-items:center; justify-content:center; cursor:pointer;
            font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; color:#000;
        `;

        rateRow.innerHTML = '';
        const oneSpan = document.createElement('span');
        oneSpan.innerText = '1';
        rateRow.appendChild(oneSpan);

        const cFromBox = document.createElement('div');
        cFromBox.style.cssText = boxStyle(focusSlot === 0, 30);
        cFromBox.innerText = convFromCode || '---';
        cFromBox.onclick = () => { focusSlot = 0; drawConverter(); };
        rateRow.appendChild(cFromBox);

        const eqSpan = document.createElement('span');
        eqSpan.innerText = '=';
        rateRow.appendChild(eqSpan);

        const rateBox = document.createElement('div');
        rateBox.style.cssText = boxStyle(focusSlot === 1, 54);
        rateBox.innerText = convRate;
        rateBox.onclick = () => { focusSlot = 1; drawConverter(); };
        rateRow.appendChild(rateBox);

        const cToBox = document.createElement('div');
        cToBox.style.cssText = boxStyle(focusSlot === 2, 30);
        cToBox.innerText = convToCode || '---';
        cToBox.onclick = () => { focusSlot = 2; drawConverter(); };
        rateRow.appendChild(cToBox);

        fromBoxRow.innerHTML = '';
        const fromAmtBox = document.createElement('div');
        fromAmtBox.style.cssText = boxStyle(focusSlot === 3, 118) + 'justify-content:flex-start;';
        fromAmtBox.innerText = convValueFrom;
        fromAmtBox.onclick = () => { focusSlot = 3; drawConverter(); };
        fromBoxRow.appendChild(fromAmtBox);
        const fromLbl = document.createElement('span');
        fromLbl.style.cssText = "font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; color:#000;";
        fromLbl.innerText = convFromCode || 'GBP';
        fromBoxRow.appendChild(fromLbl);

        toBoxRow.innerHTML = '';
        const toAmtBox = document.createElement('div');
        toAmtBox.style.cssText = boxStyle(focusSlot === 4, 118) + 'justify-content:flex-start;';
        toAmtBox.innerText = convValueTo;
        toAmtBox.onclick = () => { focusSlot = 4; drawConverter(); };
        toBoxRow.appendChild(toAmtBox);
        const toLbl = document.createElement('span');
        toLbl.style.cssText = "font-family:'GizmondoNative',sans-serif; font-size:10px; font-weight:bold; color:#000;";
        toLbl.innerText = convToCode || 'USD';
        toBoxRow.appendChild(toLbl);

        exitBtn.style.background = focusSlot === 5 ? '#3182CE' : '#E2E8F0';
        exitBtn.style.color = focusSlot === 5 ? '#FFF' : '#000';
    }

    drawConverter();

    window.onkeydown = function(e) {
        if (isRTriggerKey(e)) {
            e.preventDefault();
            focusSlot = (focusSlot + 1) % 6;
            drawConverter();
            return;
        }
        if (focusSlot === 5 && e.key === 'Enter') {
            e.preventDefault();
            popMenu();
            return;
        }
        if (sipGrid.handleKey(e)) {
            return;
        }
        if (e.key === 'Escape') {
            if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
            if (menuStack.length > 0) renderMenu(menuStack[menuStack.length - 1]);
            else initGizmondo(currentThemeFile);
            e.preventDefault();
        }
    };
}

// =========================================================================
// 6. BLUETOOTH RECEIVE MENU (tat_BT_receive.gif & tat_BT_search.gif)
// =========================================================================
async function renderBluetoothReceiveMenu(screen) {
    const theme = getGlobalThemeAssets();
    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath(theme.bg)}')`;
    screen.style.backgroundSize = '100% 100%';

    const focusPillUrl = await applyChromaKey(sanitizePath(theme.focusPill));
    const statusBarUrl = await applyChromaKey(sanitizePath(theme.statusBar));

    let searching = false;

    const header = document.createElement('div');
    header.style.cssText = "position:absolute; left:10px; top:22px; width:260px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:12px; font-weight:bold; z-index:5;";
    header.innerText = 'BLUETOOTH RECEIVE';
    screen.appendChild(header);

    const btImg = document.createElement('img');
    btImg.style.cssText = 'position:absolute; left:88px; top:50px; width:144px; height:88px; object-fit:contain; z-index:5;';
    screen.appendChild(btImg);

    const statusText = document.createElement('div');
    statusText.style.cssText = "position:absolute; left:20px; top:142px; width:280px; text-align:center; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:5;";
    screen.appendChild(statusText);

    const actionPill = document.createElement('div');
    actionPill.style.cssText = `
        position:absolute; left:46px; top:172px; width:228px; height:18px;
        background:url('${focusPillUrl}') no-repeat center center; background-size:100% 100%;
        color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold;
        display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:6;
    `;
    screen.appendChild(actionPill);

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = 'position:absolute; left:0; top:213px; width:320px; height:27px; z-index:10;';
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = "position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;";
    footer.innerText = 'BLUETOOTH';
    screen.appendChild(footer);

    attachMediaClock(screen);

    function syncBtUi() {
        const gifName = searching ? 'tat_BT_search.gif' : 'tat_BT_receive.gif';
        btImg.src = BASE_PATH + 'icons/generic/' + gifName;
        btImg.onerror = function() {
            this.onerror = null;
            this.src = BASE_PATH + 'backgrounds/' + gifName;
        };
        statusText.innerText = searching
            ? 'Scanning for nearby Bluetooth devices...'
            : 'Gizmondo visible — Ready to receive files';
        actionPill.innerText = searching ? 'Switch to Receive Mode' : 'Search Nearby Devices';
    }

    actionPill.onclick = () => {
        searching = !searching;
        syncBtUi();
    };

    syncBtUi();

    window.onkeydown = function(e) {
        if (e.key === 'Enter') {
            searching = !searching;
            syncBtUi();
            e.preventDefault();
        } else if (e.key === 'Escape') {
            if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
            if (menuStack.length > 0) renderMenu(menuStack[menuStack.length - 1]);
            else initGizmondo(currentThemeFile);
            e.preventDefault();
        }
    };
}

// =========================================================================
// 7. PROTECTED SETTINGS PIN & 5-STEP GIZMONDO REGISTRATION WIZARD
// =========================================================================
async function renderProtectedPinScreen(screen) {
    const theme = getGlobalThemeAssets();
    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath(theme.bg)}')`;
    screen.style.backgroundSize = '100% 100%';

    const inputFieldUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_inputfield.gif');
    const sipFieldUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgridfield.gif');
    const statusBarUrl = await applyChromaKey(sanitizePath(theme.statusBar));

    let pin = '';

    const leftBg = document.createElement('img');
    leftBg.src = inputFieldUrl;
    leftBg.style.cssText = 'position:absolute; left:10px; top:80px; z-index:2;';
    screen.appendChild(leftBg);

    const rightBg = document.createElement('img');
    rightBg.src = sipFieldUrl;
    rightBg.style.cssText = 'position:absolute; left:198px; top:25px; z-index:2;';
    screen.appendChild(rightBg);

    const pinHdr = document.createElement('div');
    pinHdr.style.cssText = "position:absolute; left:14px; top:85px; width:169px; height:20px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:5;";
    pinHdr.innerText = 'ENTER PIN CODE';
    screen.appendChild(pinHdr);

    const pinBox = document.createElement('div');
    pinBox.style.cssText = "position:absolute; left:25px; top:110px; width:120px; height:20px; font-family:'GizmondoNative',sans-serif; font-size:13px; font-weight:bold; color:#000; z-index:5;";
    screen.appendChild(pinBox);

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = 'position:absolute; left:0; top:213px; width:320px; height:27px; z-index:10;';
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = "position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;";
    footer.innerText = 'PROTECTED';
    screen.appendChild(footer);

    attachMediaClock(screen);

    function syncPin() {
        pinBox.innerText = '*'.repeat(pin.length) + '|';
    }

    const sipGrid = await createNativeSipGrid(screen, {
        mode: 'field',
        initialPage: 2,
        onChar: (ch) => {
            if (/[0-9]/.test(ch) && pin.length < 6) {
                pin += ch;
                syncPin();
            }
        },
        onBackspace: () => {
            pin = pin.slice(0, -1);
            syncPin();
        },
        onOk: () => {
            if (pin.length >= 4) renderProtectedMenu(screen);
        },
        onCancel: () => popMenu()
    });

    syncPin();

    window.onkeydown = function(e) {
        if (sipGrid.handleKey(e)) return;
        if (e.key === 'Escape') {
            if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
            if (menuStack.length > 0) renderMenu(menuStack[menuStack.length - 1]);
            else initGizmondo(currentThemeFile);
            e.preventDefault();
        }
    };
}

async function renderProtectedMenu(screen) {
    const theme = getGlobalThemeAssets();
    screen.innerHTML = '';
    screen.style.backgroundImage = `url('${sanitizePath(theme.bg)}')`;
    screen.style.backgroundSize = '100% 100%';

    const focusPillUrl = await applyChromaKey(sanitizePath(theme.focusPill));
    const idlePillUrl = await applyChromaKey(sanitizePath(theme.idlePill));
    const statusBarUrl = await applyChromaKey(sanitizePath(theme.statusBar));

    const items = [
        { label: 'Tracking/Emergency Alarm', run: () => renderRegistrationWizard(screen, 5) },
        { label: 'Re-Register Device', run: () => renderRegistrationWizard(screen, 1) },
        { label: 'Change Protected PIN', run: () => renderProtectedPinScreen(screen) },
        { label: 'Picture Messaging Settings', run: () => showShellPopupNotice(screen, 'MMS SETTINGS', 'MMS profile configured for PocketGiz.') },
        { label: 'Email Settings', run: () => showShellPopupNotice(screen, 'EMAIL SETTINGS', 'POP3/SMTP gateway ready.') }
    ];
    let idx = 0;

    const listDiv = document.createElement('div');
    listDiv.style.cssText = 'position:absolute; left:26px; top:38px; width:268px; display:flex; flex-direction:column; gap:8px; z-index:5;';
    screen.appendChild(listDiv);

    const statusBar = document.createElement('img');
    statusBar.src = statusBarUrl;
    statusBar.style.cssText = 'position:absolute; left:0; top:213px; width:320px; height:27px; z-index:10;';
    screen.appendChild(statusBar);

    const footer = document.createElement('div');
    footer.style.cssText = "position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;";
    footer.innerText = 'PROTECTED';
    screen.appendChild(footer);

    attachMediaClock(screen);

    function drawList() {
        listDiv.innerHTML = '';
        items.forEach((it, i) => {
            const isSel = i === idx;
            const row = document.createElement('div');
            row.style.cssText = `
                width:268px; height:18px;
                background:url('${isSel ? focusPillUrl : idlePillUrl}') no-repeat center center; background-size:100% 100%;
                color:${isSel ? '#FFF' : '#000'}; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold;
                display:flex; align-items:center; justify-content:center; cursor:pointer;
            `;
            row.innerText = it.label;
            row.onclick = () => { idx = i; it.run(); };
            listDiv.appendChild(row);
        });
    }

    drawList();

    window.onkeydown = function(e) {
        if (e.key === 'ArrowDown') { idx = (idx + 1) % items.length; drawList(); e.preventDefault(); }
        else if (e.key === 'ArrowUp') { idx = (idx - 1 + items.length) % items.length; drawList(); e.preventDefault(); }
        else if (e.key === 'Enter') { items[idx].run(); e.preventDefault(); }
        else if (e.key === 'Escape') {
            if (window.gizmondoMediaClockInterval) clearInterval(window.gizmondoMediaClockInterval);
            if (menuStack.length > 0) renderMenu(menuStack[menuStack.length - 1]);
            else initGizmondo(currentThemeFile);
            e.preventDefault();
        }
    };
}

async function renderRegistrationWizard(screen, startStep = 1) {
    const theme = getGlobalThemeAssets();
    const focusPillUrl = await applyChromaKey(sanitizePath(theme.focusPill));
    const statusBarUrl = await applyChromaKey(sanitizePath(theme.statusBar));
    const inputFieldUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_inputfield.gif');
    const sipFieldUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_sipgridfield.gif');

    let step = startStep;
    let step5Focus = 0;

    async function renderStep() {
        screen.innerHTML = '';
        screen.style.backgroundImage = `url('${sanitizePath(theme.bg)}')`;
        screen.style.backgroundSize = '100% 100%';

        const orbImg = document.createElement('img');
        orbImg.src = await applyChromaKey(BASE_PATH + `icons/generic/tat_reg${step}.gif`);
        orbImg.style.cssText = 'position:absolute; left:100px; top:8px; z-index:15;';
        screen.appendChild(orbImg);

        const statusBar = document.createElement('img');
        statusBar.src = statusBarUrl;
        statusBar.style.cssText = 'position:absolute; left:0; top:213px; width:320px; height:27px; z-index:10;';
        screen.appendChild(statusBar);

        const footer = document.createElement('div');
        footer.style.cssText = "position:absolute; left:64px; top:223px; width:112px; height:20px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; z-index:11;";
        footer.innerText = 'REGISTRATION';
        screen.appendChild(footer);

        attachMediaClock(screen);

        if (step === 1) {
            const logo = document.createElement('img');
            logo.src = await applyChromaKey(BASE_PATH + 'icons/generic/tat_gizlogo.gif');
            logo.onerror = function() { this.style.display = 'none'; };
            logo.style.cssText = 'position:absolute; left:112px; top:50px; z-index:5;';
            screen.appendChild(logo);

            const txt = document.createElement('div');
            txt.style.cssText = "position:absolute; left:24px; top:146px; width:272px; text-align:center; color:#000; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:5;";
            txt.innerText = 'Welcome to the Gizmondo Registration!';
            screen.appendChild(txt);

            const okPill = document.createElement('div');
            okPill.style.cssText = `position:absolute; left:91px; top:184px; width:138px; height:16px; background:url('${focusPillUrl}') no-repeat center center; background-size:100% 100%; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:6;`;
            okPill.innerText = 'OK';
            okPill.onclick = () => { step = 2; renderStep(); };
            screen.appendChild(okPill);

            window.onkeydown = (e) => {
                if (e.key === 'Enter') { step = 2; renderStep(); e.preventDefault(); }
                else if (e.key === 'Escape') { renderProtectedMenu(screen); e.preventDefault(); }
            };
        } else if (step === 2) {
            const popupBg = await applyChromaKey(BASE_PATH + 'backgrounds/tat_popupbig.gif');
            const card = document.createElement('div');
            card.style.cssText = 'position:absolute; left:10px; top:20px; width:300px; height:164px; z-index:5;';
            card.innerHTML = `
                <img src="${popupBg}" style="position:absolute; left:0; top:0; width:300px; height:164px; z-index:0;">
                <div style="position:absolute; left:12px; top:6px; color:#FFF; font-size:11px; font-weight:bold; z-index:1;">REGISTRATION</div>
                <div style="position:absolute; left:12px; top:30px; width:276px; color:#000; font-size:10px; line-height:1.35; z-index:1;">
                    The information you provide during this registration helps us send you updates about products and services that you're actually interested in.<br><br>
                    This information is held by Gizmondo under the terms of the Data Protection Act 1998.
                </div>
            `;
            screen.appendChild(card);

            const okPill = document.createElement('div');
            okPill.style.cssText = `position:absolute; left:91px; top:188px; width:138px; height:16px; background:url('${focusPillUrl}') no-repeat center center; background-size:100% 100%; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:6;`;
            okPill.innerText = 'OK';
            okPill.onclick = () => { step = 3; renderStep(); };
            screen.appendChild(okPill);

            window.onkeydown = (e) => {
                if (e.key === 'Enter') { step = 3; renderStep(); e.preventDefault(); }
                else if (e.key === 'Escape') { step = 1; renderStep(); e.preventDefault(); }
            };
        } else if (step === 3 || step === 4) {
            const isName = step === 3;
            const fieldLabel = isName ? 'ENTER NAME' : 'ENTER POSTCODE';

            const leftBg = document.createElement('img');
            leftBg.src = inputFieldUrl;
            leftBg.style.cssText = 'position:absolute; left:10px; top:80px; z-index:2;';
            screen.appendChild(leftBg);

            const rightBg = document.createElement('img');
            rightBg.src = sipFieldUrl;
            rightBg.style.cssText = 'position:absolute; left:198px; top:25px; z-index:2;';
            screen.appendChild(rightBg);

            const hdr = document.createElement('div');
            hdr.style.cssText = "position:absolute; left:14px; top:85px; width:169px; height:20px; color:#FFF; font-family:'GizmondoNative',sans-serif; font-size:11px; font-weight:bold; z-index:5;";
            hdr.innerText = fieldLabel;
            screen.appendChild(hdr);

            const valDiv = document.createElement('div');
            valDiv.style.cssText = "position:absolute; left:25px; top:110px; width:148px; height:20px; color:#000; font-family:'GizmondoNative',sans-serif; font-size:12px; font-weight:bold; z-index:5;";
            screen.appendChild(valDiv);

            function syncFieldText() {
                valDiv.innerText = (isName ? regProfile.name : regProfile.postcode) + '|';
            }

            const sipGrid = await createNativeSipGrid(screen, {
                mode: 'field',
                initialPage: 0,
                onChar: (ch) => {
                    if (isName) { if (regProfile.name.length < 14) regProfile.name += ch; }
                    else { if (regProfile.postcode.length < 10) regProfile.postcode += ch; }
                    syncFieldText();
                },
                onBackspace: () => {
                    if (isName) regProfile.name = regProfile.name.slice(0, -1);
                    else regProfile.postcode = regProfile.postcode.slice(0, -1);
                    syncFieldText();
                },
                onOk: () => {
                    step = isName ? 4 : 5;
                    renderStep();
                },
                onCancel: () => {
                    step = isName ? 2 : 3;
                    renderStep();
                }
            });

            syncFieldText();

            window.onkeydown = (e) => {
                if (sipGrid.handleKey(e)) return;
                if (e.key === 'Escape') {
                    step = isName ? 2 : 3;
                    renderStep();
                    e.preventDefault();
                }
            };
        } else if (step === 5) {
            const box = document.createElement('div');
            box.style.cssText = 'position:absolute; left:24px; top:48px; width:272px; display:flex; flex-direction:column; gap:8px; z-index:5;';
            screen.appendChild(box);

            function drawStep5() {
                box.innerHTML = '';
                const rows = [
                    { label: `GENDER: ${regProfile.gender}`, cycle: () => { regProfile.gender = regProfile.gender === 'Male' ? 'Female' : 'Male'; } },
                    { label: `DATE OF BIRTH: ${String(regProfile.day).padStart(2,'0')}/${String(regProfile.month).padStart(2,'0')}/${regProfile.year}`, cycle: (d) => { regProfile.year = Math.max(1940, Math.min(2015, regProfile.year + d)); } },
                    { label: `Allow Unit Tracking: ${regProfile.tracking ? 'ON' : 'OFF'}`, cycle: () => { regProfile.tracking = !regProfile.tracking; } },
                    { label: `Allow Emergency Alarm: ${regProfile.emergencyAlarm ? 'ON' : 'OFF'}`, cycle: () => { regProfile.emergencyAlarm = !regProfile.emergencyAlarm; } },
                    { label: 'OK — Complete Registration', submit: true }
                ];
                rows.forEach((r, idx) => {
                    const isSel = idx === step5Focus;
                    const div = document.createElement('div');
                    div.style.cssText = `
                        width:272px; height:18px;
                        background:${isSel ? `url('${focusPillUrl}') no-repeat center center` : '#EDF2F7'};
                        background-size:100% 100%;
                        border:${isSel ? 'none' : '1px solid #CBD5E0'}; border-radius:9px;
                        color:${isSel ? '#FFF' : '#000'}; font-size:11px; font-weight:bold;
                        display:flex; align-items:center; justify-content:center; cursor:pointer;
                    `;
                    div.innerText = r.label;
                    div.onclick = () => {
                        step5Focus = idx;
                        if (r.submit) finishRegistration();
                        else { r.cycle(1); drawStep5(); }
                    };
                    box.appendChild(div);
                });
            }

            async function finishRegistration() {
                const dialUrl = await applyChromaKey(BASE_PATH + 'icons/generic/tat_anim_clock8.gif');
                const dialWrap = document.createElement('div');
                dialWrap.style.cssText = 'position:absolute; left:105px; top:65px; z-index:80;';
                const dialImg = document.createElement('img');
                dialImg.src = dialUrl;
                dialWrap.appendChild(dialImg);
                screen.appendChild(dialWrap);

                setTimeout(() => {
                    if (dialWrap.parentNode) dialWrap.parentNode.removeChild(dialWrap);
                    showShellPopupNotice(screen, 'REGISTRATION', 'Registration Sent! All Gizmondo services are active.', () => {
                        renderProtectedMenu(screen);
                    });
                }, 1600);
            }

            drawStep5();

            window.onkeydown = (e) => {
                if (e.key === 'ArrowDown') { step5Focus = (step5Focus + 1) % 5; drawStep5(); e.preventDefault(); }
                else if (e.key === 'ArrowUp') { step5Focus = (step5Focus + 4) % 5; drawStep5(); e.preventDefault(); }
                else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    const dir = e.key === 'ArrowRight' ? 1 : -1;
                    if (step5Focus === 0) regProfile.gender = regProfile.gender === 'Male' ? 'Female' : 'Male';
                    else if (step5Focus === 1) regProfile.year = Math.max(1940, Math.min(2015, regProfile.year + dir));
                    else if (step5Focus === 2) regProfile.tracking = !regProfile.tracking;
                    else if (step5Focus === 3) regProfile.emergencyAlarm = !regProfile.emergencyAlarm;
                    drawStep5();
                    e.preventDefault();
                } else if (e.key === 'Enter') {
                    if (step5Focus === 4) finishRegistration();
                    else {
                        if (step5Focus === 0) regProfile.gender = regProfile.gender === 'Male' ? 'Female' : 'Male';
                        else if (step5Focus === 2) regProfile.tracking = !regProfile.tracking;
                        else if (step5Focus === 3) regProfile.emergencyAlarm = !regProfile.emergencyAlarm;
                        drawStep5();
                    }
                    e.preventDefault();
                } else if (e.key === 'Escape') {
                    step = 4;
                    renderStep();
                    e.preventDefault();
                }
            };
        }
    }

    renderStep();
}