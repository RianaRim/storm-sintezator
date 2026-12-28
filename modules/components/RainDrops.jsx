"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RainDrops;
const react_1 = require("react");
const layouts_js_1 = require("../data/layouts.js");
const useAnimationFrame_js_1 = __importDefault(require("../hooks/useAnimationFrame.js"));
const StormClouds_jsx_1 = require("./StormClouds.jsx");
// Дождь занимает всю высоту полосы; капли падают до синей линии
const SCALE = StormClouds_jsx_1.STAGE_HEIGHT / layouts_js_1.drops.height;
const OFFSET_X = (StormClouds_jsx_1.STAGE_WIDTH - layouts_js_1.drops.width * SCALE) / 2;
const START = layouts_js_1.drops.items.map((drop, index) => {
    const width = drop.w * SCALE;
    const height = drop.h * SCALE;
    const x = OFFSET_X + drop.x * SCALE;
    const y = drop.y * SCALE;
    return {
        file: drop.file,
        x,
        width,
        height,
        // Сколько пути капля уже прошла (от 0 до 1), чтобы вначале всё лежало как на макете
        phase: (y + height) / StormClouds_jsx_1.STAGE_HEIGHT,
        // У каждой капли своя скорость, чтобы они падали «попеременно», а не строем
        variation: 0.8 + ((index * 37) % 10) / 25
    };
});
// Сколько секунд капля летит от верха до линии: слабый дождь, ливень, гроза
const FALL_TIME = [4, 4, 2.2, 1.2];
// level 0 (ничего не выбрано) считаем слабым дождём
function RainDrops({ level, quake }) {
    const elements = (0, react_1.useRef)([]);
    const phases = (0, react_1.useRef)(START.map((drop) => drop.phase));
    const shift = (0, react_1.useRef)(START.map(() => 0)); // на сколько капли «разбрелись» вбок
    const shake = (0, react_1.useRef)(0); // сила землетрясения (от 1 до 0)
    const lastQuake = (0, react_1.useRef)(quake);
    // Разряд: капли дрожат, подпрыгивают и разбредаются в стороны
    (0, react_1.useEffect)(() => {
        if (quake === lastQuake.current)
            return;
        lastQuake.current = quake;
        shake.current = 1;
        shift.current = shift.current.map((value) => Math.max(-90, Math.min(90, value + (Math.random() - 0.5) * 50)));
    }, [quake]);
    (0, useAnimationFrame_js_1.default)((time, delta) => {
        const seconds = FALL_TIME[level];
        shake.current = Math.max(0, shake.current - delta / 0.9);
        START.forEach((drop, index) => {
            const element = elements.current[index];
            if (!element)
                return;
            // Двигаем каплю вперёд по пути. Дошла до линии — начинает заново сверху.
            phases.current[index] += (delta / seconds) * drop.variation;
            if (phases.current[index] > 1)
                phases.current[index] -= 1;
            const phase = phases.current[index];
            // Во время землетрясения капли подпрыгивают и дрожат
            const hop = Math.sin(shake.current * Math.PI) * 14;
            const y = -drop.height + phase * StormClouds_jsx_1.STAGE_HEIGHT - hop;
            // Капли наклонены, поэтому летят чуть влево
            const x = drop.x - phase * 50 + shift.current[index] + Math.sin(time * 70 + index) * shake.current * 3;
            // Проявляются сверху и растворяются у линии
            const fadeIn = Math.min(1, phase / 0.1);
            const fadeOut = Math.min(1, (1 - phase) / 0.2);
            element.style.left = (x / StormClouds_jsx_1.STAGE_WIDTH) * 100 + '%';
            element.style.top = (y / StormClouds_jsx_1.STAGE_HEIGHT) * 100 + '%';
            element.style.opacity = Math.min(fadeIn, fadeOut);
        });
    });
    return (React.createElement("div", { className: "scene" }, START.map((drop, index) => (React.createElement("img", { key: drop.file, ref: (element) => (elements.current[index] = element), className: "drop", src: '/drops/' + drop.file, alt: "", draggable: "false", style: {
            opacity: 0,
            left: (drop.x / StormClouds_jsx_1.STAGE_WIDTH) * 100 + '%',
            width: (drop.width / StormClouds_jsx_1.STAGE_WIDTH) * 100 + '%'
        } })))));
}
