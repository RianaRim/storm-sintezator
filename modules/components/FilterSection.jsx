"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = FilterSection;
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const Knob_jsx_1 = __importDefault(require("./Knob.jsx"));
// Фильтр (cutoff, resonance) и два эффекта (fog mist = реверб, delay = эхо).
const KNOBS = ['cutoff', 'resonance', 'fog', 'delay'];
function FilterSection({ settings, onChange }) {
    return (React.createElement("section", { className: "FilterSection" },
        React.createElement(Heading_jsx_1.default, { text: "FILTER", fade: 2 }),
        React.createElement("div", { className: "knobs" }, KNOBS.map((name) => (React.createElement(Knob_jsx_1.default, { key: name, paramName: name, value: settings[name], onChange: (value) => onChange(name, value) }))))));
}
