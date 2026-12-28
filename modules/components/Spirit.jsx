"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Spirit;
const react_1 = require("react");
const spirit_js_1 = require("../data/spirit.js");
const useAnimationFrame_js_1 = __importDefault(require("../hooks/useAnimationFrame.js"));

const POSE_NAMES = Object.keys(spirit_js_1.POSES);
const FIRE_POSES = ['burn', 'burnrun', 'dissolve', 'ash'];
const AMBER_MOODS = ['burn', 'burnrun', 'dissolve', 'ash'];
const AIRBORNE_POSES = new Set([
    'gallop_gather', 'gallop', 'leap', 'jump_land',
    'sprint_low', 'whirl', 'charge', 'burnrun', 'dissolve', 'ash'
]);

const FRAME_BOB = {
    walk_contact: 0,
    walk: 1.4,
    walk_pass: 2.5,
    gallop_push: 0,
    gallop_gather: 11,
    gallop: 20,
    leap: 24,
    sprint_low: 15,
    burn: 0,
    burnrun: 14,
    dissolve: 8,
    ash: 4
};

const FRAME_TILT = {
    gallop_push: -2.2,
    gallop_gather: 2.0,
    gallop: -3.0,
    leap: 0,
    sprint_low: 1.5
};

function isCompactViewport() {
    return typeof window !== 'undefined' && window.innerWidth <= 900;
}

function measureLedges(synthEl) {
    if (!synthEl) return { ledges: [], compact: false, synthWidth: 1420 };
    const base = synthEl.getBoundingClientRect();
    const compact = isCompactViewport();
    const ledges = [];

    if (compact) {
        const margin = Math.min(54, Math.max(36, base.width * 0.14));
        const nodes = synthEl.querySelectorAll('.Stage, .PresetsSection, .FieldsSection, .OscillatorsSection, .FilterSection, .EnvelopeSection, .SequencerSection, .KeyboardSection, .AnomaliesSection');
        nodes.forEach((node) => {
            const r = node.getBoundingClientRect();
            if (r.width < 40 || r.height < 10) return;
            const isStage = node.classList.contains('Stage');
            const top = (isStage ? r.bottom : r.top) - base.top;
            const left = Math.max(margin, r.left - base.left + margin);
            const right = Math.min(base.width - margin, r.right - base.left - margin);
            if (right > left + 60) {
                ledges.push({ left, right, top });
            }
        });
        return { ledges, compact: true, synthWidth: base.width || window.innerWidth };
    }

    const scale = base.width / 1420 || 1;
    const nodes = synthEl.querySelectorAll('.GlassPanel, .Stage');
    nodes.forEach((node) => {
        const r = node.getBoundingClientRect();
        const isStage = node.classList.contains('Stage');
        const top = ((isStage ? r.bottom : r.top) - base.top) / scale;
        const left = (r.left - base.left) / scale + 85;
        const right = (r.right - base.left) / scale - 85;
        if (right > left + 160) {
            ledges.push({ left, right, top });
        }
    });
    return { ledges, compact: false, synthWidth: 1420 };
}

function pickPausePose(mood, isAmber) {
    if (isAmber) return mood;
    const r = Math.random();
    if (mood === 'rage') {
        if (r < 0.45) return 'charge';
        if (r < 0.78) return 'rear';
        return 'stand';
    }
    if (mood === 'swift') {
        if (r < 0.55) return 'stand';
        return 'walk2';
    }
    if (r < 0.45) return 'stand';
    if (r < 0.80) return 'walk2';
    return 'look';
}

