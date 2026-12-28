"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CaseFileSection;
const react_1 = require("react");
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));

const RIDDLES = [
    {
        key: 'storm',
        text: 'I. Something hangs over the bay that the town never survived in October. Summon it.',
        hint: 'In FIELDS under WIND, turn on TORNADO.'
    },
    {
        key: 'hella',
        text: 'II. The blue-haired girl says this word more often than she breathes. Spell it on the keys.',
        hint: 'Play H, E, L, L, A on the keyboard (letters are marked on the keys).'
    },
    {
        key: 'butterfly',
        text: "III. Max's first winged visitor in the restroom is hiding on this page. Touch it.",
        hint: 'Click the butterfly sketch near the bottom right, behind the keyboard.'
    }
];

const NEEDED = 2;
const TOTAL_LENGTH = RIDDLES.reduce((sum, r) => sum + r.text.length, 0);

function CaseFileSection({ clues, playing, onPlay }) {
    const [open, setOpen] = (0, react_1.useState)(true);
    const [shown, setShown] = (0, react_1.useState)(TOTAL_LENGTH);
    const [hints, setHints] = (0, react_1.useState)({});
    const [drawn, setDrawn] = (0, react_1.useState)(false);
    const [swapped, setSwapped] = (0, react_1.useState)(false);
    const section = (0, react_1.useRef)(null);

    (0, react_1.useEffect)(() => {
        if (!('IntersectionObserver' in window)) {
            setDrawn(true);
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => entries.forEach((entry) => entry.isIntersecting && setDrawn(true)),
            { threshold: 0.2 }
        );
        observer.observe(section.current);
        return () => observer.disconnect();
    }, []);

    const found = RIDDLES.filter((r) => clues[r.key]).length;
    const ready = found >= NEEDED;

    (0, react_1.useEffect)(() => {
        if (!open) return;
        setShown(0);
        const timer = setInterval(() => {
            setShown((count) => {
                if (count >= TOTAL_LENGTH) {
                    clearInterval(timer);
                    return count;
                }
                return count + 1;
            });
        }, 14);
        return () => clearInterval(timer);
    }, [open]);

    let used = 0;

    return (React.createElement("section", {
        ref: section,
        className: 'CaseFileSection' + (ready ? ' ready' : '') + (drawn ? ' drawn' : '') + (playing ? ' playing' : '')
    },
        React.createElement("div", { className: "grain" }),
        React.createElement("div", { className: "vignette" }),
        React.createElement(Heading_jsx_1.default, { text: "CASE FILE", fade: 2, className: "dark" }),
        React.createElement("div", { className: "evidenceBar" },
            "EVIDENCE",
            React.createElement("span", null, RIDDLES.map((r) => (clues[r.key] ? '\u25CF' : '\u25CB')).join(' ')),
            React.createElement("em", null, "2 of 3 needed")
        ),
        React.createElement("div", { className: "darkroomDesk" },
            React.createElement("div", {
                className: "contactSheet",
                onClick: () => setSwapped(!swapped),
                title: "Click to swap photo"
            },
                React.createElement("div", { className: "sheetFrame" },
                    React.createElement("img", {
                        src: swapped ? "/rachel-nathan.jpg" : "/rachel-modeling.jpg",
                        alt: "Darkroom contact print",
                        draggable: "false"
                    }),
                    React.createElement("div", { className: "photoGloss" })
                ),
                React.createElement("div", { className: "sheetLabel" }, "DARK ROOM // ROLL 04 \u00B7 22.04.2013")
            ),
            React.createElement("div", {
                className: "photoCard",
                onClick: () => setSwapped(!swapped),
                title: "Click to swap photo"
            },
                React.createElement("div", { className: "tapeCorner tl" }),
                React.createElement("div", { className: "tapeCorner tr" }),
                React.createElement("div", { className: "photoFrame" },
                    React.createElement("img", {
                        src: swapped ? "/rachel-modeling.jpg" : "/rachel-nathan.jpg",
                        alt: "Rachel Amber — Case #0422",
                        draggable: "false"
                    }),
                    React.createElement("div", { className: "photoGloss" }),
                    React.createElement("svg", { className: "rewindSpiral", viewBox: "0 0 240 240", "aria-hidden": "true" },
                        React.createElement("path", { d: "M120,120 C123,115 130,117 130,123 C130,132 118,136 111,130 C101,121 104,104 116,98 C132,90 151,100 155,118 C160,141 142,163 119,165 C90,167 67,142 68,113 C69,78 101,52 136,56 C177,61 204,100 197,141 C189,188 142,218 95,207 C43,195 14,139 30,88 C47,33 108,4 162,24" })
                    )
                ),
                React.createElement("div", { className: "photoCaption" },
                    React.createElement("span", { className: "captionName" }, "Rachel Amber"),
                    React.createElement("span", { className: "captionInfo" }, "19 \u00B7 ARCADIA BAY \u00B7 [ FLIP ]")
                )
            ),
            React.createElement("button", {
                type: "button",
                className: "redactedStrip",
                onClick: () => setOpen(!open)
            }, open ? '[ HIDE CASE FILE #0422 ]' : '[ CLASSIFIED FILE #0422 ]'),
            React.createElement("span", { className: "flicker", key: found })
        ),
        React.createElement("div", { className: "dossierCol" },
            open && React.createElement("div", { className: "file" },
                React.createElement("div", { className: "fileTitle" }, "CASE #0422 \u2014 ARCADIA BAY // CLUES"),
                RIDDLES.map((riddle) => {
                    const visible = riddle.text.slice(0, Math.max(0, shown - used));
                    used += riddle.text.length;
                    return React.createElement("p", { key: riddle.key, className: clues[riddle.key] ? 'done' : '' },
                        React.createElement("span", { className: "mark" }, clues[riddle.key] ? '\u25CF' : '\u25CB'),
                        visible,
                        visible.length === riddle.text.length && React.createElement("button", {
                            type: "button",
                            className: "hintToggle",
                            onClick: () => setHints({ ...hints, [riddle.key]: !hints[riddle.key] })
                        }, "[ ? ]"),
                        hints[riddle.key] && React.createElement("span", { className: "plainHint" }, "\u2192 ", riddle.hint)
                    );
                }),
                React.createElement("div", { className: "fileFooter" }, "The owls are not what they seem.")
            ),
            ready && React.createElement("div", { className: "tapeDeck" },
                React.createElement("div", { className: "reels", "aria-hidden": "true" },
                    React.createElement("span", { className: "reel" }),
                    React.createElement("span", { className: "reel" })
                ),
                React.createElement("div", { className: "tapeMeta" },
                    React.createElement("div", { className: "tapeText" }, "TAPE #22 UNLOCKED"),
                    React.createElement("div", { className: "tapeSub" }, "Reel: AMBER // 74 BPM \u00B7 Dark Room")
                ),
                React.createElement("button", {
                    type: "button",
                    className: playing ? 'active' : '',
                    onClick: onPlay
                }, playing ? '\u25A0 STOP' : '\u25B6 AMBER')
            )
        )
    ));
}
