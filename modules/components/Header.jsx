"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Header;
require("../stylesheets/Header.css");
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
// Шапка: название и кнопка DISCHARGE // SPACE (разряд молнии).
// Имя жителя показано там, где раньше стояла кнопка «audio engine active».
function Header({ name, discharging, onDischarge }) {
    return (React.createElement("header", { className: "Header" },
        React.createElement(Heading_jsx_1.default, { text: "HEART Of THE STORM", fade: 2, softness: 1, className: "title" }),
        React.createElement("div", { className: "right" },
            React.createElement("span", { className: "resident" }, name),
            React.createElement("button", { type: "button", className: 'chip' + (discharging ? ' active' : ''), onClick: onDischarge },
                React.createElement("span", { className: "dot" }),
                "DISCHARGE // SPACE"))));
}
