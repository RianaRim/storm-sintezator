"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Ambient;
const react_1 = require("react");
const engine_js_1 = require("../audio/engine.js");
const useAnimationFrame_js_1 = __importDefault(require("../hooks/useAnimationFrame.js"));

const COUNT = 44;
function makeParticle(width, height, anywhere) {
    const butterfly = Math.random() < 0.28;
    return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 20,
        size: butterfly ? 7 + Math.random() * 7 : 3 + Math.random() * 6,
        speed: 8 + Math.random() * 22,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.5 + Math.random() * 1.2,
        butterfly,
        twinkle: Math.random() * Math.PI * 2
    };
}

function Ambient({ beat }) {
    const canvas = (0, react_1.useRef)(null);
    const glow = (0, react_1.useRef)(null);
    const particles = (0, react_1.useRef)([]);
    const pulse = (0, react_1.useRef)(0);
    const lastBeat = (0, react_1.useRef)(beat);
    const level = (0, react_1.useRef)(0);

    (0, react_1.useEffect)(() => {
        if (beat !== lastBeat.current) {
            lastBeat.current = beat;
            pulse.current = 1;
        }
    }, [beat]);

    (0, react_1.useEffect)(() => {
        function resize() {
            const element = canvas.current;
            if (!element) return;
            element.width = window.innerWidth;
            element.height = window.innerHeight;
            if (particles.current.length === 0) {
                for (let i = 0; i < COUNT; i++) {
                    particles.current.push(makeParticle(element.width, element.height, true));
                }
            }
        }
        function moveGlow(event) {
            if (glow.current) {
                glow.current.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
            }
        }
        resize();
        window.addEventListener('resize', resize);
        window.addEventListener('pointermove', moveGlow);
        return () => {
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointermove', moveGlow);
        };
    }, []);

    (0, useAnimationFrame_js_1.default)((time, delta) => {
        const element = canvas.current;
        if (!element) return;
        const context = element.getContext('2d');
        level.current += ((0, engine_js_1.getLevel)() - level.current) * Math.min(1, delta * 6);
        pulse.current = Math.max(0, pulse.current - delta * 3);
        const energy = 0.35 + level.current * 1.4 + pulse.current * 0.6;
        document.documentElement.style.setProperty('--audio-energy', energy.toFixed(3));

        context.clearRect(0, 0, element.width, element.height);
        particles.current.forEach((p, index) => {
            p.y -= p.speed * (0.6 + level.current * 3) * delta;
            p.sway += p.swaySpeed * delta;
            p.x += Math.sin(p.sway) * 14 * delta;
            if (p.y < -20) {
                particles.current[index] = makeParticle(element.width, element.height, false);
                return;
            }
            const blink = 0.55 + 0.45 * Math.sin(time * 2 + p.twinkle);
            const alpha = Math.min(1, 0.25 + energy * 0.5 * blink);
            context.save();
            context.translate(p.x, p.y);
            context.globalAlpha = alpha;
            context.shadowColor = 'rgba(124, 200, 255, 0.9)';
            context.shadowBlur = 10 + energy * 14;
            if (p.butterfly) {
                const flap = Math.abs(Math.sin(time * 9 + p.twinkle));
                context.fillStyle = '#7cc8ff';
                context.beginPath();
                context.ellipse(-p.size * 0.55 * flap, 0, p.size * 0.6 * flap + 0.5, p.size * 0.9, -0.4, 0, Math.PI * 2);
                context.ellipse(p.size * 0.55 * flap, 0, p.size * 0.6 * flap + 0.5, p.size * 0.9, 0.4, 0, Math.PI * 2);
                context.fill();
            } else {
                const r = p.size * (0.8 + pulse.current * 0.6);
                context.fillStyle = '#eef5ff';
                context.beginPath();
                context.moveTo(0, -r);
                context.quadraticCurveTo(0, 0, r, 0);
                context.quadraticCurveTo(0, 0, 0, r);
                context.quadraticCurveTo(0, 0, -r, 0);
                context.quadraticCurveTo(0, 0, 0, -r);
                context.fill();
            }
            context.restore();
        });
    });

    return (React.createElement(React.Fragment, null,
        React.createElement("canvas", { className: "Ambient", ref: canvas, "aria-hidden": "true" }),
        React.createElement("div", { className: "cursorGlow", ref: glow, "aria-hidden": "true" })));
}
