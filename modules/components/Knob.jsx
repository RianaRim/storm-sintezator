"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Knob;
const react_1 = require("react");
const params_js_1 = require("../data/params.js");
require("../stylesheets/Knob.css");
// Ручка собрана из четырёх SVG макета: дуга-значение, дорожка, кольцо и стрелка.
// Все четыре лежат в общей рамке 1808 × 1437 — как в файле «индикатор.svg».
const FRAME = { width: 1808, height: 1437 };
// Центр кольца (откуда считаем дугу) и точка, вокруг которой вращается стрелка
const RING_CENTER = { x: 928, y: 780 };
const NEEDLE_PIVOT = { x: 974, y: 825 };
// В файле стрелка нарисована под углом ~46° от вертикали
const NEEDLE_REST_ANGLE = 46;
// Стрелка ходит от -135° до +135°
const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
// Дуга закрашивается от начала до угла стрелки (+ небольшой запас)
const ARC_START = -180;
// Строим «сектор» (клин от центра) — им обрезаем тёмную дугу до нужного угла
function arcClip(angle) {
    const points = [];
    const arcWidth = 1808;
    const arcHeight = 1225;
    // центр сектора в процентах от размера файла дуги
    const cx = RING_CENTER.x;
    const cy = RING_CENTER.y;
    points.push(`${(cx / arcWidth) * 100}% ${(cy / arcHeight) * 100}%`);
    const radius = 2000; // заведомо больше дуги
    for (let a = ARC_START; a <= angle; a += 5) {
        const radians = (a * Math.PI) / 180;
        const x = cx + radius * Math.sin(radians);
        const y = cy - radius * Math.cos(radians);
        points.push(`${(x / arcWidth) * 100}% ${(y / arcHeight) * 100}%`);
    }
    // последняя точка — ровно на нужном угле
    const radians = (angle * Math.PI) / 180;
    const x = cx + radius * Math.sin(radians);
    const y = cy - radius * Math.cos(radians);
    points.push(`${(x / arcWidth) * 100}% ${(y / arcHeight) * 100}%`);
    return `polygon(${points.join(', ')})`;
}
// paramName — ключ из PARAMS. value — настоящее значение (например 5400).
// onChange получает новое настоящее значение.
function Knob({ paramName, value, onChange, size = 'big' }) {
    const param = params_js_1.PARAMS[paramName];
    const dragRef = (0, react_1.useRef)(null);
    const normal = Math.min(1, Math.max(0, (0, params_js_1.toNormal)(param, value)));
    const needleAngle = MIN_ANGLE + normal * (MAX_ANGLE - MIN_ANGLE);
    const arcAngle = Math.min(175, needleAngle + 15);
    function setNormal(newNormal) {
        const clamped = Math.min(1, Math.max(0, newNormal));
        onChange((0, params_js_1.fromNormal)(param, clamped));
    }
    // Тянем ручку мышью или пальцем: вверх — больше, вниз — меньше
    function handlePointerDown(event) {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { startY: event.clientY, startNormal: normal };
    }
    function handlePointerMove(event) {
        if (!dragRef.current)
            return;
        const distance = dragRef.current.startY - event.clientY;
        // 200 пикселей движения = полный оборот от 0 до 1
        setNormal(dragRef.current.startNormal + distance / 200);
    }
    function handlePointerUp() {
        dragRef.current = null;
    }
    // Колесо мыши и стрелки на клавиатуре
    function handleWheel(event) {
        setNormal(normal - event.deltaY * 0.0005);
    }
    function handleKeyDown(event) {
        if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
            event.preventDefault();
            setNormal(normal + 0.02);
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
            event.preventDefault();
            setNormal(normal - 0.02);
        }
    }
    // Положение файла внутри рамки, в процентах
    const place = (x, y, width, height) => ({
        left: (x / FRAME.width) * 100 + '%',
        top: (y / FRAME.height) * 100 + '%',
        width: (width / FRAME.width) * 100 + '%',
        height: (height / FRAME.height) * 100 + '%'
    });
    const needleStyle = {
        ...place(899, 366, 552, 539),
        // точка вращения — в процентах от самой стрелки
        transformOrigin: `${((NEEDLE_PIVOT.x - 899) / 552) * 100}% ${((NEEDLE_PIVOT.y - 366) / 539) * 100}%`,
        transform: `rotate(${needleAngle - NEEDLE_REST_ANGLE}deg)`
    };
    return (React.createElement("div", { className: 'Knob ' + size },
        React.createElement("div", { className: "label" }, param.label),
        React.createElement("div", { className: "dial", tabIndex: 0, role: "slider", "aria-label": param.label, "aria-valuemin": param.min, "aria-valuemax": param.max, "aria-valuenow": value, onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onPointerCancel: handlePointerUp, onWheel: handleWheel, onKeyDown: handleKeyDown },
            React.createElement("img", { className: "piece", src: "/knob-track.svg", alt: "", draggable: "false", style: place(0, 0, 1808, 1225) }),
            React.createElement("img", { className: "piece", src: "/knob-arc.svg", alt: "", draggable: "false", style: { ...place(0, 0, 1808, 1225), clipPath: arcClip(arcAngle) } }),
            React.createElement("img", { className: "piece", src: "/knob-ring.svg", alt: "", draggable: "false", style: place(262, 125, 1333, 1312) }),
            React.createElement("img", { className: "piece needle", src: "/knob-needle.svg", alt: "", draggable: "false", style: needleStyle })),
        React.createElement("div", { className: "value" }, param.format(value))));
}
