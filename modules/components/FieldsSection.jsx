"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = FieldsSection;
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const ToggleButton_jsx_1 = __importDefault(require("./ToggleButton.jsx"));
const Knob_jsx_1 = __importDefault(require("./Knob.jsx"));
// Поля: фоновые звуки погоды. Внутри каждой группы можно выбрать один вариант;
// клик по уже выбранному выключает его.
// level — насколько сильный вариант: 1 слабый ... 3 самый сильный.
const RAIN_OPTIONS = [
    { label: 'DRIZZLE', level: 1 },
    { label: 'DOWNPOUR', level: 2 },
    { label: 'THUNDERSTORM', level: 3 }
];
const WIND_OPTIONS = [
    { label: 'HURRICANE', level: 2 },
    { label: 'TORNADO', level: 3 },
    { label: 'STRONG WIND', level: 1 }
];
function FieldsSection({ rainLevel, windLevel, mix, onRainChange, onWindChange, onMixChange }) {
    function toggle(currentLevel, level, onChange) {
        onChange(currentLevel === level ? 0 : level);
    }
    return (React.createElement("section", { className: "FieldsSection" },
        React.createElement(Heading_jsx_1.default, { text: "FIELDS", fade: 2 }),
        React.createElement("div", { className: "group rain" },
            React.createElement(Heading_jsx_1.default, { text: "RAIN", fade: 1, className: "sub" }),
            React.createElement("div", { className: "buttons" }, RAIN_OPTIONS.map((option) => (React.createElement(ToggleButton_jsx_1.default, { key: option.label, active: rainLevel === option.level, onClick: () => toggle(rainLevel, option.level, onRainChange) }, option.label))))),
        React.createElement("div", { className: "group wind" },
            React.createElement(Heading_jsx_1.default, { text: "WIND", fade: 1, className: "sub" }),
            React.createElement("div", { className: "buttons" }, WIND_OPTIONS.map((option) => (React.createElement(ToggleButton_jsx_1.default, { key: option.label, active: windLevel === option.level, onClick: () => toggle(windLevel, option.level, onWindChange) }, option.label))))),
        React.createElement("div", { className: "mix" },
            React.createElement(Knob_jsx_1.default, { paramName: "mix", value: mix, onChange: onMixChange }))));
}
