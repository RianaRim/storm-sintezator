"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = KeyboardSection;
require("../stylesheets/Keyboard.css");
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const ToggleButton_jsx_1 = __importDefault(require("./ToggleButton.jsx"));
const notes_js_1 = require("../data/notes.js");
// Клавиатура: 11 белых и 7 чёрных клавиш.
// pressed — набор MIDI-номеров нот, которые зажаты сейчас (с мыши или с клавиатуры компьютера).
function KeyboardSection({ pressed, onNoteOn, onNoteOff }) {
    const keyProps = (midi) => ({
        active: pressed.has(midi),
        onPointerDown: (event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            onNoteOn(midi);
        },
        onPointerUp: () => onNoteOff(midi),
        onPointerCancel: () => onNoteOff(midi)
    });
    return (React.createElement("section", { className: "KeyboardSection" },
        React.createElement(Heading_jsx_1.default, { text: "KEYBOARD", fade: 2 }),
        React.createElement("div", { className: "keys" },
            notes_js_1.WHITE_KEYS.map((key) => (React.createElement(ToggleButton_jsx_1.default, { key: key.code, className: "white", ...keyProps(key.midi) },
                React.createElement("span", { className: "letter" }, key.label),
                React.createElement("span", { className: "noteName" }, key.note)))),
            notes_js_1.BLACK_KEYS.map((key) => (React.createElement(ToggleButton_jsx_1.default, { key: key.code, className: "black", style: { left: ((key.after + 1) / notes_js_1.WHITE_KEYS.length) * 100 + '%' }, ...keyProps(key.midi) },
                React.createElement("span", { className: "letter" }, key.label)))))));
}
