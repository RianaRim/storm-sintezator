"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Background;
require("../stylesheets/Background.css");
// Фон: бесшумное видео бури. Поверх лежит светлая «вуаль», которая выравнивает
// контраст, чтобы надписи и ручки были чётко видны, а глаза не слепило.
// Когда играет секретная запись AMBER, фон становится чёрно-белым вместе со всем остальным.
function Background({ mono }) {
    return (React.createElement("div", { className: 'Background' + (mono ? ' mono' : ''), "aria-hidden": "true" },
        React.createElement("video", { src: "/storm.mp4", poster: "/storm-poster.jpg", autoPlay: true, muted: true, loop: true, playsInline: true, preload: "auto" }),
        React.createElement("div", { className: "veil" })));
}
