"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Disk;
const react_1 = require("react");
const ToggleButton_jsx_1 = __importDefault(require("./ToggleButton.jsx"));
require("../stylesheets/Disk.css");
// Один диск = один синтезатор.
// Контурный и залитый диски лежат друг на друге. Выбрали диск — контур
// растворяется, а залитый диск с текстурой проявляется и начинает крутиться.
// Под названием две кнопки режима: READY (готовая композиция) и OWN (своя, с чистого листа).
// 1 единица SVG = 0.0254rem; так внешнее кольцо получается ~21rem как на макете
const UNIT = 0.0254;
const BOX = 24; // сторона квадрата, в котором лежит диск, в rem
// Раскладываем картинку так, чтобы центр её внешнего кольца попал в центр квадрата
function place(image) {
    return {
        width: ((image.width * UNIT) / BOX) * 100 + '%',
        height: ((image.height * UNIT) / BOX) * 100 + '%',
        left: ((BOX / 2 - image.centerX * UNIT) / BOX) * 100 + '%',
        top: ((BOX / 2 - image.centerY * UNIT) / BOX) * 100 + '%'
    };
}
function Disk({ disk, active, mode, beat, onSelect }) {
    const pulseRef = (0, react_1.useRef)(null);
    // На каждый бит секвенсора выбранный диск «вздрагивает»: чуть увеличивается и возвращается
    (0, react_1.useEffect)(() => {
        if (!active || beat === 0)
            return;
        pulseRef.current.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    }, [beat]);
    return (React.createElement("div", { className: 'Disk' + (active ? ' active' : '') },
        React.createElement("button", { type: "button", className: "face", onClick: () => onSelect(disk.id), "aria-pressed": active },
            React.createElement("span", { className: "pulse", ref: pulseRef },
                React.createElement("span", { className: "spinner" },
                    React.createElement("img", { className: "outline", src: disk.outline.file, alt: "", draggable: "false", style: place(disk.outline) }),
                    React.createElement("img", { className: "filled", src: disk.filled.file, alt: "", draggable: "false", style: place(disk.filled) }))),
            React.createElement("span", { className: "name" },
                disk.name,
                React.createElement("img", { className: "scribble", src: "/scribble.svg", alt: "", draggable: "false" }))),
        React.createElement("div", { className: "modes" },
            React.createElement(ToggleButton_jsx_1.default, { active: active && mode === 'ready', onClick: () => onSelect(disk.id, 'ready') }, "READY"),
            React.createElement(ToggleButton_jsx_1.default, { active: active && mode === 'own', onClick: () => onSelect(disk.id, 'own') }, "OWN"))));
}
