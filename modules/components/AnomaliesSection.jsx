"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AnomaliesSection;
const react_1 = require("react");
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
require("../stylesheets/Anomalies.css");
// Шесть пэдов: четыре эффекта под тему тревожной бури, тремоло и управление голосом хора (VOICE).
// В каждом пэде двигаем точку: слева направо — главная сила эффекта (слева эффекта нет),
// снизу вверх — второй параметр. Двойной клик возвращает точку на место.
// home — куда возвращает двойной клик; readout — что показать в углу (по умолчанию числа x / y)
const VOWEL_NAMES = ['OO', 'OH', 'AH', 'EH', 'EE'];
const PADS = [
    { key: 'split', name: 'SPLIT', xLabel: 'SPREAD', yLabel: 'RATE', home: { x: 0, y: 0.5 } },
    { key: 'vacuum', name: 'VACUUM', xLabel: 'SUCTION', yLabel: 'PRESSURE', home: { x: 0, y: 0.5 } },
    { key: 'shatter', name: 'SHATTER', xLabel: 'CRUSH', yLabel: 'SHARDS', home: { x: 0, y: 0.5 } },
    { key: 'static', name: 'STATIC', xLabel: 'NOISE', yLabel: 'TUNE', home: { x: 0, y: 0.5 } },
    { key: 'tremolo', name: 'TREMOLO', xLabel: 'DEPTH', yLabel: 'RATE', home: { x: 0, y: 0.4 } },
    {
        key: 'voice',
        name: 'VOICE',
        xLabel: 'VOWEL  OO OH AH EH EE',
        yLabel: 'VIBRATO',
        home: { x: 0.5, y: 0.3 },
        // Управление голосом хора: по горизонтали меняется гласная, по вертикали — вибрато
        readout: (value) => 'VOWEL ' + VOWEL_NAMES[Math.round(value.x * 4)]
    }
];
function AnomaliesSection({ pads, glide, onChange }) {
    return (React.createElement("section", { className: "AnomaliesSection" },
        React.createElement(Heading_jsx_1.default, { text: "ANOMALIES", fade: 2 }),
        React.createElement("div", { className: "pads" }, PADS.map((pad) => (React.createElement(XYPad, { key: pad.key, definition: pad, value: pads[pad.key], glide: glide, onChange: (value) => onChange(pad.key, value) }))))));
}
function XYPad({ definition, value, glide, onChange }) {
    const dragging = (0, react_1.useRef)(false);
    const clamp = (number) => Math.min(1, Math.max(0, number));
    // По положению мыши внутри квадрата считаем x и y от 0 до 1
    function move(event) {
        const box = event.currentTarget.getBoundingClientRect();
        onChange({
            x: clamp((event.clientX - box.left) / box.width),
            y: clamp(1 - (event.clientY - box.top) / box.height)
        });
    }
    function handlePointerDown(event) {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragging.current = true;
        move(event);
    }
    function handlePointerMove(event) {
        if (dragging.current)
            move(event);
    }
    function handlePointerUp() {
        dragging.current = false;
    }
    // Стрелки на клавиатуре двигают точку по сетке
    function handleKeyDown(event) {
        const step = 0.05;
        const keys = {
            ArrowLeft: { x: value.x - step, y: value.y },
            ArrowRight: { x: value.x + step, y: value.y },
            ArrowUp: { x: value.x, y: value.y + step },
            ArrowDown: { x: value.x, y: value.y - step }
        };
        if (keys[event.key]) {
            event.preventDefault();
            onChange({ x: clamp(keys[event.key].x), y: clamp(keys[event.key].y) });
        }
    }
    // Точка не вылезает за края пэда: оставляем по 1.4rem запаса
    const left = `calc(1.4rem + ${value.x} * (100% - 2.8rem))`;
    const top = `calc(1.4rem + ${1 - value.y} * (100% - 2.8rem))`;
    return (React.createElement("div", { className: 'pad' + (glide ? ' glide' : ''), tabIndex: 0, "aria-label": definition.name, onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onPointerCancel: handlePointerUp, onDoubleClick: () => onChange(definition.home), onKeyDown: handleKeyDown },
        React.createElement("span", { className: "line horizontal", style: { top } }),
        React.createElement("span", { className: "line vertical", style: { left } }),
        React.createElement("span", { className: "dot", style: { left, top } }),
        React.createElement("span", { className: "name" }, definition.name),
        React.createElement("span", { className: "readout" }, definition.readout
            ? definition.readout(value)
            : value.x.toFixed(2) + ' / ' + value.y.toFixed(2)),
        React.createElement("span", { className: "axis x" },
            definition.xLabel,
            " \u2192"),
        React.createElement("span", { className: "axis y" },
            definition.yLabel,
            " \u2192")));
}
