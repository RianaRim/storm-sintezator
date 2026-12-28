"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = SequencerSection;
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const ToggleButton_jsx_1 = __importDefault(require("./ToggleButton.jsx"));
const Knob_jsx_1 = __importDefault(require("./Knob.jsx"));
const notes_js_1 = require("../data/notes.js");
// Секвенсор: 4 такта по 8 шагов, темп, кнопки RUN и стоп, и слои аккомпанемента.
// AUTO — эффекты сами переключаются по ходу композиции.
// Клик по шагу включает/выключает его, клик по названию ноты под шагом меняет ноту.
// Кнопки BAR 1–4 переключают такт, который сейчас показан и редактируется.
const LAYERS = [
    { key: 'bass', label: 'BASS' },
    { key: 'pad', label: 'PAD' },
    { key: 'voice', label: 'VOICE' },
    { key: 'auto', label: 'AUTO' }
];
function SequencerSection({ steps, bar, layers, playingStep, tempo, running, onBarChange, onLayersChange, onStepsChange, onTempoChange, onRunningChange }) {
    const offset = bar * 8; // номер первого видимого шага во всём списке из 32
    // index — номер шага внутри показанного такта
    function toggleStep(index) {
        onStepsChange(steps.map((step, i) => (i === offset + index ? { ...step, on: !step.on } : step)));
    }
    // Нота на полтона выше (Shift — ниже), по кругу. Шаг заодно включается.
    function nextNote(index, direction) {
        onStepsChange(steps.map((step, i) => {
            if (i !== offset + index)
                return step;
            const size = notes_js_1.STEP_PITCH_POOL.length;
            // если нота вне списка (например, из композиции), берём ближайшую
            const position = Math.max(0, Math.min(size - 1, step.midi - notes_js_1.STEP_PITCH_POOL[0]));
            const midi = notes_js_1.STEP_PITCH_POOL[(position + direction + size) % size];
            return { ...step, midi, on: true };
        }));
    }
    const playingBar = playingStep < 0 ? -1 : Math.floor(playingStep / 8);
    return (React.createElement("section", { className: "SequencerSection" },
        React.createElement(Heading_jsx_1.default, { text: "SEQUENCER", fade: 3 }),
        React.createElement("div", { className: "layers" }, LAYERS.map((layer) => (React.createElement(ToggleButton_jsx_1.default, { key: layer.key, active: layers[layer.key], onClick: () => onLayersChange({ ...layers, [layer.key]: !layers[layer.key] }) }, layer.label)))),
        React.createElement("div", { className: "bars" },
            React.createElement("span", { className: "barsLabel" }, "BAR"),
            [0, 1, 2, 3].map((number) => (React.createElement(ToggleButton_jsx_1.default, { key: number, className: playingBar === number ? 'playingBar' : '', active: bar === number, onClick: () => onBarChange(number) }, number + 1)))),
        React.createElement("div", { className: "controls" },
            React.createElement(Knob_jsx_1.default, { paramName: "tempo", value: tempo, onChange: onTempoChange, size: "small" }),
            React.createElement(ToggleButton_jsx_1.default, { className: "run", active: running, onClick: () => onRunningChange(true) },
                React.createElement("span", { className: "dot" }),
                "RUN"),
            React.createElement(ToggleButton_jsx_1.default, { className: "stop", active: !running, onClick: () => onRunningChange(false), "aria-label": "Stop" },
                React.createElement("span", { className: "dot" }))),
        React.createElement("div", { className: "steps" }, steps.slice(offset, offset + 8).map((step, index) => (React.createElement("div", { className: "step", key: offset + index },
            React.createElement(ToggleButton_jsx_1.default, { className: 'stepButton' + (playingStep === offset + index ? ' playing' : ''), active: step.on, onClick: () => toggleStep(index) },
                React.createElement("span", { className: "number" }, String(offset + index + 1).padStart(2, '0')),
                React.createElement("span", { className: "dot" }),
                React.createElement("span", { className: "state" }, step.on ? 'ON' : 'OFF')),
            React.createElement("button", { type: "button", className: "note", title: "Click: semitone up. Shift+click: semitone down.", onClick: (event) => nextNote(index, event.shiftKey ? -1 : 1) }, (0, notes_js_1.midiToLabel)(step.midi))))))));
}
