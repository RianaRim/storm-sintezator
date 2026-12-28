"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = WindGusts;
const react_1 = require("react");
const layouts_js_1 = require("../data/layouts.js");
const useAnimationFrame_js_1 = __importDefault(require("../hooks/useAnimationFrame.js"));
const StormClouds_jsx_1 = require("./StormClouds.jsx");
// Порывы ветра почти во всю ширину полосы, по высоте — посередине
const SCALE = 1100 / layouts_js_1.gusts.width;
const OFFSET_X = (StormClouds_jsx_1.STAGE_WIDTH - layouts_js_1.gusts.width * SCALE) / 2;
const OFFSET_Y = (StormClouds_jsx_1.STAGE_HEIGHT - layouts_js_1.gusts.height * SCALE) / 2;
const START = layouts_js_1.gusts.items.map((gust, index) => {
    const width = gust.w * SCALE;
    const x = OFFSET_X + gust.x * SCALE;
    return {
        file: gust.file,
        y: OFFSET_Y + gust.y * SCALE,
        width,
        height: gust.h * SCALE,
        // Сколько пути порыв уже пролетел слева направо (от 0 до 1)
        phase: (x + width) / (StormClouds_jsx_1.STAGE_WIDTH + width),
        variation: 0.8 + ((index * 53) % 10) / 25
    };
});
// Сколько секунд порыв летит через всю полосу: ветер, ураган, торнадо.
// Уровень 0 считаем слабым ветром.
const CROSS_TIME = [14, 14, 8, 4.5];
function WindGusts({ level, quake }) {
    const elements = (0, react_1.useRef)([]);
    const phases = (0, react_1.useRef)(START.map((gust) => gust.phase));
    const shift = (0, react_1.useRef)(START.map(() => 0)); // на сколько порывы «разбрелись» по высоте
    const shake = (0, react_1.useRef)(0); // сила землетрясения (от 1 до 0)
    const lastQuake = (0, react_1.useRef)(quake);
    // Разряд: порывы вздрагивают, подпрыгивают и расходятся
    (0, react_1.useEffect)(() => {
        if (quake === lastQuake.current)
            return;
        lastQuake.current = quake;
        shake.current = 1;
        shift.current = shift.current.map((value) => Math.max(-40, Math.min(40, value + (Math.random() - 0.5) * 30)));
        phases.current = phases.current.map((phase) => (phase + (Math.random() - 0.5) * 0.08 + 1) % 1);
    }, [quake]);
    (0, useAnimationFrame_js_1.default)((time, delta) => {
        shake.current = Math.max(0, shake.current - delta / 0.9);
        START.forEach((gust, index) => {
            const element = elements.current[index];
            if (!element)
                return;
            phases.current[index] += (delta / CROSS_TIME[level]) * gust.variation;
            if (phases.current[index] > 1)
                phases.current[index] -= 1;
            const phase = phases.current[index];
            const x = -gust.width + phase * (StormClouds_jsx_1.STAGE_WIDTH + gust.width);
            // Чем сильнее ветер, тем сильнее порывы «дрожат» вверх-вниз
            const hop = Math.sin(shake.current * Math.PI) * 12;
            const y = gust.y +
                shift.current[index] -
                hop +
                Math.sin(time * 1.5 + index * 2) * 3 * level +
                Math.sin(time * 70 + index) * shake.current * 3;
            const fadeIn = Math.min(1, phase / 0.15);
            const fadeOut = Math.min(1, (1 - phase) / 0.15);
            element.style.left = (x / StormClouds_jsx_1.STAGE_WIDTH) * 100 + '%';
            element.style.top = (y / StormClouds_jsx_1.STAGE_HEIGHT) * 100 + '%';
            element.style.opacity = Math.min(fadeIn, fadeOut);
        });
    });
    return (React.createElement("div", { className: "scene" }, START.map((gust, index) => (React.createElement("img", { key: gust.file, ref: (element) => (elements.current[index] = element), className: "gust", src: '/wind/' + gust.file, alt: "", draggable: "false", style: { opacity: 0, width: (gust.width / StormClouds_jsx_1.STAGE_WIDTH) * 100 + '%' } })))));
}
