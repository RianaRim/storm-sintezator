"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = PresetsSection;
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const Disk_jsx_1 = __importDefault(require("./Disk.jsx"));
const disks_js_1 = require("../data/disks.js");
// Секция Presets: три диска и ссылка «LOAD ... VIBE».
function PresetsSection({ activeDisk, modes, beat, onSelectDisk, onLoadVibe }) {
    // Если играет секретный диск (его нет в списке), подпись остаётся от последнего обычного
    const active = disks_js_1.DISKS.find((disk) => disk.id === activeDisk) || disks_js_1.DISKS[0];
    return (React.createElement("section", { className: "PresetsSection" },
        React.createElement(Heading_jsx_1.default, { text: "PRESETS", fade: 2 }),
        React.createElement("button", { type: "button", className: "loadVibe", onClick: onLoadVibe },
            "LOAD ",
            active.vibe,
            " VIBE"),
        React.createElement("div", { className: "disks" }, disks_js_1.DISKS.map((disk) => (React.createElement(Disk_jsx_1.default, { key: disk.id, disk: disk, active: disk.id === activeDisk, mode: modes[disk.id], beat: beat, onSelect: onSelectDisk }))))));
}
