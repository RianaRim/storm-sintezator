"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = WelcomeScreen;
const react_1 = require("react");
const disks_js_1 = require("../data/disks.js");

function WelcomeScreen({ onEnter }) {
    const [name, setName] = (0, react_1.useState)('');
    const [diskId, setDiskId] = (0, react_1.useState)(null);
    const [open, setOpen] = (0, react_1.useState)(false);
    const screenRef = (0, react_1.useRef)(null);

    const chosen = disks_js_1.DISKS.find((disk) => disk.id === diskId);
    const canEnter = name.trim().length > 0 && chosen !== undefined;

    function handlePointerMove(event) {
        if (!screenRef.current) return;
        screenRef.current.style.setProperty('--mx', event.clientX + 'px');
        screenRef.current.style.setProperty('--my', event.clientY + 'px');
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (canEnter) onEnter(name.trim(), diskId);
    }

    function choose(id) {
        setDiskId(id);
        setOpen(false);
    }

    return (React.createElement("form", {
        ref: screenRef,
        className: "WelcomeScreen",
        onPointerMove: handlePointerMove,
        onPointerDown: handlePointerMove,
        onSubmit: handleSubmit
    },
        React.createElement("div", { className: "hiddenCoords", "aria-hidden": "true" },
            React.createElement("div", null, "ARCADIA BAY \u00B7 OREGON \u00B7 45.55\u00B0 N 123.96\u00B0 W"),
            React.createElement("div", null, "STORM WARNING // OCT 11")
        ),
        React.createElement("div", { className: "flashlight", "aria-hidden": "true" }),
        React.createElement("div", { className: "cursorBeacon", "aria-hidden": "true" }),
        React.createElement("div", { className: "welcomeCard" },
            React.createElement("div", { className: "welcomeTitle" }, "HEART OF THE STORM"),
            React.createElement("label", { htmlFor: "residentName" }, "NAME"),
            React.createElement("input", {
                id: "residentName",
                type: "text",
                value: name,
                placeholder: "Your name...",
                maxLength: 24,
                autoComplete: "off",
                autoFocus: typeof window !== "undefined" && window.innerWidth > 900,
                onChange: (event) => setName(event.target.value)
            }),
            React.createElement("div", {
                className: "dropdown",
                onKeyDown: (event) => event.key === 'Escape' && setOpen(false)
            },
                React.createElement("button", {
                    type: "button",
                    className: 'current' + (open ? ' open' : ''),
                    "aria-haspopup": "listbox",
                    "aria-expanded": open,
                    onClick: () => setOpen(!open)
                },
                    React.createElement("span", { className: chosen ? '' : 'placeholder' }, chosen ? chosen.name : 'Select preset'),
                    React.createElement("span", { className: "arrow" })
                ),
                open && React.createElement("ul", { className: "options", role: "listbox" },
                    disks_js_1.DISKS.map((disk) => React.createElement("li", { key: disk.id, role: "option", "aria-selected": disk.id === diskId },
                        React.createElement("button", { type: "button", onClick: () => choose(disk.id) }, disk.name)
                    ))
                )
            ),
            React.createElement("button", { type: "submit", className: "chip", disabled: !canEnter },
                React.createElement("span", { className: "dot filled" }),
                "START"
            )
        )
    ));
}
