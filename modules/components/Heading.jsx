"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Heading;
require("../stylesheets/Heading.css");
// Заголовок шрифтом B-McE. Последние буквы «уходят в туман»:
// чем ближе к концу слова, тем сильнее размытие.
// fade — сколько последних букв размыть, softness — насколько сильно (1 — как у заголовков
// инструментов, меньше — мягче).
function Heading({ text, fade = 2, softness = 1, className = '' }) {
    const letters = text.split('');
    const firstBlurred = letters.length - fade;
    return (React.createElement("h2", { className: 'Heading ' + className }, letters.map((letter, index) => {
        const step = index - firstBlurred + 1; // 1, 2, 3 ... у размытых букв
        if (step <= 0) {
            return React.createElement("span", { key: index }, letter);
        }
        // blur растёт с каждой буквой, opacity чуть падает
        const style = {
            filter: `blur(${step * 1.2 * softness}px)`,
            opacity: 1 - step * 0.12 * softness
        };
        return (React.createElement("span", { key: index, style: style }, letter));
    })));
}