function Spirit({ active, mood, progress, quake }) {
    const root = (0, react_1.useRef)(null);
    const images = (0, react_1.useRef)({});
    const layoutRef = (0, react_1.useRef)({ ledges: [], compact: false, synthWidth: 1420 });
    const latest = (0, react_1.useRef)({ active, mood, progress });
    latest.current = { active, mood, progress };

    const state = (0, react_1.useRef)({
        x: 360,
        y: 475,
        dir: 1,
        mode: 'walk',
        timer: 1.8,
        strideDist: 0,
        pose: 'stand',
        pausePose: 'stand',
        opacity: 0,
        hop: 0,
        turnTimer: 0,
        jumpFromX: 360,
        jumpFromY: 475,
        jumpToX: 680,
        jumpToY: 494,
        jumpT: 0,
        jumpDuration: 0.82,
        landSquash: 0,
        initialized: false,
        lastCompact: null
    });

    const lastQuake = (0, react_1.useRef)(quake);

    function applyPoseSizes(compact, synthWidth) {
        const spriteScale = compact ? Math.min(430, Math.max(270, synthWidth * 0.74)) : null;
        POSE_NAMES.forEach((name) => {
            const img = images.current[name];
            if (!img) return;
            const meta = spirit_js_1.POSES[name] || { width: 0.36, y: 0 };
            if (compact) {
                img.style.width = (meta.width * spriteScale) + 'px';
                img.style.bottom = -((meta.y || 0) * (spriteScale / 64)) + 'px';
            } else {
                img.style.width = (meta.width * 64) + 'rem';
                img.style.bottom = -(meta.y || 0) + 'rem';
            }
        });
    }

    (0, react_1.useEffect)(() => {
        const update = () => {
            const synthEl = root.current ? root.current.parentElement : null;
            const measured = measureLedges(synthEl);
            const prevCompact = state.current.lastCompact;
            layoutRef.current = measured;
            applyPoseSizes(measured.compact, measured.synthWidth);

            if (measured.ledges.length > 0) {
                if (!state.current.initialized || prevCompact !== measured.compact) {
                    const first = measured.ledges[0];
                    state.current.x = (first.left + first.right) / 2;
                    state.current.y = first.top;
                    state.current.mode = 'walk';
                    state.current.initialized = true;
                    state.current.lastCompact = measured.compact;
                } else if (state.current.mode !== 'jump') {
                    // Keep doe snapped to closest valid ledge after orientation/layout change
                    let nearest = measured.ledges[0];
                    let bestDist = Math.abs(nearest.top - state.current.y);
                    measured.ledges.forEach((l) => {
                        const d = Math.abs(l.top - state.current.y);
                        if (d < bestDist) {
                            bestDist = d;
                            nearest = l;
                        }
                    });
                    state.current.y = nearest.top;
                    state.current.x = Math.max(nearest.left + 12, Math.min(nearest.right - 12, state.current.x));
                }
            }
        };
        update();
        const t1 = setTimeout(update, 250);
        const t2 = setTimeout(update, 900);
        window.addEventListener('resize', update);
        window.addEventListener('orientationchange', update);
        let ro = null;
        const synthEl = root.current ? root.current.parentElement : null;
        if (typeof ResizeObserver !== 'undefined' && synthEl) {
            ro = new ResizeObserver(update);
            ro.observe(synthEl);
        }
        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            window.removeEventListener('resize', update);
            window.removeEventListener('orientationchange', update);
            if (ro) ro.disconnect();
        };
    }, []);

    (0, react_1.useEffect)(() => {
        if (quake === lastQuake.current) return;
        lastQuake.current = quake;
        state.current.hop = 1;
    }, [quake]);

    function startTurn(newDir, moodName, isAmber) {
        const s = state.current;
        if (s.dir === newDir) return;
        s.dir = newDir;
        if (!isAmber && (moodName === 'swift' || moodName === 'rage')) {
            s.mode = 'turn';
            s.turnTimer = 0.36;
        } else if (!isAmber && moodName === 'calm') {
            s.mode = 'look';
            s.pausePose = Math.random() < 0.55 ? 'walk2' : 'stand';
            s.timer = 0.9 + Math.random() * 0.7;
        }
    }

    function startJump(ledges, compact, synthWidth) {
        if (!ledges.length) return;
        const s = state.current;
        const synthEl = root.current ? root.current.parentElement : null;
        const base = synthEl ? synthEl.getBoundingClientRect() : { top: 0, width: 1420 };
        const scale = compact ? 1 : (base.width / 1420 || 1);
        const viewTop = -base.top / scale;
        const viewBottom = viewTop + window.innerHeight / scale;

        const padTop = compact ? 64 : 85;
        const padBot = compact ? 24 : 35;
        const visible = ledges.filter((l) => l.top >= viewTop + padTop && l.top <= viewBottom - padBot);
        const pool = visible.length > 0 ? visible : ledges;
        const target = pool[Math.floor(Math.random() * pool.length)];

        const inset = compact ? Math.min(36, (target.right - target.left) * 0.2) : 85;
        const targetX = target.left + inset + Math.random() * Math.max(20, target.right - target.left - inset * 2);
        s.mode = 'jump';
        s.jumpFromX = s.x;
        s.jumpFromY = s.y;
        s.jumpToX = targetX;
        s.jumpToY = target.top;
        s.jumpT = 0;
        const dist = Math.hypot(s.jumpToX - s.jumpFromX, s.jumpToY - s.jumpFromY);
        const jumpSpeed = compact ? Math.max(280, synthWidth * 0.72) : 610;
        s.jumpDuration = Math.min(1.08, Math.max(0.58, dist / jumpSpeed));
        s.dir = s.jumpToX >= s.jumpFromX ? 1 : -1;
    }

    (0, useAnimationFrame_js_1.default)((time, delta) => {
        const s = state.current;
        const { active, mood, progress } = latest.current;
        const settings = spirit_js_1.MOODS[mood] || spirit_js_1.MOODS.calm;
        const isAmber = AMBER_MOODS.includes(mood);
        const el = root.current;
        if (!el) return;

        const goalOpacity = active ? 1 : 0;
        s.opacity += (goalOpacity - s.opacity) * Math.min(1, delta * 3);
        s.hop = Math.max(0, s.hop - delta / 0.72);
        s.landSquash = Math.max(0, s.landSquash - delta * 4.5);

        const fade = settings.fade ? 1 - progress * 0.85 : 1;
        if (s.opacity < 0.01) {
            el.style.opacity = 0;
            return;
        }

        const { ledges, compact, synthWidth } = layoutRef.current;
        const mScale = compact ? Math.min(0.75, Math.max(0.42, synthWidth / 820)) : 1;
        let renderX = s.x;
        let renderY = s.y;
        let tilt = 0;
        let pose = isAmber ? mood : 'stand';
        let airborne = false;

        if (s.mode === 'jump') {
            s.jumpT += delta / s.jumpDuration;
            if (s.jumpT >= 1) {
                s.x = s.jumpToX;
                s.y = s.jumpToY;
                renderX = s.x;
                renderY = s.y;
                s.landSquash = 1;
                if (isAmber) {
                    s.mode = 'walk';
                    s.timer = 1.6 + Math.random() * 1.4;
                } else if (Math.random() < (mood === 'calm' ? 0.55 : 0.25)) {
                    s.mode = 'look';
                    s.pausePose = pickPausePose(mood, false);
                    s.timer = mood === 'calm' ? (1.4 + Math.random() * 1.8) : (0.7 + Math.random() * 0.6);
                } else {
                    s.mode = 'walk';
                    s.timer = 2.0 + Math.random() * 2.4;
                }
                airborne = false;
            } else {
                const t = s.jumpT;
                const arcHeight = 92 * mScale + Math.abs(s.jumpToY - s.jumpFromY) * 0.22;
                renderX = s.jumpFromX + (s.jumpToX - s.jumpFromX) * t;
                renderY = s.jumpFromY + (s.jumpToY - s.jumpFromY) * t - 4 * arcHeight * t * (1 - t);
                if (isAmber) {
                    pose = mood === 'burn' ? 'burnrun' : mood;
                    tilt = (t - 0.5) * 14;
                    airborne = true;
                } else if (t < 0.18) {
                    pose = 'jump_takeoff';
                    tilt = -3;
                    airborne = t > 0.08;
                } else if (t < 0.42) {
                    pose = 'gallop';
                    tilt = -4;
                    airborne = true;
                } else if (t < 0.72) {
                    pose = 'leap';
                    tilt = 0;
                    airborne = true;
                } else {
                    pose = 'jump_land';
                    tilt = 3;
                    airborne = t < 0.94;
                }
            }
        } else if (s.mode === 'turn') {
            s.turnTimer -= delta;
            pose = isAmber ? mood : 'whirl';
            renderY = s.y - Math.sin((1 - Math.max(0, s.turnTimer) / 0.36) * Math.PI) * 12 * mScale;
            airborne = true;
            if (s.turnTimer <= 0) {
                s.mode = 'walk';
                s.timer = 1.6 + Math.random() * 2.2;
            }
        } else if (s.mode === 'look') {
            s.timer -= delta;
            pose = isAmber ? mood : (s.pausePose || 'stand');
            if (pose === 'charge') {
                renderY = s.y - 6 * mScale;
            }
            airborne = pose === 'charge';
            if (s.timer <= 0) {
                if (!isAmber && Math.random() < (mood === 'rage' ? 0.55 : 0.45)) {
                    startJump(ledges, compact, synthWidth);
                } else {
                    s.mode = 'walk';
                    s.timer = mood === 'calm' ? (2.8 + Math.random() * 3.0) : (2.0 + Math.random() * 2.4);
                    if (Math.random() < 0.38) {
                        startTurn(-s.dir, mood, isAmber);
                    }
                }
            }
        } else {
            const speedPx = (isAmber
                ? (mood === 'burn' ? 0 : 48 + settings.speed * 260)
                : (58 + settings.speed * 390)) * mScale * delta;
            s.x += s.dir * speedPx;
            s.strideDist += speedPx;
            s.timer -= delta;

            const fallbackLedge = compact
                ? { left: 40, right: Math.max(120, synthWidth - 40), top: s.y }
                : { left: 180, right: 1240, top: s.y };
            const currentLedge = ledges.find((l) => Math.abs(l.top - s.y) < 18) || fallbackLedge;
            const edgePad = compact ? 14 : 35;

            if (s.x <= currentLedge.left + edgePad) {
                s.x = currentLedge.left + edgePad;
                if (!isAmber && mood === 'rage' && Math.random() < 0.45) {
                    s.dir = 1;
                    s.mode = 'look';
                    s.pausePose = 'rear';
                    s.timer = 0.65;
                } else if (!isAmber && Math.random() < 0.60) {
                    startJump(ledges, compact, synthWidth);
                } else {
                    startTurn(1, mood, isAmber);
                }
            } else if (s.x >= currentLedge.right - edgePad) {
                s.x = currentLedge.right - edgePad;
                if (!isAmber && mood === 'rage' && Math.random() < 0.45) {
                    s.dir = -1;
                    s.mode = 'look';
                    s.pausePose = 'rear';
                    s.timer = 0.65;
                } else if (!isAmber && Math.random() < 0.60) {
                    startJump(ledges, compact, synthWidth);
                } else {
                    startTurn(-1, mood, isAmber);
                }
            } else if (s.timer <= 0) {
                if (isAmber) {
                    s.timer = 2.0 + Math.random() * 1.5;
                } else if (Math.random() < 0.42) {
                    startJump(ledges, compact, synthWidth);
                } else if (mood === 'rage' && Math.random() < 0.35) {
                    startTurn(-s.dir, mood, false);
                } else {
                    s.mode = 'look';
                    s.pausePose = pickPausePose(mood, false);
                    s.timer = mood === 'calm' ? (1.8 + Math.random() * 2.4) : (0.75 + Math.random() * 0.7);
                }
            }

            if (isAmber) {
                pose = mood;
            } else {
                const walkSet = settings.poses;
                const stride = (settings.stride || 24) * mScale;
                const stepFrame = Math.floor(s.strideDist / Math.max(8, stride)) % walkSet.length;
                pose = walkSet[stepFrame];
            }
            const bob = (FRAME_BOB[pose] || 0) * mScale;
            renderX = s.x;
            renderY = s.y - bob;
            tilt = FRAME_TILT[pose] || 0;
            airborne = AIRBORNE_POSES.has(pose);
        }

        if (s.hop > 0) {
            renderY -= Math.sin(s.hop * Math.PI) * 34 * mScale;
            pose = isAmber ? (mood === 'ash' ? 'ash' : mood === 'dissolve' ? 'dissolve' : 'burn') : 'rear';
            tilt = 0;
            airborne = true;
        }

        el.classList.toggle('airborne', airborne);

        if (pose !== s.pose) {
            s.pose = pose;
            POSE_NAMES.forEach((name) => {
                const img = images.current[name];
                if (img) img.style.opacity = name === pose ? 1 : 0;
            });
        }

        const jitterX = settings.shake * (Math.random() - 0.5) * 3.5 * mScale;
        const flicker = settings.flicker ? 0.86 + Math.random() * 0.14 : 1;
        const sx = s.dir * (1 + s.landSquash * 0.07);
        const sy = 1 - s.landSquash * 0.07;

        el.style.opacity = s.opacity * fade * flicker;
        if (compact) {
            const spriteScale = Math.min(430, Math.max(270, synthWidth * 0.74));
            const shadowPx = ((spirit_js_1.POSES[pose] && spirit_js_1.POSES[pose].width) || 0.36) * spriteScale * 0.68;
            el.style.setProperty('--sw', shadowPx + 'px');
            el.style.transform = `translate(${renderX + jitterX}px, ${renderY}px) scale(${sx}, ${sy}) rotate(${tilt}deg)`;
        } else {
            const remX = (renderX + jitterX) / 10;
            const remY = renderY / 10;
            const shadowRem = ((spirit_js_1.POSES[pose] && spirit_js_1.POSES[pose].width) || 0.36) * 44;
            el.style.setProperty('--sw', shadowRem + 'rem');
            el.style.transform = `translate(${remX}rem, ${remY}rem) scale(${sx}, ${sy}) rotate(${tilt}deg)`;
        }
    });

    return (React.createElement("div", { className: "Spirit", ref: root, "aria-hidden": "true" },
        React.createElement("div", { className: "shadow" }),
        POSE_NAMES.map((name) => {
            const meta = spirit_js_1.POSES[name] || { width: 0.36, y: 0 };
            return React.createElement("img", {
                key: name,
                ref: (el) => (images.current[name] = el),
                className: 'pose' + (FIRE_POSES.includes(name) ? ' fire' : ''),
                src: '/deer/' + name + '.webp',
                alt: "",
                draggable: "false",
                style: {
                    opacity: 0,
                    width: (meta.width * 64) + 'rem',
                    bottom: -(meta.y || 0) + 'rem'
                }
            });
        })));
}
