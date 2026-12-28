"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = EnvelopeSection;
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const Knob_jsx_1 = __importDefault(require("./Knob.jsx"));
// Огибающая: как звук нарастает (attack), спадает (decay),
// держится (sustain) и затихает (release).
const KNOBS = ['attack', 'decay', 'sustain', 'release'];
function EnvelopeSection({ settings, onChange }) {
    return (React.createElement("section", { className: "EnvelopeSection" },
        React.createElement(Heading_jsx_1.default, { text: "ENVELOPE", fade: 2 }),
        React.createElement("div", { className: "knobs" }, KNOBS.map((name) => (React.createElement(Knob_jsx_1.default, { key: name, paramName: name, value: settings[name], onChange: (value) => onChange(name, value) }))))));
}
