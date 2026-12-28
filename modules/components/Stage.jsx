"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Stage;
const StormClouds_jsx_1 = __importDefault(require("./StormClouds.jsx"));
const RainDrops_jsx_1 = __importDefault(require("./RainDrops.jsx"));
const WindGusts_jsx_1 = __importDefault(require("./WindGusts.jsx"));
require("../stylesheets/Stage.css");
// Полоса над заголовком «Presets»: в ней живут картинки погоды.
// Все три слоя (ветер, облака, дождь) лежат в одном контейнере друг на друге
// и работают независимо: можно показать шторм вместе с дождём или с ветром.
//
// Слой виден, если:
//  - облака: выбран диск BOLT или включён самый сильный вариант (гроза, ураган, смерч);
//  - дождь:  выбран диск WHITE FOG или включён любой вариант дождя;
//  - ветер:  выбран диск ISOBAR или включён любой вариант ветра.
// rainLevel и windLevel: 0 — ничего не выбрано, 3 — самый сильный.
// quake — счётчик разрядов: при каждом новом числе сцены «трясёт».
// cloudReset — счётчик: при каждом новом числе облака возвращаются на исходные места.
function Stage({ activeDisk, rainLevel, windLevel, quake, cloudReset }) {
    const stormLevel = Math.max(rainLevel, windLevel);
    // Секретный диск AMBER показывает облака и дождь
    const showClouds = activeDisk === 'storm' || activeDisk === 'amber' || stormLevel === 3;
    const showRain = activeDisk === 'rain' || activeDisk === 'amber' || rainLevel > 0;
    const showWind = activeDisk === 'wind' || windLevel > 0;
    return (React.createElement("div", { className: "Stage" },
        React.createElement("div", { className: 'layer' + (showWind ? ' visible' : '') },
            React.createElement(WindGusts_jsx_1.default, { level: windLevel, quake: quake })),
        React.createElement("div", { className: 'layer' + (showClouds ? ' visible' : '') },
            React.createElement(StormClouds_jsx_1.default, { level: stormLevel, quake: quake, cloudReset: cloudReset })),
        React.createElement("div", { className: 'layer' + (showRain ? ' visible' : '') },
            React.createElement(RainDrops_jsx_1.default, { level: rainLevel, quake: quake }))));
}
