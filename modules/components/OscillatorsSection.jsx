"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = OscillatorsSection;
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const ToggleButton_jsx_1 = __importDefault(require("./ToggleButton.jsx"));
// Два голоса, у каждого своя форма волны: sine, triangle, sawtooth, square.
const WAVES = [
    { label: 'SIN', type: 'sine' },
    { label: 'TRI', type: 'triangle' },
    { label: 'SAW', type: 'sawtooth' },
    { label: 'SQR', type: 'square' }
];
function OscillatorsSection({ voice1, voice2, onChange }) {
    const voices = [
        { key: 'voice1', title: 'VOICE 1', value: voice1 },
        { key: 'voice2', title: 'VOICE 2', value: voice2 }
    ];
    return (React.createElement("section", { className: "OscillatorsSection" },
        React.createElement(Heading_jsx_1.default, { text: "OSCILLATORS", fade: 2 }),
        voices.map((voice) => (React.createElement("div", { className: "voice", key: voice.key },
            React.createElement("div", { className: "label" }, voice.title),
            React.createElement("div", { className: "buttons" }, WAVES.map((wave) => (React.createElement(ToggleButton_jsx_1.default, { key: wave.type, active: voice.value === wave.type, onClick: () => onChange(voice.key, wave.type) }, wave.label)))))))));
}
