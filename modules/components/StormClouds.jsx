"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.STAGE_HEIGHT = exports.STAGE_WIDTH = void 0;
exports.default = StormClouds;
const react_1 = require("react");
const layouts_js_1 = require("../data/layouts.js");
const useAnimationFrame_js_1 = __importDefault(require("../hooks/useAnimationFrame.js"));
// Размер полосы в «единицах макета» (1 единица = 1 пиксель макета шириной 1420)
exports.STAGE_WIDTH = 1149;
exports.STAGE_HEIGHT = 350;
// Облака стоят кучей шириной 770 единиц и лежат на синей линии (низ полосы)
const SCALE = 770 / layouts_js_1.clouds.width;
const OFFSET_X = (exports.STAGE_WIDTH - layouts_js_1.clouds.width * SCALE) / 2;
const OFFSET_Y = exports.STAGE_HEIGHT - layouts_js_1.clouds.height * SCALE;
// Какие из рисунков «зернистые» (с размытой текстурой), а какие чистые контурные
const GRAINY = ['cloud-11.svg', 'cloud-2.svg', 'cloud-5.svg', 'cloud-6.svg', 'cloud-9.svg'];
// Все рисунки облаков с размерами и стартовой позицией (левый верхний угол)
const START = layouts_js_1.clouds.items.map((cloud) => ({
    file: cloud.file,
    grainy: GRAINY.includes(cloud.file),
    x: OFFSET_X + cloud.x * SCALE,
    y: OFFSET_Y + cloud.y * SCALE,
    width: cloud.w * SCALE,
    height: cloud.h * SCALE
}));
// level: 0 — штиль, 1 и 2 — облака покачиваются сильнее, 3 — сильный шторм и вихрь
const SWAY_SIZE = [0, 2, 4, 6];
const SWAY_SPEED = [0, 0.6, 0.9, 1.2];
const GRAVITY = 900; // как быстро падает облако (единиц в секунду за секунду)
function StormClouds({ level, quake, cloudReset }) {
    // «Место» каждого облака: какой рисунок на нём сейчас (img), где центр (cx, cy)
    // и летит ли оно вниз (falling). Рисунки могут меняться местами, поэтому
    // отдельно храним номер рисунка и отдельно — положение.
    const slots = (0, react_1.useRef)(START.map((cloud, index) => ({
        img: index,
        cx: cloud.x + cloud.width / 2,
        cy: cloud.y + cloud.height / 2,
        vx: 0,
        vy: 0,
        falling: false,
        returning: false, // едет ли облако обратно на своё исходное место
        cooldown: 0 // пауза, в течение которой облако не меняется рисунком
    })));
    const elements = (0, react_1.useRef)([]);
    const vortex = (0, react_1.useRef)(0); // 0 — обычное состояние, 1 — полный вихрь
    const angle = (0, react_1.useRef)(0); // на какой угол уже провернулся вихрь
    const dragging = (0, react_1.useRef)(null); // какое облако тащим
    const topLayer = (0, react_1.useRef)(1); // чтобы поднимать тащимое облако поверх остальных
    const shake = (0, react_1.useRef)(0); // сила землетрясения (от 1 до 0)
    const lastQuake = (0, react_1.useRef)(quake);
    const lastReset = (0, react_1.useRef)(cloudReset);
    // Номер облака, которое сейчас тащат (-1, если никакое)
    function draggedIndex() {
        return dragging.current ? dragging.current.index : -1;
    }
    // Разряд: облака подпрыгивают со страху и разбредаются в стороны
    (0, react_1.useEffect)(() => {
        if (quake === lastQuake.current)
            return;
        lastQuake.current = quake;
        shake.current = 1;
        slots.current.forEach((slot) => {
            slot.returning = false;
            slot.falling = true;
            slot.vy = -(170 + Math.random() * 130);
            slot.vx = (Math.random() - 0.5) * 260;
        });
    }, [quake]);
    // Выбрали BOLT: облака плавно возвращаются на исходные места,
    // каждое со своим первоначальным рисунком. После этого их снова можно таскать.
    (0, react_1.useEffect)(() => {
        if (cloudReset === lastReset.current)
            return;
        lastReset.current = cloudReset;
        dragging.current = null;
        slots.current.forEach((slot, index) => {
            slot.img = index;
            slot.falling = false;
            slot.returning = true;
            slot.vx = 0;
            slot.vy = 0;
            slot.cooldown = 0;
            showImage(index);
        });
    }, [cloudReset]);
    (0, useAnimationFrame_js_1.default)((time, delta) => {
        // Вихрь плавно включается и выключается
        const goal = level === 3 ? 1 : 0;
        vortex.current += (goal - vortex.current) * Math.min(1, delta * 1.5);
        angle.current += delta * 0.9 * vortex.current;
        shake.current = Math.max(0, shake.current - delta / 0.9);
        slots.current.forEach((slot, index) => {
            const element = elements.current[index];
            if (!element)
                return;
            const cloud = START[slot.img];
            slot.cooldown = Math.max(0, slot.cooldown - delta);
            // --- Возвращение на исходное место ---
            if (slot.returning && draggedIndex() !== index) {
                const homeX = cloud.x + cloud.width / 2;
                const homeY = cloud.y + cloud.height / 2;
                const ease = Math.min(1, delta * 6);
                slot.cx += (homeX - slot.cx) * ease;
                slot.cy += (homeY - slot.cy) * ease;
                if (Math.abs(homeX - slot.cx) < 1 && Math.abs(homeY - slot.cy) < 1) {
                    slot.cx = homeX;
                    slot.cy = homeY;
                    slot.returning = false;
                }
            }
            // --- Гравитация: отпущенное облако падает на синюю линию ---
            if (slot.falling && vortex.current < 0.05 && draggedIndex() !== index) {
                slot.vy += GRAVITY * delta;
                slot.cy += slot.vy * delta;
                slot.cx += slot.vx * delta;
                slot.vx *= 1 - Math.min(1, delta * 1.5); // боковое движение затухает
                const floor = exports.STAGE_HEIGHT + cloud.height * 0.08 - cloud.height / 2;
                if (slot.cy >= floor) {
                    slot.cy = floor;
                    if (Math.abs(slot.vy) > 70) {
                        slot.vy *= -0.28; // небольшой отскок
                    }
                    else {
                        slot.vy = 0;
                        slot.falling = false; // улеглось
                    }
                }
            }
            slot.cx = clamp(slot.cx, cloud.width / 2, exports.STAGE_WIDTH - cloud.width / 2);
            slot.cy = clamp(slot.cy, cloud.height / 2, 99999);
            // --- Где рисуем облако ---
            let x = slot.cx;
            let y = slot.cy;
            // Покачивание: чем сильнее шторм, тем сильнее качает
            x += Math.sin(time * SWAY_SPEED[level] + index * 1.7) * SWAY_SIZE[level] * 1.5;
            y += Math.cos(time * SWAY_SPEED[level] * 0.8 + index * 2.3) * SWAY_SIZE[level];
            // Дрожь во время землетрясения
            x += Math.sin(time * 70 + index * 3) * shake.current * 4;
            // Вихрь: поворачиваем положение облака вокруг центра полосы.
            // Считаем в «нормированных» координатах (от -1 до 1), поэтому
            // облака двигаются по эллипсам и не вылетают за полосу.
            if (vortex.current > 0.001) {
                const nx = (x - exports.STAGE_WIDTH / 2) / (exports.STAGE_WIDTH / 2);
                const ny = (y - exports.STAGE_HEIGHT / 2) / (exports.STAGE_HEIGHT / 2);
                const radius = Math.min(1, Math.hypot(nx, ny));
                // Те, что ближе к центру, крутятся быстрее — как настоящая воронка
                const turn = angle.current * (1.6 - radius);
                const rx = nx * Math.cos(turn) - ny * Math.sin(turn);
                const ry = nx * Math.sin(turn) + ny * Math.cos(turn);
                const swirlX = exports.STAGE_WIDTH / 2 + rx * (exports.STAGE_WIDTH / 2) * 0.8;
                const swirlY = exports.STAGE_HEIGHT / 2 + ry * (exports.STAGE_HEIGHT / 2) * 0.7;
                x += (swirlX - x) * vortex.current;
                y += (swirlY - y) * vortex.current;
            }
            const left = clamp(x - cloud.width / 2, 0, exports.STAGE_WIDTH - cloud.width);
            const top = clamp(y - cloud.height / 2, 0, exports.STAGE_HEIGHT * 1.2);
            element.style.left = (left / exports.STAGE_WIDTH) * 100 + '%';
            element.style.top = (top / exports.STAGE_HEIGHT) * 100 + '%';
        });
        swapGrainWhenTouching();
    });
    // Когда движущееся облако (его тащат или оно падает) касается другого облака,
    // они меняются зернистостью: «зернистое» становится чистым и наоборот.
    // Меняются сами рисунки; положение каждого облака остаётся на месте.
    function swapGrainWhenTouching() {
        const list = slots.current;
        for (let i = 0; i < list.length; i++) {
            for (let j = i + 1; j < list.length; j++) {
                const a = list[i];
                const b = list[j];
                const moving = a.falling || b.falling || draggedIndex() === i || draggedIndex() === j;
                if (!moving || a.cooldown > 0 || b.cooldown > 0)
                    continue;
                const first = START[a.img];
                const second = START[b.img];
                if (first.grainy === second.grainy)
                    continue; // одинаковые — менять нечего
                const touching = Math.abs(a.cx - b.cx) < (first.width + second.width) * 0.3 &&
                    Math.abs(a.cy - b.cy) < (first.height + second.height) * 0.3;
                if (touching) {
                    const keep = a.img;
                    a.img = b.img;
                    b.img = keep;
                    a.cooldown = 1.5;
                    b.cooldown = 1.5;
                    showImage(i);
                    showImage(j);
                }
            }
        }
    }
    // Подставляем в элемент рисунок, который сейчас закреплён за местом
    function showImage(index) {
        const element = elements.current[index];
        const cloud = START[slots.current[index].img];
        element.setAttribute('src', '/clouds/' + cloud.file);
        element.style.width = (cloud.width / exports.STAGE_WIDTH) * 100 + '%';
    }
    function handlePointerDown(event, index) {
        // Пока крутится вихрь, облака не ловятся
        if (vortex.current > 0.05)
            return;
        const slot = slots.current[index];
        const stage = event.currentTarget.parentElement.getBoundingClientRect();
        const unit = stage.width / exports.STAGE_WIDTH; // сколько пикселей экрана в одной единице макета
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.style.zIndex = ++topLayer.current;
        slot.falling = false;
        slot.returning = false;
        slot.vy = 0;
        dragging.current = {
            index,
            unit,
            stageLeft: stage.left,
            stageTop: stage.top,
            // где внутри облака мы за него взялись
            grabX: (event.clientX - stage.left) / unit - slot.cx,
            grabY: (event.clientY - stage.top) / unit - slot.cy
        };
    }
    function handlePointerMove(event) {
        const drag = dragging.current;
        if (!drag)
            return;
        const slot = slots.current[drag.index];
        const cloud = START[slot.img];
        slot.cx = clamp((event.clientX - drag.stageLeft) / drag.unit - drag.grabX, cloud.width / 2, exports.STAGE_WIDTH - cloud.width / 2);
        slot.cy = clamp((event.clientY - drag.stageTop) / drag.unit - drag.grabY, cloud.height / 2, exports.STAGE_HEIGHT + cloud.height * 0.08 - cloud.height / 2);
    }
    // Отпустили облако — оно не «приклеивается», а падает вниз под действием гравитации
    function handlePointerUp() {
        const drag = dragging.current;
        dragging.current = null;
        if (!drag)
            return;
        const slot = slots.current[drag.index];
        slot.falling = true;
        slot.vy = 0;
        slot.vx = 0;
    }
    return (React.createElement("div", { className: "scene" }, START.map((cloud, index) => (React.createElement("img", { key: cloud.file, ref: (element) => (elements.current[index] = element), className: "cloud", src: '/clouds/' + cloud.file, alt: "", draggable: "false", style: {
            left: (cloud.x / exports.STAGE_WIDTH) * 100 + '%',
            top: (cloud.y / exports.STAGE_HEIGHT) * 100 + '%',
            width: (cloud.width / exports.STAGE_WIDTH) * 100 + '%'
        }, onPointerDown: (event) => handlePointerDown(event, index), onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onPointerCancel: handlePointerUp })))));
}
function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}
