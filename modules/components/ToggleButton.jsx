"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ToggleButton;
require("../stylesheets/ToggleButton.css");
// Одна кнопка на весь синтезатор. Без заливки это просто линия снизу.
// Когда active, заливка поднимается снизу вверх, а цвет текста
// плавно меняется на цвет фона (всё это делает CSS, см. ToggleButton.css).
function ToggleButton({ active, onClick, children, className = '', ...rest }) {
    return (React.createElement("button", { type: "button", className: 'ToggleButton ' + className + (active ? ' active' : ''), onClick: onClick, ...rest }, children));
}
