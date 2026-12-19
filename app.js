(function(){

var defs={},cache={};
defs["/App.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = App;
const react_1 = require("react");
const WelcomeScreen_jsx_1 = __importDefault(require("./components/WelcomeScreen.jsx"));
const Header_jsx_1 = __importDefault(require("./components/Header.jsx"));
const Stage_jsx_1 = __importDefault(require("./components/Stage.jsx"));
const PresetsSection_jsx_1 = __importDefault(require("./components/PresetsSection.jsx"));
const FieldsSection_jsx_1 = __importDefault(require("./components/FieldsSection.jsx"));
const OscillatorsSection_jsx_1 = __importDefault(require("./components/OscillatorsSection.jsx"));
const FilterSection_jsx_1 = __importDefault(require("./components/FilterSection.jsx"));
const EnvelopeSection_jsx_1 = __importDefault(require("./components/EnvelopeSection.jsx"));
const SequencerSection_jsx_1 = __importDefault(require("./components/SequencerSection.jsx"));
const KeyboardSection_jsx_1 = __importDefault(require("./components/KeyboardSection.jsx"));
const AnomaliesSection_jsx_1 = __importDefault(require("./components/AnomaliesSection.jsx"));
const CaseFileSection_jsx_1 = __importDefault(require("./components/CaseFileSection.jsx"));
const Background_jsx_1 = __importDefault(require("./components/Background.jsx"));
const Ambient_jsx_1 = __importDefault(require("./components/Ambient.jsx"));
const Spirit_jsx_1 = __importDefault(require("./components/Spirit.jsx"));
const disks_js_1 = require("./data/disks.js");
const spirit_js_1 = require("./data/spirit.js");
const notes_js_1 = require("./data/notes.js");
const engine_js_1 = require("./audio/engine.js");
const sequencer_js_1 = require("./audio/sequencer.js");
// Каждый пресет можно слушать в двух режимах:
//  'ready' — готовая композиция, которую можно подправлять;
//  'own'   — свой звук без мелодии: все шаги выключены, сочиняешь сам.
// У каждого режима своё состояние: настройки звука, шаги и темп. Ключ — 'id:режим'.
//  Аккомпанемент (бас, пэд, хор) в режиме 'own' по умолчанию выключен, но его можно включить.
function stateOf(disk, mode) {
    const ready = mode === 'ready';
    return {
        params: { ...disk.preset },
        steps: disk.steps.map((step) => ({ ...step, on: ready ? step.on : false })),
        bpm: disk.bpm,
        song: disk.song, // аккорды и бас (их не редактируем)
        layers: ready
            ? { ...disk.layers }
            : { bass: false, pad: false, voice: false, auto: false }
    };
}
const startStates = {};
disks_js_1.DISKS.forEach((disk) => {
    startStates[disk.id + ':ready'] = stateOf(disk, 'ready');
    startStates[disk.id + ':own'] = stateOf(disk, 'own');
});
startStates['amber:ready'] = stateOf(disks_js_1.SECRET_DISK, 'ready');
// Бумажные панели, на которых лежат блоки (как вырезанные листы на тёмном фоне).
// Числа — позиции в rem: сверху, высота.
const PAPERS = [
    { top: 11.8, height: 36.6 }, // полоса с облаками
    { top: 49.4, height: 45.2 }, // пресеты
    { top: 95.8, height: 32.6 }, // поля (погода)
    { top: 129.8, height: 40.8 }, // осцилляторы, фильтр, огибающая
    { top: 171.6, height: 32.4 }, // секвенсор
    { top: 205.4, height: 35.2 }, // клавиатура
    { top: 247.4, height: 54 } // аномалии
];
const startModes = { storm: 'ready', rain: 'ready', wind: 'ready' };
// Начальные положения пэдов: x = 0 (эффект выключен), y посередине
const startPads = {
    split: { x: 0, y: 0.5 },
    vacuum: { x: 0, y: 0.5 },
    shatter: { x: 0, y: 0.5 },
    static: { x: 0, y: 0.5 },
    tremolo: { x: 0, y: 0.4 },
    voice: { x: 0.5, y: 0.3 } // гласная «А» и лёгкое вибрато
};
// Номер уровня в поле -> название режима в звуковом движке
const RAIN_MODES = [null, 'drizzle', 'downpour', 'thunderstorm'];
const WIND_MODES = [null, 'wind', 'hurricane', 'tornado'];
// Клавиши компьютера -> MIDI-ноты, и MIDI-ноты -> буквы на клавишах (для головоломки)
const KEY_TO_MIDI = {};
const MIDI_TO_LETTER = {};
[...notes_js_1.WHITE_KEYS, ...notes_js_1.BLACK_KEYS].forEach((key) => {
    KEY_TO_MIDI[key.code] = key.midi;
    MIDI_TO_LETTER[key.midi] = key.label;
});
function App() {
    const [name, setName] = (0, react_1.useState)('');
    const [entered, setEntered] = (0, react_1.useState)(false);
    const [activeDisk, setActiveDisk] = (0, react_1.useState)('storm');
    const [modes, setModes] = (0, react_1.useState)(startModes); // у какого диска выбран режим ready/own
    const [states, setStates] = (0, react_1.useState)(startStates);
    const [bar, setBar] = (0, react_1.useState)(0); // какой такт секвенсора показан (0–3)
    const [pads, setPads] = (0, react_1.useState)(startPads);
    const [glide, setGlide] = (0, react_1.useState)(false); // true — пэды двигает автоматика, и точки едут плавно
    const [autoPressed, setAutoPressed] = (0, react_1.useState)(new Set()); // клавиши, которые «нажимает» секвенсор // положения четырёх пэдов-аномалий
    // Головоломка: какие из трёх улик уже найдены
    const [clues, setClues] = (0, react_1.useState)({ storm: false, hella: false, butterfly: false });
    const cluesRef = (0, react_1.useRef)(clues);
    const typed = (0, react_1.useRef)(''); // последние нажатые буквы на клавиатуре
    const butterflyRef = (0, react_1.useRef)(null);
    const [rainLevel, setRainLevelState] = (0, react_1.useState)(1); // 1 = DRIZZLE, как на макете
    const [windLevel, setWindLevelState] = (0, react_1.useState)(0);
    const [mix, setMix] = (0, react_1.useState)(0.68);
    const [running, setRunning] = (0, react_1.useState)(true);
    const [playingStep, setPlayingStep] = (0, react_1.useState)(-1);
    const [beat, setBeat] = (0, react_1.useState)(0); // +1 на каждый шаг секвенсора (диски пульсируют)
    const [pressed, setPressed] = (0, react_1.useState)(new Set());
    const [discharging, setDischarging] = (0, react_1.useState)(false);
    const [cloudReset, setCloudReset] = (0, react_1.useState)(0); // +1, когда выбран BOLT: облака возвращаются на место
    const [quake, setQuake] = (0, react_1.useState)(0); // +1 на каждый разряд (землетрясение в сценах)
    // Секретный диск всегда в режиме ready
    const activeMode = activeDisk === 'amber' ? 'ready' : modes[activeDisk];
    const activeKey = activeDisk + ':' + activeMode;
    const current = states[activeKey];
    // Кнопка на первом экране: включаем звук
    // Пресет, выбранный в списке на первом экране, сразу становится активным и начинает играть
    async function handleEnter(residentName, diskId) {
        await (0, engine_js_1.startAudio)(states[diskId + ':ready'].params);
        (0, engine_js_1.loadScream)('/rachel-scream.mp3'); // крик для секретной записи (грузится в фоне)
        setActiveDisk(diskId);
        setName(residentName);
        setEntered(true);
    }
    // --- Состояние -> звук. Каждый useEffect следит за своими данными ---
    (0, react_1.useEffect)(() => {
        if (entered)
            (0, engine_js_1.setParams)(current.params);
    }, [entered, current.params]);
    (0, react_1.useEffect)(() => {
        if (entered)
            (0, engine_js_1.setRainMode)(RAIN_MODES[rainLevel]);
    }, [entered, rainLevel]);
    (0, react_1.useEffect)(() => {
        if (entered)
            (0, engine_js_1.setStormMode)(WIND_MODES[windLevel]);
    }, [entered, windLevel]);
    (0, react_1.useEffect)(() => {
        if (entered)
            (0, engine_js_1.setFieldMix)(mix);
    }, [entered, mix]);
    (0, react_1.useEffect)(() => {
        if (!entered)
            return;
        // Если пэды двигает автоматика, звук тоже «доезжает» плавно (0.35), иначе почти сразу (0.05)
        Object.keys(pads).forEach((name) => (0, engine_js_1.setEffect)(name, pads[name].x, pads[name].y, glide ? 0.35 : 0.05));
    }, [entered, pads, glide]);
    // Улика 1: включён самый сильный ветер — TORNADO
    (0, react_1.useEffect)(() => {
        if (windLevel === 3)
            unlockClue('storm');
    }, [windLevel]);
    // Секвенсору нужны свежие шаги и темп — отдаём их через ref
    const sequence = (0, react_1.useRef)(current);
    sequence.current = {
        steps: current.steps,
        bpm: current.bpm,
        song: current.song,
        layers: current.layers
    };
    (0, react_1.useEffect)(() => {
        if (!entered)
            return;
        if (running) {
            (0, sequencer_js_1.startSequencer)(() => sequence.current, {
                onStep: (index) => {
                    setPlayingStep(index);
                    setBeat((value) => value + 1);
                },
                // Секвенсор «нажимает» клавиши: подсвечиваем ту, что играет.
                // Если нота не помещается на клавиатуру (C4–F5), переносим её на октаву.
                onNote: (midi, milliseconds) => {
                    let key = midi;
                    while (key < 60)
                        key += 12;
                    while (key > 77)
                        key -= 12;
                    setAutoPressed((set) => new Set(set).add(key));
                    setTimeout(() => {
                        setAutoPressed((set) => {
                            const next = new Set(set);
                            next.delete(key);
                            return next;
                        });
                    }, milliseconds);
                },
                // Эффекты сами переключаются по расписанию композиции
                onAutomation: (events) => {
                    setGlide(true);
                    setPads((all) => {
                        const next = { ...all };
                        events.forEach((event) => (next[event.pad] = { x: event.x, y: event.y }));
                        return next;
                    });
                },
                // Когда ударит крик, облака, капли и ветер «вздрагивают»
                onScream: (seconds) => {
                    setTimeout(() => setQuake((value) => value + 1), seconds * 1000);
                }
            });
        }
        else {
            (0, sequencer_js_1.stopSequencer)();
            setPlayingStep(-1);
        }
        return () => (0, sequencer_js_1.stopSequencer)();
    }, [entered, running]);
    // --- Действия ---
    // Меняем что-то в данных выбранного диска (в его текущем режиме)
    function updateDisk(changes) {
        setStates((all) => ({ ...all, [activeKey]: { ...all[activeKey], ...changes } }));
    }
    function changeSetting(key, value) {
        updateDisk({ params: { ...current.params, [key]: value } });
    }
    // mode — 'ready' или 'own'; если не указан, остаётся прежний режим диска
    function selectDisk(id, mode) {
        (0, engine_js_1.allNotesOff)(); // отпускаем зажатые ноты, чтобы они не зависли
        setPressed(new Set());
        if (mode)
            setModes((all) => ({ ...all, [id]: mode }));
        setActiveDisk(id);
        const disk = id === 'amber' ? disks_js_1.SECRET_DISK : disks_js_1.DISKS.find((item) => item.id === id);
        (0, engine_js_1.playChime)(disk.chime);
        // Каждый выбор BOLT (в том числе повторный) складывает облака в исходное положение
        if (id === 'storm')
            setCloudReset((value) => value + 1);
    }
    // Вернуть выбранный пресет в исходное состояние (для своего режима — снова пустые шаги)
    function loadVibe() {
        const disk = activeDisk === 'amber' ? disks_js_1.SECRET_DISK : disks_js_1.DISKS.find((item) => item.id === activeDisk);
        updateDisk(stateOf(disk, activeMode));
    }
    function changeLayers(layers) {
        updateDisk({ layers });
    }
    function changePad(name, value) {
        setGlide(false); // руками двигаем сразу, без плавной езды
        setPads((all) => ({ ...all, [name]: value }));
    }
    // ---------- Головоломка ----------
    // Находим улику один раз и тихо отмечаем это звуком
    function unlockClue(name) {
        if (cluesRef.current[name])
            return;
        cluesRef.current = { ...cluesRef.current, [name]: true };
        setClues(cluesRef.current);
        // Достаточно двух улик из трёх
        const count = Object.values(cluesRef.current).filter(Boolean).length;
        (0, engine_js_1.playChime)(count >= 2 ? [57, 60, 64, 69, 72] : [57, 64]);
    }
    // Улика 3: нажали на бабочку-рисунок на фоне
    function touchButterfly() {
        butterflyRef.current.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06) rotate(2deg)' }, { transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' });
        (0, engine_js_1.playChime)([84, 88, 91, 96]);
        unlockClue('butterfly');
    }
    // Найдены две улики из трёх — можно включить секретную запись
    function playSecret() {
        setRainLevelState(2);
        selectDisk('amber');
    }
    function pressNote(midi) {
        // Улика 2: слово HELLA, набранное клавишами пианино (на клавишах нарисованы буквы)
        typed.current = (typed.current + (MIDI_TO_LETTER[midi] || '')).slice(-8);
        if (typed.current.endsWith('HELLA'))
            unlockClue('hella');
        setPressed((set) => new Set(set).add(midi));
        (0, engine_js_1.noteOn)(midi, 'kbd-' + midi, 0.42);
        if (current.layers.voice)
            (0, engine_js_1.choirOn)(midi, 'kbd-' + midi); // хор подпевает
    }
    function releaseNote(midi) {
        setPressed((set) => {
            const next = new Set(set);
            next.delete(midi);
            return next;
        });
        (0, engine_js_1.noteOff)('kbd-' + midi);
        (0, engine_js_1.choirOff)('kbd-' + midi);
    }
    function discharge() {
        (0, engine_js_1.playDischarge)();
        setQuake((value) => value + 1);
        setDischarging(true);
        setTimeout(() => setDischarging(false), 600);
    }
    // Пробел и клавиши пианино. Используем event.code — работает на любой раскладке.
    // Нужные функции берём через ref, чтобы слушатель можно было повесить один раз.
    const actions = (0, react_1.useRef)({});
    actions.current = { pressNote, releaseNote, discharge };
    (0, react_1.useEffect)(() => {
        if (!entered)
            return;
        function handleKeyDown(event) {
            if (event.repeat || event.metaKey || event.ctrlKey || event.altKey)
                return;
            if (event.code === 'Space') {
                event.preventDefault();
                actions.current.discharge();
                return;
            }
            const midi = KEY_TO_MIDI[event.code];
            if (midi !== undefined) {
                event.preventDefault();
                actions.current.pressNote(midi);
            }
        }
        function handleKeyUp(event) {
            if (event.code === 'Space')
                event.preventDefault();
            const midi = KEY_TO_MIDI[event.code];
            if (midi !== undefined)
                actions.current.releaseNote(midi);
        }
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [entered]);
    if (!entered) {
        return React.createElement(WelcomeScreen_jsx_1.default, { onEnter: handleEnter });
    }
    return (React.createElement(React.Fragment, null,
        React.createElement(Background_jsx_1.default, { mono: activeDisk === 'amber' }),
        React.createElement(Ambient_jsx_1.default, { beat: beat }),
        React.createElement("main", { className: 'Synth' + (activeDisk === 'amber' ? ' amber' : '') },
            PAPERS.map((paper) => (React.createElement("div", { key: paper.top, className: "GlassPanel", style: { top: paper.top + 'rem', height: paper.height + 'rem' } }))),
            React.createElement("img", { className: "art bench", src: "/art/bench.svg", alt: "", draggable: "false" }),
            React.createElement("img", { className: "art camera", src: "/art/camera.svg", alt: "", draggable: "false" }),
            React.createElement("img", { ref: butterflyRef, className: "art butterfly", src: "/art/butterfly.svg", alt: "", draggable: "false", onClick: touchButterfly }),
            React.createElement(Header_jsx_1.default, { name: name, discharging: discharging, onDischarge: discharge }),
            React.createElement(Stage_jsx_1.default, { activeDisk: activeDisk, rainLevel: rainLevel, windLevel: windLevel, quake: quake, cloudReset: cloudReset }),
            React.createElement(PresetsSection_jsx_1.default, { activeDisk: activeDisk, modes: modes, beat: beat, onSelectDisk: selectDisk, onLoadVibe: loadVibe }),
            React.createElement(FieldsSection_jsx_1.default, { rainLevel: rainLevel, windLevel: windLevel, mix: mix, onRainChange: setRainLevelState, onWindChange: setWindLevelState, onMixChange: setMix }),
            React.createElement("div", { className: "divider" }),
            React.createElement(OscillatorsSection_jsx_1.default, { voice1: current.params.voice1, voice2: current.params.voice2, onChange: changeSetting }),
            React.createElement(FilterSection_jsx_1.default, { settings: current.params, onChange: changeSetting }),
            React.createElement(EnvelopeSection_jsx_1.default, { settings: current.params, onChange: changeSetting }),
            React.createElement(SequencerSection_jsx_1.default, { steps: current.steps, bar: bar, layers: current.layers, playingStep: playingStep, tempo: current.bpm, running: running, onBarChange: setBar, onLayersChange: changeLayers, onStepsChange: (steps) => updateDisk({ steps }), onTempoChange: (bpm) => updateDisk({ bpm: Math.round(bpm) }), onRunningChange: setRunning }),
            React.createElement(KeyboardSection_jsx_1.default, { pressed: new Set([...pressed, ...autoPressed]), onNoteOn: pressNote, onNoteOff: releaseNote }),
            React.createElement(AnomaliesSection_jsx_1.default, { pads: pads, glide: glide, onChange: changePad }),
            React.createElement(CaseFileSection_jsx_1.default, { clues: clues, playing: activeDisk === 'amber', onPlay: playSecret }),
        React.createElement(Spirit_jsx_1.default, { active: running && playingStep >= 0, mood: (0, spirit_js_1.moodFor)(activeDisk, activeMode, Math.floor(Math.max(playingStep, 0) / 8), current.bpm), progress: (Math.max(playingStep, 0) % 8) / 8, quake: quake }))));
}

};
defs["/audio/engine.js"]=function(require,module,exports,React){

"use strict";
// Звуковой движок. Это перенос звука из исходного файла storm_01_synthesizer.tsx
// на обычный Web Audio (без библиотек), чтобы всё звучало так же, как раньше.
//
// Цепочка: голоса -> общий фильтр -> компрессор -> защитный лимитер -> колонки.
// Дождь, ветер и гром идут в отдельную шину (fieldBus), а оттуда в компрессор.
Object.defineProperty(exports, "__esModule", { value: true });
exports.startAudio = startAudio;
exports.setParams = setParams;
exports.setFieldMix = setFieldMix;
exports.setEffect = setEffect;
exports.getLevel = getLevel;
exports.setChoir = setChoir;
exports.choirNote = choirNote;
exports.choirOn = choirOn;
exports.choirOff = choirOff;
exports.playBass = playBass;
exports.playPad = playPad;
exports.loadScream = loadScream;
exports.playScream = playScream;
exports.noteOn = noteOn;
exports.noteOff = noteOff;
exports.allNotesOff = allNotesOff;
exports.playChime = playChime;
exports.playDischarge = playDischarge;
exports.thunderClap = thunderClap;
exports.setRainMode = setRainMode;
exports.setStormMode = setStormMode;
let ctx = null;
let masterFilter = null;
let compressor = null;
let fieldBus = null;
let delayInput = null;
let delayWet = null;
let fogGain = null;
let noise = null; // три готовых куска шума: белый, розовый, коричневый
let fx = null; // узлы четырёх эффектов-аномалий
let duck = null; // приглушатель музыки
let analyser = null; // измеритель громкости для визуализации
const levelData = new Uint8Array(512);
let screamBus = null; // выход для крика (мимо приглушателя)
let screamBuffer = null; // записанный крик
let screamReversed = null; // тот же крик задом наперёд (нарастание перед ударом)
let shatterLevels = 0; // сколько «ступенек» в эффекте SHATTER сейчас
const voices = new Map(); // звучащие сейчас ноты
let currentParams = null;
let rain = null; // то, что играет для дождя (чтобы потом выключить)
let storm = null; // то же для ветра
function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
}
// Включаем звук. Вызывать только после клика пользователя.
async function startAudio(params) {
    if (!ctx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        ctx = new AudioContextClass();
        currentParams = params;
        // Общий фильтр низких частот (ручки CUTOFF и RESONANCE)
        masterFilter = ctx.createBiquadFilter();
        masterFilter.type = 'lowpass';
        masterFilter.frequency.setValueAtTime(params.cutoff, ctx.currentTime);
        masterFilter.Q.setValueAtTime(params.resonance, ctx.currentTime);
        // Компрессор не даёт звуку стать слишком громким
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-14, ctx.currentTime);
        compressor.knee.setValueAtTime(16, ctx.currentTime);
        compressor.ratio.setValueAtTime(5.0, ctx.currentTime);
        compressor.attack.setValueAtTime(0.005, ctx.currentTime);
        compressor.release.setValueAtTime(0.22, ctx.currentTime);
        // Шина «полей»: дождь, ветер, гром (ручка FIELD MIX)
        fieldBus = ctx.createGain();
        fieldBus.gain.setValueAtTime(0.68, ctx.currentTime);
        fieldBus.connect(compressor);
        noise = makeNoise();
        // Эхо с «плёночным» фильтром и обратной связью
        const delayNode = ctx.createDelay(1.5);
        delayNode.delayTime.setValueAtTime(0.35, ctx.currentTime);
        const delayFeedback = ctx.createGain();
        delayFeedback.gain.setValueAtTime(0.42, ctx.currentTime);
        const delayTone = ctx.createBiquadFilter();
        delayTone.type = 'lowpass';
        delayTone.frequency.setValueAtTime(2600, ctx.currentTime);
        delayWet = ctx.createGain();
        delayWet.gain.setValueAtTime(params.delay * 0.45, ctx.currentTime);
        delayNode.connect(delayTone);
        delayTone.connect(delayFeedback);
        delayFeedback.connect(delayNode);
        delayTone.connect(delayWet);
        delayWet.connect(masterFilter);
        delayInput = delayNode;
        // Постоянный «туман» — тихий розовый шум (ручка FOG MIST)
        const fogSource = ctx.createBufferSource();
        fogSource.buffer = noise.pink;
        fogSource.loop = true;
        const fogFilter = ctx.createBiquadFilter();
        fogFilter.type = 'bandpass';
        fogFilter.frequency.setValueAtTime(920, ctx.currentTime);
        fogFilter.Q.setValueAtTime(0.7, ctx.currentTime);
        fogGain = ctx.createGain();
        fogGain.gain.setValueAtTime(params.fog * 0.28, ctx.currentTime);
        fogSource.connect(fogFilter);
        fogFilter.connect(fogGain);
        fogGain.connect(masterFilter);
        fogSource.start();
        // Страховка: мягкий «потолок» в самом конце цепочки.
        // На обычной громкости он ничего не меняет, но не даёт звуку хрипеть.
        const safety = ctx.createDynamicsCompressor();
        safety.threshold.setValueAtTime(-3, ctx.currentTime);
        safety.knee.setValueAtTime(0, ctx.currentTime);
        safety.ratio.setValueAtTime(20, ctx.currentTime);
        safety.attack.setValueAtTime(0.001, ctx.currentTime);
        safety.release.setValueAtTime(0.1, ctx.currentTime);
        // Синтезатор проходит через четыре «аномалии» (см. buildEffects), и только потом в компрессор
        // Музыка идёт через «приглушатель» (duck): на время крика его громкость падает до тишины
        duck = ctx.createGain();
        masterFilter.connect(duck);
        fx = buildEffects(duck, compressor);
        buildLayers();
        buildScreamBus();
        compressor.connect(safety);
        safety.connect(ctx.destination);
        // Анализатор только «слушает» итоговый звук: по нему оживают частицы на фоне
        analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        safety.connect(analyser);
    }
    if (ctx.state === 'suspended')
        await ctx.resume();
}
// Три вида шума, записанные в буфер на 4 секунды
function makeNoise() {
    const length = ctx.sampleRate * 4;
    const whiteBuf = ctx.createBuffer(1, length, ctx.sampleRate);
    const pinkBuf = ctx.createBuffer(1, length, ctx.sampleRate);
    const brownBuf = ctx.createBuffer(1, length, ctx.sampleRate);
    const w = whiteBuf.getChannelData(0);
    const p = pinkBuf.getChannelData(0);
    const b = brownBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let lastBrown = 0;
    for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        w[i] = white * 0.55;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085;
        b6 = white * 0.115926;
        lastBrown = (lastBrown + 0.024 * white) / 1.024;
        b[i] = lastBrown * 2.5;
    }
    // Склеиваем начало и конец, чтобы при повторе не было щелчка
    const fade = 2048;
    for (let i = 0; i < fade; i++) {
        const t = i / fade;
        const tail = length - fade + i;
        w[tail] = w[tail] * (1 - t) + w[i] * t;
        p[tail] = p[tail] * (1 - t) + p[i] * t;
        b[tail] = b[tail] * (1 - t) + b[i] * t;
    }
    return { white: whiteBuf, pink: pinkBuf, brown: brownBuf };
}
// ---------- Настройки синтезатора ----------
// Сохраняем настройки (их читают новые ноты) и плавно двигаем фильтр, туман и эхо
function setParams(params) {
    currentParams = params;
    if (!ctx)
        return;
    const now = ctx.currentTime;
    masterFilter.frequency.setTargetAtTime(params.cutoff, now, 0.02);
    masterFilter.Q.setTargetAtTime(params.resonance, now, 0.02);
    fogGain.gain.setTargetAtTime(params.fog * 0.28, now, 0.04);
    delayWet.gain.setTargetAtTime(params.delay * 0.45, now, 0.04);
}
// Громкость всех «полей» (FIELD MIX)
function setFieldMix(mix) {
    if (!ctx)
        return;
    fieldBus.gain.setTargetAtTime(mix, ctx.currentTime, 0.04);
}
// ---------- Аномалии: четыре дополнительных эффекта ----------
//
// Каждая аномалия управляется «пэдом» с двумя осями: x (главная сила, 0 — выключено)
// и y (второй параметр). Порядок: SPLIT -> VACUUM -> SHATTER -> компрессор.
// STATIC — отдельный шум, который подмешивается сверху.
// Панорама, если браузер её умеет, иначе обычный gain
function makePan(value) {
    if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(value, ctx.currentTime);
        return panner;
    }
    return ctx.createGain();
}
function buildEffects(input, output) {
    const now = ctx.currentTime;
    // SPLIT (расщепление): два дрожащих «двойника» звука, разведённых влево и вправо
    const splitOut = ctx.createGain();
    input.connect(splitOut); // оригинал идёт напрямую
    const splitWet = ctx.createGain();
    splitWet.gain.setValueAtTime(0, now);
    splitWet.connect(splitOut);
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.8, now);
    const depthL = ctx.createGain();
    const depthR = ctx.createGain();
    depthL.gain.setValueAtTime(0.002, now);
    depthR.gain.setValueAtTime(-0.002, now); // правый двойник качается в противофазе
    lfo.connect(depthL);
    lfo.connect(depthR);
    lfo.start(now);
    const delayL = ctx.createDelay(0.1);
    const delayR = ctx.createDelay(0.1);
    delayL.delayTime.setValueAtTime(0.018, now);
    delayR.delayTime.setValueAtTime(0.027, now);
    depthL.connect(delayL.delayTime);
    depthR.connect(delayR.delayTime);
    const panL = makePan(-1);
    const panR = makePan(1);
    input.connect(delayL);
    input.connect(delayR);
    delayL.connect(panL);
    delayR.connect(panR);
    panL.connect(splitWet);
    panR.connect(splitWet);
    // VACUUM (вакуум): воздух «высасывает» — высокие частоты уходят, звук сжимается
    const vacFilter = ctx.createBiquadFilter();
    vacFilter.type = 'lowpass';
    vacFilter.frequency.setValueAtTime(18000, now);
    vacFilter.Q.setValueAtTime(0.7, now);
    const vacOut = ctx.createGain();
    splitOut.connect(vacFilter);
    vacFilter.connect(vacOut);
    // SHATTER (осколки): звук рассыпается на крупные «ступеньки» (как цифровое стекло)
    const shDry = ctx.createGain();
    const shWet = ctx.createGain();
    shWet.gain.setValueAtTime(0, now);
    const shaper = ctx.createWaveShaper();
    const shLow = ctx.createBiquadFilter();
    shLow.type = 'lowpass';
    shLow.frequency.setValueAtTime(6500, now);
    const shOut = ctx.createGain();
    // TREMOLO (дрожащая громкость, как у гитары с тремоло): между вакуумом и осколками
    const tremNode = ctx.createGain();
    tremNode.gain.setValueAtTime(1, now);
    const tremLfo = ctx.createOscillator();
    tremLfo.type = 'sine';
    tremLfo.frequency.setValueAtTime(4, now);
    const tremDepth = ctx.createGain();
    tremDepth.gain.setValueAtTime(0, now);
    tremLfo.connect(tremDepth);
    tremDepth.connect(tremNode.gain);
    tremLfo.start(now);
    vacOut.connect(tremNode);
    tremNode.connect(shDry);
    tremNode.connect(shaper);
    shaper.connect(shLow);
    shLow.connect(shWet);
    shDry.connect(shOut);
    shWet.connect(shOut);
    shOut.connect(output);
    // STATIC (помехи): шипение мёртвого радио, которое настраивается по частоте
    const staticSource = ctx.createBufferSource();
    staticSource.buffer = noise.white;
    staticSource.loop = true;
    const staticBand = ctx.createBiquadFilter();
    staticBand.type = 'bandpass';
    staticBand.frequency.setValueAtTime(1500, now);
    staticBand.Q.setValueAtTime(1.2, now);
    const staticGain = ctx.createGain();
    staticGain.gain.setValueAtTime(0, now);
    staticSource.connect(staticBand);
    staticBand.connect(staticGain);
    staticGain.connect(output);
    staticSource.start(now);
    return {
        splitWet, lfo, depthL, depthR,
        vacFilter, vacOut,
        tremNode, tremLfo, tremDepth,
        shDry, shWet, shaper,
        staticBand, staticGain
    };
}
// Двигаем одну аномалию: name — 'split' | 'vacuum' | 'shatter' | 'static', x и y от 0 до 1.
// Везде setTargetAtTime: значения плавно «доезжают», поэтому нет щелчков.
// glide — как медленно «доезжает» значение (в секундах-константе): автоматика двигает эффекты плавно
function setEffect(name, x, y, glide = 0.05) {
    if (!fx)
        return;
    const now = ctx.currentTime;
    const to = (param, value) => param.setTargetAtTime(value, now, glide);
    if (name === 'split') {
        to(fx.splitWet.gain, x * 0.9);
        to(fx.lfo.frequency, 0.15 * Math.pow(40, y)); // от 0.15 до 6 Гц
        const depth = 0.001 + 0.005 * x;
        to(fx.depthL.gain, depth);
        to(fx.depthR.gain, -depth);
    }
    if (name === 'vacuum') {
        to(fx.vacFilter.frequency, 18000 * Math.pow(400 / 18000, x)); // от 18 кГц до 400 Гц
        to(fx.vacFilter.Q, 0.7 + y * 5);
        to(fx.vacOut.gain, 1 - 0.25 * x);
    }
    if (name === 'shatter') {
        to(fx.shWet.gain, x);
        to(fx.shDry.gain, 1 - x * 0.6);
        // y — насколько крупные ступеньки: от 256 до 6
        const levels = Math.max(6, Math.round(Math.pow(2, 8 - 5.2 * y)));
        if (levels !== shatterLevels) {
            shatterLevels = levels;
            const size = 2048;
            const curve = new Float32Array(size);
            const half = levels / 2;
            for (let i = 0; i < size; i++) {
                const value = (i / (size - 1)) * 2 - 1;
                curve[i] = Math.round(value * half) / half;
            }
            fx.shaper.curve = curve;
        }
    }
    if (name === 'tremolo') {
        const depth = x * 0.5;
        to(fx.tremNode.gain, 1 - depth); // громкость качается от 1 вниз до 1 - 2*depth
        to(fx.tremDepth.gain, depth);
        to(fx.tremLfo.frequency, 0.6 * Math.pow(16, y)); // от 0.6 до 9.6 Гц
    }
    if (name === 'voice') {
        setChoir(x, y, glide);
    }
    if (name === 'static') {
        to(fx.staticGain.gain, x * 0.1);
        to(fx.staticBand.frequency, 400 * Math.pow(15, y)); // от 400 Гц до 6 кГц
    }
}
// Текущая громкость итогового звука от 0 (тишина) до 1 (очень громко)
function getLevel() {
    if (!analyser)
        return 0;
    analyser.getByteTimeDomainData(levelData);
    let sum = 0;
    for (let i = 0; i < levelData.length; i++) {
        const value = (levelData[i] - 128) / 128;
        sum += value * value;
    }
    return Math.min(1, Math.sqrt(sum / levelData.length) * 3.2);
}
// ---------- Слои ансамбля: бас, пэд и хор ----------
//
// Это не отдельные «инструменты на клавишах», а аккомпанемент, который играет секвенсор
// по аккордам песни: BASS (низкая линия), PAD (длинные аккорды) и VOICE (хор «ааа», поёт мелодию).
let padFilter = null; // фильтр пэда
let choirIn = null; // сюда приходят голоса хора
let choirFormants = []; // три полосовых фильтра = «рот» (гласные)
let choirVibrato = null; // громкость вибрато в центах
const choirVoices = new Map(); // ноты хора, которые держат с клавиатуры
// Частоты первых трёх формант для гласных: У, О, А, Э, И
const VOWELS = [
    [300, 870, 2240],
    [400, 800, 2600],
    [800, 1150, 2900],
    [400, 1700, 2600],
    [270, 2140, 2950]
];
function buildLayers() {
    const now = ctx.currentTime;
    // Пэд: мягкий фильтр, чтобы пила не резала слух
    padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(1100, now);
    padFilter.Q.setValueAtTime(0.8, now);
    padFilter.connect(masterFilter);
    padFilter.connect(delayInput);
    // Хор: пилообразные голоса -> три параллельных «формантных» фильтра -> выход
    choirIn = ctx.createGain();
    const choirOut = ctx.createGain();
    choirOut.gain.setValueAtTime(1.0, now);
    const q = [8, 10, 12];
    const level = [2.6, 1.9, 1.1];
    choirFormants = VOWELS[2].map((freq, index) => {
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq, now);
        filter.Q.setValueAtTime(q[index], now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(level[index], now);
        choirIn.connect(filter);
        filter.connect(gain);
        gain.connect(choirOut);
        return filter;
    });
    choirOut.connect(masterFilter);
    choirOut.connect(delayInput);
    // Вибрато: медленный LFO качает высоту каждого голоса хора
    const vibratoLfo = ctx.createOscillator();
    vibratoLfo.type = 'sine';
    vibratoLfo.frequency.setValueAtTime(5.1, now);
    choirVibrato = ctx.createGain();
    choirVibrato.gain.setValueAtTime(10, now);
    vibratoLfo.connect(choirVibrato);
    vibratoLfo.start(now);
}
// Пэд VOICE: x — гласная (0 = У ... 1 = И), y — глубина вибрато
function setChoir(x, y, glide = 0.06) {
    if (!ctx || !choirVibrato)
        return;
    const now = ctx.currentTime;
    const position = Math.min(0.9999, Math.max(0, x)) * (VOWELS.length - 1);
    const index = Math.floor(position);
    const mix = position - index; // доля следующей гласной
    choirFormants.forEach((filter, formant) => {
        const freq = VOWELS[index][formant] * (1 - mix) + VOWELS[index + 1][formant] * mix;
        filter.frequency.setTargetAtTime(freq, now, glide);
    });
    choirVibrato.gain.setTargetAtTime(y * 45, now, 0.1); // от 0 до 45 центов
}
// Один голос хора. Возвращает функцию «отпустить».
function startChoirVoice(midi, velocity, attack) {
    const now = ctx.currentTime;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(velocity, now + attack);
    env.connect(choirIn);
    const oscillators = [-7, 0, 7].map((detune) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(midiToFreq(midi), now);
        osc.detune.setValueAtTime(detune, now);
        choirVibrato.connect(osc.detune);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.33, now);
        osc.connect(gain);
        gain.connect(env);
        osc.start(now);
        return osc;
    });
    return function release(time) {
        const t = ctx.currentTime;
        env.gain.cancelScheduledValues(t);
        env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
        env.gain.exponentialRampToValueAtTime(0.0001, t + time);
        oscillators.forEach((osc) => {
            try {
                choirVibrato.disconnect(osc.detune);
            }
            catch (e) { }
            osc.stop(t + time + 0.05);
        });
    };
}
// Хор поёт ноту заданное время (для мелодии из секвенсора)
function choirNote(midi, seconds, velocity = 0.34) {
    if (!ctx || !choirIn)
        return;
    const release = startChoirVoice(midi, velocity, 0.18);
    setTimeout(() => release(0.7), seconds * 1000);
}
// Хор поёт, пока держат клавишу
function choirOn(midi, id) {
    if (!ctx || !choirIn)
        return;
    choirOff(id);
    choirVoices.set(id, startChoirVoice(midi, 0.34, 0.22));
}
function choirOff(id) {
    const release = choirVoices.get(id);
    if (!release)
        return;
    release(0.8);
    choirVoices.delete(id);
}
// Бас: синус + треугольник, мягкая атака
function playBass(midi, seconds) {
    if (!ctx)
        return;
    const now = ctx.currentTime;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.42, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.26, now + 0.35);
    env.gain.setValueAtTime(0.26, now + Math.max(0.36, seconds));
    env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 0.5);
    env.connect(masterFilter);
    ['sine', 'triangle'].forEach((type, index) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(midiToFreq(midi), now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(index === 0 ? 0.8 : 0.35, now);
        osc.connect(gain);
        gain.connect(env);
        osc.start(now);
        osc.stop(now + seconds + 0.6);
    });
}
// Одна нота пэда: две расстроенные пилы, очень медленная атака
function playPad(midi, seconds) {
    if (!ctx)
        return;
    const now = ctx.currentTime;
    const attack = Math.min(1.3, seconds * 0.4);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.05, now + attack);
    env.gain.setValueAtTime(0.05, now + Math.max(attack, seconds - 0.6));
    env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 1.4);
    env.connect(padFilter);
    [-9, 9].forEach((detune) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(midiToFreq(midi), now);
        osc.detune.setValueAtTime(detune, now);
        osc.connect(env);
        osc.start(now);
        osc.stop(now + seconds + 1.5);
    });
}
// ---------- Крик Рэйчел ----------
//
// Запись крика (очищена от шума, обрезана и выровнена по громкости) лежит в public/rachel-scream.mp3.
// В секретной композиции AMBER крик звучит не просто так, а как удар:
//  1. перед ним нарастает тот же крик, проигранный задом наперёд;
//  2. музыка резко проваливается в тишину;
//  3. сам крик (с низким «эхом-тенью» на октаву ниже и огромной реверберацией);
//  4. после него музыка медленно возвращается.
// Берём файл: в готовой странице он спрятан внутри (window.__assets), иначе качаем по адресу
async function loadBytes(url) {
    const embedded = (window.__assets || {})[url];
    if (embedded && embedded.startsWith('data:')) {
        const binary = atob(embedded.split(',')[1]);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++)
            bytes[i] = binary.charCodeAt(i);
        return bytes.buffer;
    }
    const response = await fetch(embedded || url);
    return response.arrayBuffer();
}
async function loadScream(url) {
    if (!ctx || screamBuffer)
        return;
    try {
        const decoded = await ctx.decodeAudioData(await loadBytes(url));
        screamBuffer = decoded;
        // Копия записи задом наперёд
        screamReversed = ctx.createBuffer(decoded.numberOfChannels, decoded.length, decoded.sampleRate);
        for (let channel = 0; channel < decoded.numberOfChannels; channel++) {
            const source = decoded.getChannelData(channel);
            const target = screamReversed.getChannelData(channel);
            for (let i = 0; i < source.length; i++)
                target[i] = source[source.length - 1 - i];
        }
    }
    catch (error) {
        console.warn('Failed to load scream audio', error);
    }
}
// Шина крика: сухой звук + длинная реверберация (импульс собираем из затухающего шума)
function buildScreamBus() {
    const now = ctx.currentTime;
    screamBus = ctx.createGain();
    const seconds = 5;
    const length = ctx.sampleRate * seconds;
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
        const data = impulse.getChannelData(channel);
        for (let i = 0; i < length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
        }
    }
    const reverb = ctx.createConvolver();
    reverb.buffer = impulse;
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.7, now);
    const dry = ctx.createGain();
    dry.gain.setValueAtTime(0.9, now);
    screamBus.connect(dry);
    screamBus.connect(reverb);
    reverb.connect(wet);
    dry.connect(compressor);
    wet.connect(compressor);
}
// Один проигрыш записи: rate — скорость (меньше 1 = ниже и медленнее), time — когда начать
function playBuffer(buffer, time, rate, level, destination) {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.setValueAtTime(rate, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    source.connect(gain);
    gain.connect(destination);
    source.start(time);
    return gain;
}
// lead — через сколько секунд должен прозвучать сам крик (до него нарастание и тишина)
function playScream(lead) {
    if (!ctx || !screamBuffer || !screamBus)
        return;
    const now = ctx.currentTime;
    const hit = now + lead;
    const length = screamBuffer.duration;
    // 1. Нарастание: крик задом наперёд, фильтр постепенно открывается
    const riserFilter = ctx.createBiquadFilter();
    riserFilter.type = 'lowpass';
    riserFilter.frequency.setValueAtTime(350, now);
    riserFilter.frequency.exponentialRampToValueAtTime(7000, hit);
    riserFilter.connect(screamBus);
    const riserStart = Math.max(now, hit - length);
    const riserGain = playBuffer(screamReversed, riserStart, 1, 0.0001, riserFilter);
    riserGain.gain.setValueAtTime(0.0001, riserStart);
    riserGain.gain.exponentialRampToValueAtTime(0.75, hit);
    // 2. Музыка проваливается в почти полную тишину прямо перед ударом
    duck.gain.cancelScheduledValues(now);
    duck.gain.setValueAtTime(1, now);
    duck.gain.setTargetAtTime(0.08, Math.max(now, hit - 0.35), 0.08);
    // 3. Сам крик + «тень» на октаву ниже
    playBuffer(screamBuffer, hit, 1, 0.95, screamBus);
    playBuffer(screamBuffer, hit + 0.05, 0.5, 0.35, screamBus);
    // Низкий удар под криком
    const boom = ctx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(70, hit);
    boom.frequency.exponentialRampToValueAtTime(28, hit + 1.6);
    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.0001, hit);
    boomGain.gain.linearRampToValueAtTime(0.5, hit + 0.03);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, hit + 1.8);
    boom.connect(boomGain);
    boomGain.connect(screamBus);
    boom.start(hit);
    boom.stop(hit + 1.9);
    // 4. Музыка возвращается медленно, когда крик уже стих
    duck.gain.setTargetAtTime(1, hit + length + 0.4, 1.4);
}
// ---------- Ноты ----------
// Нажали ноту. id нужен, чтобы потом отпустить именно её.
function noteOn(midi, id, velocity = 0.4) {
    if (!ctx)
        return;
    // Если с таким id уже что-то звучит — гасим
    if (voices.has(id)) {
        const previous = voices.get(id);
        try {
            previous.osc1.stop();
            previous.osc2.stop();
        }
        catch (e) { }
        voices.delete(id);
    }
    const p = currentParams;
    const now = ctx.currentTime;
    // Два осциллятора. Второй может быть выше на интервал и чуть расстроен.
    const osc1 = ctx.createOscillator();
    osc1.type = p.voice1;
    osc1.frequency.setValueAtTime(midiToFreq(midi), now);
    const osc2 = ctx.createOscillator();
    osc2.type = p.voice2;
    osc2.frequency.setValueAtTime(midiToFreq(midi + (p.interval || 0)), now);
    osc2.detune.setValueAtTime(p.detune || 0, now);
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();
    gain1.gain.setValueAtTime(0.65, now);
    gain2.gain.setValueAtTime(0.65, now);
    // Огибающая: attack -> decay -> sustain
    const envelope = ctx.createGain();
    const attackEnd = now + Math.max(0.005, p.attack);
    const decayEnd = attackEnd + Math.max(0.02, p.decay);
    const sustainLevel = Math.max(0.001, velocity * p.sustain);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.linearRampToValueAtTime(velocity, attackEnd);
    envelope.gain.exponentialRampToValueAtTime(sustainLevel, decayEnd);
    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(envelope);
    gain2.connect(envelope);
    envelope.connect(masterFilter);
    envelope.connect(delayInput);
    osc1.start(now);
    osc2.start(now);
    voices.set(id, { osc1, osc2, envelope });
}
// Отпустили ноту: звук плавно затихает за время release
function noteOff(id) {
    const voice = voices.get(id);
    if (!ctx || !voice)
        return;
    const now = ctx.currentTime;
    const release = Math.max(0.05, currentParams.release);
    try {
        voice.envelope.gain.cancelScheduledValues(now);
        voice.envelope.gain.setValueAtTime(Math.max(0.0001, voice.envelope.gain.value), now);
        voice.envelope.gain.exponentialRampToValueAtTime(0.0001, now + release);
        voice.osc1.stop(now + release + 0.03);
        voice.osc2.stop(now + release + 0.03);
    }
    catch (e) { }
    voices.delete(id);
}
// Отпустить все ноты (при смене диска)
function allNotesOff() {
    Array.from(voices.keys()).forEach(noteOff);
}
// Короткий «звон» из четырёх нот при выборе диска
function playChime(notes) {
    notes.forEach((midi, index) => {
        const id = 'chime-' + midi + '-' + index + '-' + Date.now();
        setTimeout(() => {
            noteOn(midi, id, 0.2);
            setTimeout(() => noteOff(id), 240);
        }, index * 55);
    });
}
// Аккорд разряда (кнопка DISCHARGE // SPACE)
function playDischarge() {
    ;
    [48, 55, 60, 63, 67].forEach((midi) => {
        const id = 'discharge-' + midi + '-' + Date.now();
        noteOn(midi, id, 0.25);
        setTimeout(() => noteOff(id), 480);
    });
}
// ---------- Гром ----------
function thunderClap() {
    if (!ctx || !noise)
        return;
    const now = ctx.currentTime;
    // Короткий электрический треск
    const crackSource = ctx.createBufferSource();
    crackSource.buffer = noise.white;
    crackSource.loop = true;
    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = 'bandpass';
    crackFilter.frequency.setValueAtTime(1950, now);
    crackFilter.Q.setValueAtTime(1.4, now);
    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.0001, now);
    crackGain.gain.linearRampToValueAtTime(0.32, now + 0.006);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    crackSource.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(fieldBus);
    crackSource.start(now);
    crackSource.stop(now + 0.075);
    // Раскатистый гул
    const start = now + 0.07 + Math.random() * 0.12;
    const duration = 3.1 + Math.random() * 1.1;
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = noise.brown;
    rumbleSource.loop = true;
    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.setValueAtTime(440, start);
    rumbleFilter.frequency.exponentialRampToValueAtTime(145, start + 0.55);
    rumbleFilter.frequency.exponentialRampToValueAtTime(64, start + duration);
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.0001, start);
    rumbleGain.gain.linearRampToValueAtTime(0.95, start + 0.09);
    rumbleGain.gain.exponentialRampToValueAtTime(0.34, start + 0.58);
    rumbleGain.gain.linearRampToValueAtTime(0.72, start + 0.88);
    rumbleGain.gain.exponentialRampToValueAtTime(0.22, start + 1.65);
    rumbleGain.gain.linearRampToValueAtTime(0.42, start + 1.95);
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(fieldBus);
    rumbleSource.start(start);
    rumbleSource.stop(start + duration + 0.05);
}
// ---------- Дождь: 'drizzle', 'downpour', 'thunderstorm' или null ----------
function stopEngine(engine) {
    if (!engine)
        return;
    engine.cancelled = true;
    engine.intervals.forEach(clearInterval);
    engine.timeouts.forEach(clearTimeout);
    engine.sources.forEach((source) => {
        try {
            source.stop();
            source.disconnect();
        }
        catch (e) { }
    });
    try {
        engine.bus.disconnect();
    }
    catch (e) { }
}
function setRainMode(mode) {
    if (!ctx)
        return;
    stopEngine(rain);
    rain = null;
    if (!mode)
        return;
    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(1.0, now + 0.35);
    bus.connect(fieldBus);
    const engine = { cancelled: false, sources: [], intervals: [], timeouts: [], bus };
    // Одна капля: короткий «пинг» синусоиды в случайном месте стереопанорамы
    function dropletPing(minFreq, maxFreq, amount, decay) {
        if (engine.cancelled)
            return;
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const f = minFreq + Math.random() * (maxFreq - minFreq);
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.32, t + decay * 0.7);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amount, t + 0.0025);
        g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
        osc.connect(g);
        if (typeof ctx.createStereoPanner === 'function') {
            const pan = ctx.createStereoPanner();
            pan.pan.setValueAtTime((Math.random() - 0.5) * 1.4, t);
            g.connect(pan);
            pan.connect(bus);
        }
        else {
            g.connect(bus);
        }
        osc.start(t);
        osc.stop(t + decay + 0.01);
    }
    if (mode === 'drizzle') {
        const mist = ctx.createBufferSource();
        mist.buffer = noise.pink;
        mist.loop = true;
        const highpass = ctx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.setValueAtTime(2100, now);
        const band = ctx.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.setValueAtTime(4600, now);
        band.Q.setValueAtTime(0.65, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.34, now);
        mist.connect(highpass);
        highpass.connect(band);
        band.connect(gain);
        gain.connect(bus);
        mist.start(now);
        engine.sources.push(mist);
        engine.intervals.push(setInterval(() => {
            dropletPing(1950, 4100, 0.028 + Math.random() * 0.02, 0.032);
        }, 160));
    }
    else {
        // downpour и thunderstorm: плотная «простыня» дождя + низкий гул
        const sheet = ctx.createBufferSource();
        sheet.buffer = noise.pink;
        sheet.loop = true;
        const sheetBand = ctx.createBiquadFilter();
        sheetBand.type = 'bandpass';
        sheetBand.frequency.setValueAtTime(1650, now);
        sheetBand.Q.setValueAtTime(0.42, now);
        const sheetGain = ctx.createGain();
        sheetGain.gain.setValueAtTime(mode === 'thunderstorm' ? 0.68 : 0.62, now);
        sheet.connect(sheetBand);
        sheetBand.connect(sheetGain);
        sheetGain.connect(bus);
        sheet.start(now);
        engine.sources.push(sheet);
        const body = ctx.createBufferSource();
        body.buffer = noise.brown;
        body.loop = true;
        const bodyLowpass = ctx.createBiquadFilter();
        bodyLowpass.type = 'lowpass';
        bodyLowpass.frequency.setValueAtTime(510, now);
        const bodyGain = ctx.createGain();
        bodyGain.gain.setValueAtTime(mode === 'thunderstorm' ? 0.56 : 0.45, now);
        body.connect(bodyLowpass);
        bodyLowpass.connect(bodyGain);
        bodyGain.connect(bus);
        body.start(now);
        engine.sources.push(body);
        engine.intervals.push(setInterval(() => {
            dropletPing(950, 3400, 0.032 + Math.random() * 0.024, 0.026);
        }, 48));
        if (mode === 'thunderstorm') {
            engine.timeouts.push(setTimeout(() => {
                if (!engine.cancelled)
                    thunderClap();
            }, 260));
            engine.intervals.push(setInterval(() => {
                if (!engine.cancelled)
                    thunderClap();
            }, 6400));
        }
    }
    rain = engine;
}
// ---------- Ветер: 'wind', 'hurricane', 'tornado' или null ----------
function setStormMode(mode) {
    if (!ctx)
        return;
    stopEngine(storm);
    storm = null;
    if (!mode)
        return;
    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(1.0, now + 0.45);
    bus.connect(fieldBus);
    const engine = { cancelled: false, sources: [], intervals: [], timeouts: [], bus };
    // Полоса шума + медленный LFO, который «качает» частоту фильтра — получается свист ветра
    function noiseBand(buffer, freq, q, lfoSpeed, lfoDepth, level, output) {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq, now);
        filter.Q.setValueAtTime(q, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(level, now);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(output || bus);
        source.start(now);
        engine.sources.push(source);
        if (lfoSpeed) {
            const lfo = ctx.createOscillator();
            lfo.type = 'sine';
            lfo.frequency.setValueAtTime(lfoSpeed, now);
            const depth = ctx.createGain();
            depth.gain.setValueAtTime(lfoDepth, now);
            lfo.connect(depth);
            depth.connect(filter.frequency);
            lfo.start(now);
            engine.sources.push(lfo);
        }
        return gain;
    }
    // Низкий гул (фильтр низких частот)
    function rumble(freq, level) {
        const source = ctx.createBufferSource();
        source.buffer = noise.brown;
        source.loop = true;
        const lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(freq, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(level, now);
        source.connect(lowpass);
        lowpass.connect(gain);
        gain.connect(bus);
        source.start(now);
        engine.sources.push(source);
    }
    if (mode === 'hurricane') {
        noiseBand(noise.brown, 175, 1.7, 0.15, 85, 0.88);
        noiseBand(noise.pink, 480, 3.6, 0.24, 210, 0.36);
    }
    else if (mode === 'tornado') {
        // Вихрь ещё и «летает» из уха в ухо
        let output = bus;
        if (typeof ctx.createStereoPanner === 'function') {
            const panner = ctx.createStereoPanner();
            const panLfo = ctx.createOscillator();
            panLfo.type = 'sine';
            panLfo.frequency.setValueAtTime(0.54, now);
            const panDepth = ctx.createGain();
            panDepth.gain.setValueAtTime(0.85, now);
            panLfo.connect(panDepth);
            panDepth.connect(panner.pan);
            panner.connect(bus);
            panLfo.start(now);
            engine.sources.push(panLfo);
            output = panner;
        }
        noiseBand(noise.pink, 460, 7.4, 0.48, 195, 0.62, output);
        rumble(170, 0.66);
    }
    else {
        // 'wind' — сильный ветер
        noiseBand(noise.pink, 620, 7.8, 0.18, 265, 0.44);
        noiseBand(noise.pink, 410, 0.95, 0, 0, 0.46);
    }
    storm = engine;
}

};
defs["/audio/sequencer.js"]=function(require,module,exports,React){

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startSequencer = startSequencer;
exports.stopSequencer = stopSequencer;
const engine_js_1 = require("./engine.js");
// Секвенсор на 4 такта по 8 шагов (32 шага), каждый шаг — «восьмая» доля.
// Кроме мелодии он играет аккомпанемент из песни: бас, пэд и хор (если слои включены),
// сам переключает эффекты по расписанию композиции (автоматика) и, в секретной
// композиции, готовит удар с криком.
// Длина шага считается из темпа на каждом шаге заново,
// поэтому ручка TEMPO меняет скорость плавно, без перезапуска.
let timer = null;
let stepIndex = 0;
let loops = 0; // сколько раз песня уже прошла по кругу
// read() возвращает свежие { steps, bpm, song, layers }.
// handlers: onStep(индекс шага), onNote(midi, мс) — сыграна нота мелодии,
// onAutomation(события) — надо подвинуть эффекты, onScream(секунд) — скоро прозвучит крик.
function startSequencer(read, handlers) {
    stopSequencer();
    stepIndex = 0;
    loops = 0;
    function tick() {
        const { steps, bpm, song, layers } = read();
        const stepMs = (60 / bpm / 2) * 1000;
        const stepSeconds = stepMs / 1000;
        const bar = Math.floor(stepIndex / 8); // номер такта 0–3
        const position = stepIndex % 8; // номер шага внутри такта 0–7
        handlers.onStep(stepIndex);
        // Мелодия
        const step = steps[stepIndex];
        if (step && step.on) {
            const id = 'seq-' + stepIndex + '-' + Date.now();
            (0, engine_js_1.noteOn)(step.midi, id, 0.36);
            setTimeout(() => (0, engine_js_1.noteOff)(id), stepMs * 0.68);
            handlers.onNote(step.midi, stepMs * 0.68);
            // Хор поёт ту же мелодию, но дольше
            if (layers.voice)
                (0, engine_js_1.choirNote)(step.midi, stepSeconds * 1.8);
        }
        // Бас играет по своей линии на этот такт
        if (layers.bass) {
            const bassMidi = song.bass[bar][position];
            if (bassMidi)
                (0, engine_js_1.playBass)(bassMidi, stepSeconds * 3.4);
        }
        // Пэд берёт аккорд такта в начале такта и держит его весь такт
        if (layers.pad && position === 0) {
            song.chords[bar].forEach((midi) => (0, engine_js_1.playPad)(midi, stepSeconds * 8));
        }
        // Автоматика: эффекты сами переключаются в нужных местах композиции
        if (layers.auto && song.automation) {
            const events = song.automation.filter((event) => event.step === stepIndex);
            if (events.length > 0)
                handlers.onAutomation(events);
        }
        // Крик: готовим его заранее, чтобы он ударил ровно на стыке круга
        if (song.scream && stepIndex === song.scream.step && loops % song.scream.every === song.scream.every - 1) {
            const lead = stepSeconds * (32 - stepIndex);
            (0, engine_js_1.playScream)(lead);
            handlers.onScream(lead);
        }
        stepIndex = (stepIndex + 1) % 32;
        if (stepIndex === 0)
            loops++;
        timer = setTimeout(tick, stepMs);
    }
    tick();
}
function stopSequencer() {
    clearTimeout(timer);
    timer = null;
}

};
defs["/components/Ambient.jsx"]=function(require,module,exports,React){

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

};
defs["/components/AnomaliesSection.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AnomaliesSection;
const react_1 = require("react");
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
require("../stylesheets/Anomalies.css");
// Шесть пэдов: четыре эффекта под тему тревожной бури, тремоло и управление голосом хора (VOICE).
// В каждом пэде двигаем точку: слева направо — главная сила эффекта (слева эффекта нет),
// снизу вверх — второй параметр. Двойной клик возвращает точку на место.
// home — куда возвращает двойной клик; readout — что показать в углу (по умолчанию числа x / y)
const VOWEL_NAMES = ['OO', 'OH', 'AH', 'EH', 'EE'];
const PADS = [
    { key: 'split', name: 'SPLIT', xLabel: 'SPREAD', yLabel: 'RATE', home: { x: 0, y: 0.5 } },
    { key: 'vacuum', name: 'VACUUM', xLabel: 'SUCTION', yLabel: 'PRESSURE', home: { x: 0, y: 0.5 } },
    { key: 'shatter', name: 'SHATTER', xLabel: 'CRUSH', yLabel: 'SHARDS', home: { x: 0, y: 0.5 } },
    { key: 'static', name: 'STATIC', xLabel: 'NOISE', yLabel: 'TUNE', home: { x: 0, y: 0.5 } },
    { key: 'tremolo', name: 'TREMOLO', xLabel: 'DEPTH', yLabel: 'RATE', home: { x: 0, y: 0.4 } },
    {
        key: 'voice',
        name: 'VOICE',
        xLabel: 'VOWEL  OO OH AH EH EE',
        yLabel: 'VIBRATO',
        home: { x: 0.5, y: 0.3 },
        // Управление голосом хора: по горизонтали меняется гласная, по вертикали — вибрато
        readout: (value) => 'VOWEL ' + VOWEL_NAMES[Math.round(value.x * 4)]
    }
];
function AnomaliesSection({ pads, glide, onChange }) {
    return (React.createElement("section", { className: "AnomaliesSection" },
        React.createElement(Heading_jsx_1.default, { text: "ANOMALIES", fade: 2 }),
        React.createElement("div", { className: "pads" }, PADS.map((pad) => (React.createElement(XYPad, { key: pad.key, definition: pad, value: pads[pad.key], glide: glide, onChange: (value) => onChange(pad.key, value) }))))));
}
function XYPad({ definition, value, glide, onChange }) {
    const dragging = (0, react_1.useRef)(false);
    const clamp = (number) => Math.min(1, Math.max(0, number));
    // По положению мыши внутри квадрата считаем x и y от 0 до 1
    function move(event) {
        const box = event.currentTarget.getBoundingClientRect();
        onChange({
            x: clamp((event.clientX - box.left) / box.width),
            y: clamp(1 - (event.clientY - box.top) / box.height)
        });
    }
    function handlePointerDown(event) {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragging.current = true;
        move(event);
    }
    function handlePointerMove(event) {
        if (dragging.current)
            move(event);
    }
    function handlePointerUp() {
        dragging.current = false;
    }
    // Стрелки на клавиатуре двигают точку по сетке
    function handleKeyDown(event) {
        const step = 0.05;
        const keys = {
            ArrowLeft: { x: value.x - step, y: value.y },
            ArrowRight: { x: value.x + step, y: value.y },
            ArrowUp: { x: value.x, y: value.y + step },
            ArrowDown: { x: value.x, y: value.y - step }
        };
        if (keys[event.key]) {
            event.preventDefault();
            onChange({ x: clamp(keys[event.key].x), y: clamp(keys[event.key].y) });
        }
    }
    // Точка не вылезает за края пэда: оставляем по 1.4rem запаса
    const left = `calc(1.4rem + ${value.x} * (100% - 2.8rem))`;
    const top = `calc(1.4rem + ${1 - value.y} * (100% - 2.8rem))`;
    return (React.createElement("div", { className: 'pad' + (glide ? ' glide' : ''), tabIndex: 0, "aria-label": definition.name, onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onPointerCancel: handlePointerUp, onDoubleClick: () => onChange(definition.home), onKeyDown: handleKeyDown },
        React.createElement("span", { className: "line horizontal", style: { top } }),
        React.createElement("span", { className: "line vertical", style: { left } }),
        React.createElement("span", { className: "dot", style: { left, top } }),
        React.createElement("span", { className: "name" }, definition.name),
        React.createElement("span", { className: "readout" }, definition.readout
            ? definition.readout(value)
            : value.x.toFixed(2) + ' / ' + value.y.toFixed(2)),
        React.createElement("span", { className: "axis x" },
            definition.xLabel,
            " \u2192"),
        React.createElement("span", { className: "axis y" },
            definition.yLabel,
            " \u2192")));
}

};
defs["/components/Background.jsx"]=function(require,module,exports,React){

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

};
defs["/components/CaseFileSection.jsx"]=function(require,module,exports,React){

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
                    React.createElement("div", { className: "tapeSub" }, "Reel: AMBER // 60 BPM \u00B7 A minor")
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
};
defs["/components/Disk.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Disk;
const react_1 = require("react");
const ToggleButton_jsx_1 = __importDefault(require("./ToggleButton.jsx"));
require("../stylesheets/Disk.css");
// Один диск = один синтезатор.
// Контурный и залитый диски лежат друг на друге. Выбрали диск — контур
// растворяется, а залитый диск с текстурой проявляется и начинает крутиться.
// Под названием две кнопки режима: READY (готовая композиция) и OWN (своя, с чистого листа).
// 1 единица SVG = 0.0254rem; так внешнее кольцо получается ~21rem как на макете
const UNIT = 0.0254;
const BOX = 24; // сторона квадрата, в котором лежит диск, в rem
// Раскладываем картинку так, чтобы центр её внешнего кольца попал в центр квадрата
function place(image) {
    return {
        width: image.width * UNIT + 'rem',
        height: image.height * UNIT + 'rem',
        left: BOX / 2 - image.centerX * UNIT + 'rem',
        top: BOX / 2 - image.centerY * UNIT + 'rem'
    };
}
function Disk({ disk, active, mode, beat, onSelect }) {
    const pulseRef = (0, react_1.useRef)(null);
    // На каждый бит секвенсора выбранный диск «вздрагивает»: чуть увеличивается и возвращается
    (0, react_1.useEffect)(() => {
        if (!active || beat === 0)
            return;
        pulseRef.current.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    }, [beat]);
    return (React.createElement("div", { className: 'Disk' + (active ? ' active' : '') },
        React.createElement("button", { type: "button", className: "face", onClick: () => onSelect(disk.id), "aria-pressed": active },
            React.createElement("span", { className: "pulse", ref: pulseRef },
                React.createElement("span", { className: "spinner" },
                    React.createElement("img", { className: "outline", src: disk.outline.file, alt: "", draggable: "false", style: place(disk.outline) }),
                    React.createElement("img", { className: "filled", src: disk.filled.file, alt: "", draggable: "false", style: place(disk.filled) }))),
            React.createElement("span", { className: "name" },
                disk.name,
                React.createElement("img", { className: "scribble", src: "/scribble.svg", alt: "", draggable: "false" }))),
        React.createElement("div", { className: "modes" },
            React.createElement(ToggleButton_jsx_1.default, { active: active && mode === 'ready', onClick: () => onSelect(disk.id, 'ready') }, "READY"),
            React.createElement(ToggleButton_jsx_1.default, { active: active && mode === 'own', onClick: () => onSelect(disk.id, 'own') }, "OWN"))));
}

};
defs["/components/EnvelopeSection.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = EnvelopeSection;
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const Knob_jsx_1 = __importDefault(require("./Knob.jsx"));
// Огибающая: как звук нарастает (attack), спадает (decay),
// держится (sustain) и затихает (release).
const KNOBS = ['attack', 'decay', 'sustain', 'release'];
function EnvelopeSection({ settings, onChange }) {
    return (React.createElement("section", { className: "EnvelopeSection" },
        React.createElement(Heading_jsx_1.default, { text: "ENVELOPE", fade: 2 }),
        React.createElement("div", { className: "knobs" }, KNOBS.map((name) => (React.createElement(Knob_jsx_1.default, { key: name, paramName: name, value: settings[name], onChange: (value) => onChange(name, value) }))))));
}

};
defs["/components/FieldsSection.jsx"]=function(require,module,exports,React){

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

};
defs["/components/FilterSection.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = FilterSection;
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const Knob_jsx_1 = __importDefault(require("./Knob.jsx"));
// Фильтр (cutoff, resonance) и два эффекта (fog mist = реверб, delay = эхо).
const KNOBS = ['cutoff', 'resonance', 'fog', 'delay'];
function FilterSection({ settings, onChange }) {
    return (React.createElement("section", { className: "FilterSection" },
        React.createElement(Heading_jsx_1.default, { text: "FILTER", fade: 2 }),
        React.createElement("div", { className: "knobs" }, KNOBS.map((name) => (React.createElement(Knob_jsx_1.default, { key: name, paramName: name, value: settings[name], onChange: (value) => onChange(name, value) }))))));
}

};
defs["/components/Header.jsx"]=function(require,module,exports,React){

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

};
defs["/components/Heading.jsx"]=function(require,module,exports,React){

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Heading;
require("../stylesheets/Heading.css");
// Заголовок шрифтом B-McE. Последние буквы «уходят в туман»:
// чем ближе к концу слова, тем сильнее размытие.
// fade — сколько последних букв размыть, softness — насколько сильно (1 — как у заголовков
// инструментов, меньше — мягче).
function Heading({ text, fade = 2, softness = 1, className = '' }) {
    const letters = text.split('');
    const firstBlurred = letters.length - fade;
    return (React.createElement("h2", { className: 'Heading ' + className }, letters.map((letter, index) => {
        const step = index - firstBlurred + 1; // 1, 2, 3 ... у размытых букв
        if (step <= 0) {
            return React.createElement("span", { key: index }, letter);
        }
        // blur растёт с каждой буквой, opacity чуть падает
        const style = {
            filter: `blur(${step * 1.2 * softness}px)`,
            opacity: 1 - step * 0.12 * softness
        };
        return (React.createElement("span", { key: index, style: style }, letter));
    })));
}

};
defs["/components/KeyboardSection.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = KeyboardSection;
require("../stylesheets/Keyboard.css");
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const ToggleButton_jsx_1 = __importDefault(require("./ToggleButton.jsx"));
const notes_js_1 = require("../data/notes.js");
// Клавиатура: 11 белых и 7 чёрных клавиш.
// pressed — набор MIDI-номеров нот, которые зажаты сейчас (с мыши или с клавиатуры компьютера).
function KeyboardSection({ pressed, onNoteOn, onNoteOff }) {
    const keyProps = (midi) => ({
        active: pressed.has(midi),
        onPointerDown: (event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            onNoteOn(midi);
        },
        onPointerUp: () => onNoteOff(midi),
        onPointerCancel: () => onNoteOff(midi)
    });
    return (React.createElement("section", { className: "KeyboardSection" },
        React.createElement(Heading_jsx_1.default, { text: "KEYBOARD", fade: 2 }),
        React.createElement("div", { className: "keys" },
            notes_js_1.WHITE_KEYS.map((key) => (React.createElement(ToggleButton_jsx_1.default, { key: key.code, className: "white", ...keyProps(key.midi) },
                React.createElement("span", { className: "letter" }, key.label),
                React.createElement("span", { className: "noteName" }, key.note)))),
            notes_js_1.BLACK_KEYS.map((key) => (React.createElement(ToggleButton_jsx_1.default, { key: key.code, className: "black", style: { left: ((key.after + 1) / notes_js_1.WHITE_KEYS.length) * 100 + '%' }, ...keyProps(key.midi) },
                React.createElement("span", { className: "letter" }, key.label)))))));
}

};
defs["/components/Knob.jsx"]=function(require,module,exports,React){

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Knob;
const react_1 = require("react");
const params_js_1 = require("../data/params.js");
require("../stylesheets/Knob.css");
// Ручка собрана из четырёх SVG макета: дуга-значение, дорожка, кольцо и стрелка.
// Все четыре лежат в общей рамке 1808 × 1437 — как в файле «индикатор.svg».
const FRAME = { width: 1808, height: 1437 };
// Центр кольца (откуда считаем дугу) и точка, вокруг которой вращается стрелка
const RING_CENTER = { x: 928, y: 780 };
const NEEDLE_PIVOT = { x: 974, y: 825 };
// В файле стрелка нарисована под углом ~46° от вертикали
const NEEDLE_REST_ANGLE = 46;
// Стрелка ходит от -135° до +135°
const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
// Дуга закрашивается от начала до угла стрелки (+ небольшой запас)
const ARC_START = -180;
// Строим «сектор» (клин от центра) — им обрезаем тёмную дугу до нужного угла
function arcClip(angle) {
    const points = [];
    const arcWidth = 1808;
    const arcHeight = 1225;
    // центр сектора в процентах от размера файла дуги
    const cx = RING_CENTER.x;
    const cy = RING_CENTER.y;
    points.push(`${(cx / arcWidth) * 100}% ${(cy / arcHeight) * 100}%`);
    const radius = 2000; // заведомо больше дуги
    for (let a = ARC_START; a <= angle; a += 5) {
        const radians = (a * Math.PI) / 180;
        const x = cx + radius * Math.sin(radians);
        const y = cy - radius * Math.cos(radians);
        points.push(`${(x / arcWidth) * 100}% ${(y / arcHeight) * 100}%`);
    }
    // последняя точка — ровно на нужном угле
    const radians = (angle * Math.PI) / 180;
    const x = cx + radius * Math.sin(radians);
    const y = cy - radius * Math.cos(radians);
    points.push(`${(x / arcWidth) * 100}% ${(y / arcHeight) * 100}%`);
    return `polygon(${points.join(', ')})`;
}
// paramName — ключ из PARAMS. value — настоящее значение (например 5400).
// onChange получает новое настоящее значение.
function Knob({ paramName, value, onChange, size = 'big' }) {
    const param = params_js_1.PARAMS[paramName];
    const dragRef = (0, react_1.useRef)(null);
    const normal = Math.min(1, Math.max(0, (0, params_js_1.toNormal)(param, value)));
    const needleAngle = MIN_ANGLE + normal * (MAX_ANGLE - MIN_ANGLE);
    const arcAngle = Math.min(175, needleAngle + 15);
    function setNormal(newNormal) {
        const clamped = Math.min(1, Math.max(0, newNormal));
        onChange((0, params_js_1.fromNormal)(param, clamped));
    }
    // Тянем ручку мышью или пальцем: вверх — больше, вниз — меньше
    function handlePointerDown(event) {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { startY: event.clientY, startNormal: normal };
    }
    function handlePointerMove(event) {
        if (!dragRef.current)
            return;
        const distance = dragRef.current.startY - event.clientY;
        // 200 пикселей движения = полный оборот от 0 до 1
        setNormal(dragRef.current.startNormal + distance / 200);
    }
    function handlePointerUp() {
        dragRef.current = null;
    }
    // Колесо мыши и стрелки на клавиатуре
    function handleWheel(event) {
        setNormal(normal - event.deltaY * 0.0005);
    }
    function handleKeyDown(event) {
        if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
            event.preventDefault();
            setNormal(normal + 0.02);
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
            event.preventDefault();
            setNormal(normal - 0.02);
        }
    }
    // Положение файла внутри рамки, в процентах
    const place = (x, y, width, height) => ({
        left: (x / FRAME.width) * 100 + '%',
        top: (y / FRAME.height) * 100 + '%',
        width: (width / FRAME.width) * 100 + '%',
        height: (height / FRAME.height) * 100 + '%'
    });
    const needleStyle = {
        ...place(899, 366, 552, 539),
        // точка вращения — в процентах от самой стрелки
        transformOrigin: `${((NEEDLE_PIVOT.x - 899) / 552) * 100}% ${((NEEDLE_PIVOT.y - 366) / 539) * 100}%`,
        transform: `rotate(${needleAngle - NEEDLE_REST_ANGLE}deg)`
    };
    return (React.createElement("div", { className: 'Knob ' + size },
        React.createElement("div", { className: "label" }, param.label),
        React.createElement("div", { className: "dial", tabIndex: 0, role: "slider", "aria-label": param.label, "aria-valuemin": param.min, "aria-valuemax": param.max, "aria-valuenow": value, onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onPointerCancel: handlePointerUp, onWheel: handleWheel, onKeyDown: handleKeyDown },
            React.createElement("img", { className: "piece", src: "/knob-track.svg", alt: "", draggable: "false", style: place(0, 0, 1808, 1225) }),
            React.createElement("img", { className: "piece", src: "/knob-arc.svg", alt: "", draggable: "false", style: { ...place(0, 0, 1808, 1225), clipPath: arcClip(arcAngle) } }),
            React.createElement("img", { className: "piece", src: "/knob-ring.svg", alt: "", draggable: "false", style: place(262, 125, 1333, 1312) }),
            React.createElement("img", { className: "piece needle", src: "/knob-needle.svg", alt: "", draggable: "false", style: needleStyle })),
        React.createElement("div", { className: "value" }, param.format(value))));
}

};
defs["/components/OscillatorsSection.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = OscillatorsSection;
const Heading_jsx_1 = __importDefault(require("./Heading.jsx"));
const ToggleButton_jsx_1 = __importDefault(require("./ToggleButton.jsx"));
// Два голоса, у каждого своя форма волны: sine, triangle, sawtooth, square.
const WAVES = [
    { label: 'SIN', type: 'sine' },
    { label: 'TRI', type: 'triangle' },
    { label: 'SAW', type: 'sawtooth' },
    { label: 'SQR', type: 'square' }
];
function OscillatorsSection({ voice1, voice2, onChange }) {
    const voices = [
        { key: 'voice1', title: 'VOICE 1', value: voice1 },
        { key: 'voice2', title: 'VOICE 2', value: voice2 }
    ];
    return (React.createElement("section", { className: "OscillatorsSection" },
        React.createElement(Heading_jsx_1.default, { text: "OSCILLATORS", fade: 2 }),
        voices.map((voice) => (React.createElement("div", { className: "voice", key: voice.key },
            React.createElement("div", { className: "label" }, voice.title),
            React.createElement("div", { className: "buttons" }, WAVES.map((wave) => (React.createElement(ToggleButton_jsx_1.default, { key: wave.type, active: voice.value === wave.type, onClick: () => onChange(voice.key, wave.type) }, wave.label)))))))));
}

};
defs["/components/PresetsSection.jsx"]=function(require,module,exports,React){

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

};
defs["/components/RainDrops.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RainDrops;
const react_1 = require("react");
const layouts_js_1 = require("../data/layouts.js");
const useAnimationFrame_js_1 = __importDefault(require("../hooks/useAnimationFrame.js"));
const StormClouds_jsx_1 = require("./StormClouds.jsx");
// Дождь занимает всю высоту полосы; капли падают до синей линии
const SCALE = StormClouds_jsx_1.STAGE_HEIGHT / layouts_js_1.drops.height;
const OFFSET_X = (StormClouds_jsx_1.STAGE_WIDTH - layouts_js_1.drops.width * SCALE) / 2;
const START = layouts_js_1.drops.items.map((drop, index) => {
    const width = drop.w * SCALE;
    const height = drop.h * SCALE;
    const x = OFFSET_X + drop.x * SCALE;
    const y = drop.y * SCALE;
    return {
        file: drop.file,
        x,
        width,
        height,
        // Сколько пути капля уже прошла (от 0 до 1), чтобы вначале всё лежало как на макете
        phase: (y + height) / StormClouds_jsx_1.STAGE_HEIGHT,
        // У каждой капли своя скорость, чтобы они падали «попеременно», а не строем
        variation: 0.8 + ((index * 37) % 10) / 25
    };
});
// Сколько секунд капля летит от верха до линии: слабый дождь, ливень, гроза
const FALL_TIME = [4, 4, 2.2, 1.2];
// level 0 (ничего не выбрано) считаем слабым дождём
function RainDrops({ level, quake }) {
    const elements = (0, react_1.useRef)([]);
    const phases = (0, react_1.useRef)(START.map((drop) => drop.phase));
    const shift = (0, react_1.useRef)(START.map(() => 0)); // на сколько капли «разбрелись» вбок
    const shake = (0, react_1.useRef)(0); // сила землетрясения (от 1 до 0)
    const lastQuake = (0, react_1.useRef)(quake);
    // Разряд: капли дрожат, подпрыгивают и разбредаются в стороны
    (0, react_1.useEffect)(() => {
        if (quake === lastQuake.current)
            return;
        lastQuake.current = quake;
        shake.current = 1;
        shift.current = shift.current.map((value) => Math.max(-90, Math.min(90, value + (Math.random() - 0.5) * 50)));
    }, [quake]);
    (0, useAnimationFrame_js_1.default)((time, delta) => {
        const seconds = FALL_TIME[level];
        shake.current = Math.max(0, shake.current - delta / 0.9);
        START.forEach((drop, index) => {
            const element = elements.current[index];
            if (!element)
                return;
            // Двигаем каплю вперёд по пути. Дошла до линии — начинает заново сверху.
            phases.current[index] += (delta / seconds) * drop.variation;
            if (phases.current[index] > 1)
                phases.current[index] -= 1;
            const phase = phases.current[index];
            // Во время землетрясения капли подпрыгивают и дрожат
            const hop = Math.sin(shake.current * Math.PI) * 14;
            const y = -drop.height + phase * StormClouds_jsx_1.STAGE_HEIGHT - hop;
            // Капли наклонены, поэтому летят чуть влево
            const x = drop.x - phase * 50 + shift.current[index] + Math.sin(time * 70 + index) * shake.current * 3;
            // Проявляются сверху и растворяются у линии
            const fadeIn = Math.min(1, phase / 0.1);
            const fadeOut = Math.min(1, (1 - phase) / 0.2);
            element.style.left = (x / StormClouds_jsx_1.STAGE_WIDTH) * 100 + '%';
            element.style.top = (y / StormClouds_jsx_1.STAGE_HEIGHT) * 100 + '%';
            element.style.opacity = Math.min(fadeIn, fadeOut);
        });
    });
    return (React.createElement("div", { className: "scene" }, START.map((drop, index) => (React.createElement("img", { key: drop.file, ref: (element) => (elements.current[index] = element), className: "drop", src: '/drops/' + drop.file, alt: "", draggable: "false", style: {
            opacity: 0,
            left: (drop.x / StormClouds_jsx_1.STAGE_WIDTH) * 100 + '%',
            width: (drop.width / StormClouds_jsx_1.STAGE_WIDTH) * 100 + '%'
        } })))));
}

};
defs["/components/SequencerSection.jsx"]=function(require,module,exports,React){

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

};
defs["/components/Spirit.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Spirit;
const react_1 = require("react");
const spirit_js_1 = require("../data/spirit.js");
const useAnimationFrame_js_1 = __importDefault(require("../hooks/useAnimationFrame.js"));

const POSE_NAMES = Object.keys(spirit_js_1.POSES);
const FIRE_POSES = ['burn', 'burnrun', 'dissolve', 'ash'];
const AMBER_MOODS = ['burn', 'burnrun', 'dissolve', 'ash'];
const AIRBORNE_POSES = new Set([
    'gallop_gather', 'gallop', 'leap', 'jump_land',
    'sprint_low', 'whirl', 'charge', 'burnrun', 'dissolve', 'ash'
]);

// Лёгкий естественный подъём корпуса по фазам цикла (в px холста)
const FRAME_BOB = {
    walk_contact: 0,
    walk: 1.4,
    walk_pass: 2.5,
    gallop_push: 0,
    gallop_gather: 11,
    gallop: 20,
    leap: 24,
    sprint_low: 15,
    burn: 0,
    burnrun: 14,
    dissolve: 8,
    ash: 4
};

// Лёгкий наклон корпуса под фазу галопа/спринта (градусы)
const FRAME_TILT = {
    gallop_push: -2.2,
    gallop_gather: 2.0,
    gallop: -3.0,
    leap: 0,
    sprint_low: 1.5
};

function measureLedges(synthEl) {
    if (!synthEl) return [];
    const base = synthEl.getBoundingClientRect();
    const scale = base.width / 1420 || 1;
    const nodes = synthEl.querySelectorAll('.GlassPanel, .Stage');
    const ledges = [];
    nodes.forEach((node) => {
        const r = node.getBoundingClientRect();
        const isStage = node.classList.contains('Stage');
        const top = ((isStage ? r.bottom : r.top) - base.top) / scale;
        const left = (r.left - base.left) / scale + 85;
        const right = (r.right - base.left) / scale - 85;
        if (right > left + 160) {
            ledges.push({ left, right, top });
        }
    });
    return ledges;
}

function pickPausePose(mood, isAmber) {
    if (isAmber) return mood;
    const r = Math.random();
    if (mood === 'rage') {
        if (r < 0.45) return 'charge';
        if (r < 0.78) return 'rear';
        return 'stand';
    }
    if (mood === 'swift') {
        if (r < 0.55) return 'stand';
        return 'walk2';
    }
    // calm: чаще спокойная стойка и взгляд на зрителя, иногда отдых с закрытыми глазами
    if (r < 0.45) return 'stand';
    if (r < 0.80) return 'walk2';
    return 'look';
}

function Spirit({ active, mood, progress, quake }) {
    const root = (0, react_1.useRef)(null);
    const images = (0, react_1.useRef)({});
    const ledgesRef = (0, react_1.useRef)([]);
    const latest = (0, react_1.useRef)({ active, mood, progress });
    latest.current = { active, mood, progress };

    const state = (0, react_1.useRef)({
        x: 360,
        y: 475,
        dir: 1,
        mode: 'walk',
        timer: 1.8,
        strideDist: 0,
        pose: 'stand',
        pausePose: 'stand',
        opacity: 0,
        hop: 0,
        turnTimer: 0,
        jumpFromX: 360,
        jumpFromY: 475,
        jumpToX: 680,
        jumpToY: 494,
        jumpT: 0,
        jumpDuration: 0.82,
        landSquash: 0
    });

    const lastQuake = (0, react_1.useRef)(quake);

    (0, react_1.useEffect)(() => {
        const update = () => {
            const synthEl = root.current ? root.current.parentElement : null;
            ledgesRef.current = measureLedges(synthEl);
            if (ledgesRef.current.length > 0 && state.current.y === 475) {
                const first = ledgesRef.current[0];
                state.current.x = (first.left + first.right) / 2;
                state.current.y = first.top;
            }
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    (0, react_1.useEffect)(() => {
        if (quake === lastQuake.current) return;
        lastQuake.current = quake;
        state.current.hop = 1;
    }, [quake]);

    function startTurn(newDir, moodName, isAmber) {
        const s = state.current;
        if (s.dir === newDir) return;
        s.dir = newDir;
        if (!isAmber && (moodName === 'swift' || moodName === 'rage')) {
            s.mode = 'turn';
            s.turnTimer = 0.36;
        } else if (!isAmber && moodName === 'calm') {
            s.mode = 'look';
            s.pausePose = Math.random() < 0.55 ? 'walk2' : 'stand';
            s.timer = 0.9 + Math.random() * 0.7;
        }
    }

    function startJump(ledges) {
        if (!ledges.length) return;
        const s = state.current;
        const synthEl = root.current ? root.current.parentElement : null;
        const base = synthEl ? synthEl.getBoundingClientRect() : { top: 0, width: 1420 };
        const scale = base.width / 1420 || 1;
        const viewTop = -base.top / scale;
        const viewBottom = viewTop + window.innerHeight / scale;

        const visible = ledges.filter((l) => l.top >= viewTop + 85 && l.top <= viewBottom - 35);
        const pool = visible.length > 0 ? visible : ledges;
        const target = pool[Math.floor(Math.random() * pool.length)];

        const targetX = target.left + 85 + Math.random() * Math.max(40, target.right - target.left - 170);
        s.mode = 'jump';
        s.jumpFromX = s.x;
        s.jumpFromY = s.y;
        s.jumpToX = targetX;
        s.jumpToY = target.top;
        s.jumpT = 0;
        const dist = Math.hypot(s.jumpToX - s.jumpFromX, s.jumpToY - s.jumpFromY);
        s.jumpDuration = Math.min(1.08, Math.max(0.62, dist / 610));
        s.dir = s.jumpToX >= s.jumpFromX ? 1 : -1;
    }

    (0, useAnimationFrame_js_1.default)((time, delta) => {
        const s = state.current;
        const { active, mood, progress } = latest.current;
        const settings = spirit_js_1.MOODS[mood] || spirit_js_1.MOODS.calm;
        const isAmber = AMBER_MOODS.includes(mood);
        const el = root.current;
        if (!el) return;

        const goalOpacity = active ? 1 : 0;
        s.opacity += (goalOpacity - s.opacity) * Math.min(1, delta * 3);
        s.hop = Math.max(0, s.hop - delta / 0.72);
        s.landSquash = Math.max(0, s.landSquash - delta * 4.5);

        const fade = settings.fade ? 1 - progress * 0.85 : 1;
        if (s.opacity < 0.01) {
            el.style.opacity = 0;
            return;
        }

        const ledges = ledgesRef.current;
        let renderX = s.x;
        let renderY = s.y;
        let tilt = 0;
        let pose = isAmber ? mood : 'stand';
        let airborne = false;

        if (s.mode === 'jump') {
            s.jumpT += delta / s.jumpDuration;
            if (s.jumpT >= 1) {
                s.x = s.jumpToX;
                s.y = s.jumpToY;
                renderX = s.x;
                renderY = s.y;
                s.landSquash = 1;
                if (isAmber) {
                    s.mode = 'walk';
                    s.timer = 1.6 + Math.random() * 1.4;
                } else if (Math.random() < (mood === 'calm' ? 0.55 : 0.25)) {
                    s.mode = 'look';
                    s.pausePose = pickPausePose(mood, false);
                    s.timer = mood === 'calm' ? (1.4 + Math.random() * 1.8) : (0.7 + Math.random() * 0.6);
                } else {
                    s.mode = 'walk';
                    s.timer = 2.0 + Math.random() * 2.4;
                }
                airborne = false;
            } else {
                const t = s.jumpT;
                const arcHeight = 92 + Math.abs(s.jumpToY - s.jumpFromY) * 0.25;
                renderX = s.jumpFromX + (s.jumpToX - s.jumpFromX) * t;
                renderY = s.jumpFromY + (s.jumpToY - s.jumpFromY) * t - 4 * arcHeight * t * (1 - t);
                if (isAmber) {
                    pose = mood === 'burn' ? 'burnrun' : mood;
                    tilt = (t - 0.5) * 14;
                    airborne = true;
                } else if (t < 0.18) {
                    pose = 'jump_takeoff';
                    tilt = -3;
                    airborne = t > 0.08;
                } else if (t < 0.42) {
                    pose = 'gallop';
                    tilt = -4;
                    airborne = true;
                } else if (t < 0.72) {
                    pose = 'leap';
                    tilt = 0;
                    airborne = true;
                } else {
                    pose = 'jump_land';
                    tilt = 3;
                    airborne = t < 0.94;
                }
            }
        } else if (s.mode === 'turn') {
            s.turnTimer -= delta;
            pose = isAmber ? mood : 'whirl';
            renderY = s.y - Math.sin((1 - Math.max(0, s.turnTimer) / 0.36) * Math.PI) * 12;
            airborne = true;
            if (s.turnTimer <= 0) {
                s.mode = 'walk';
                s.timer = 1.6 + Math.random() * 2.2;
            }
        } else if (s.mode === 'look') {
            s.timer -= delta;
            pose = isAmber ? mood : (s.pausePose || 'stand');
            if (pose === 'charge') {
                renderY = s.y - 6;
            }
            airborne = pose === 'charge';
            if (s.timer <= 0) {
                if (!isAmber && Math.random() < (mood === 'rage' ? 0.55 : 0.45)) {
                    startJump(ledges);
                } else {
                    s.mode = 'walk';
                    s.timer = mood === 'calm' ? (2.8 + Math.random() * 3.0) : (2.0 + Math.random() * 2.4);
                    if (Math.random() < 0.38) {
                        startTurn(-s.dir, mood, isAmber);
                    }
                }
            }
        } else {
            const speedPx = (isAmber
                ? (mood === 'burn' ? 0 : 48 + settings.speed * 260)
                : (58 + settings.speed * 390)) * delta;
            s.x += s.dir * speedPx;
            s.strideDist += speedPx;
            s.timer -= delta;

            const currentLedge = ledges.find((l) => Math.abs(l.top - s.y) < 18) || { left: 180, right: 1240, top: s.y };

            if (s.x <= currentLedge.left + 35) {
                s.x = currentLedge.left + 35;
                if (!isAmber && mood === 'rage' && Math.random() < 0.45) {
                    s.dir = 1;
                    s.mode = 'look';
                    s.pausePose = 'rear';
                    s.timer = 0.65;
                } else if (!isAmber && Math.random() < 0.60) {
                    startJump(ledges);
                } else {
                    startTurn(1, mood, isAmber);
                }
            } else if (s.x >= currentLedge.right - 35) {
                s.x = currentLedge.right - 35;
                if (!isAmber && mood === 'rage' && Math.random() < 0.45) {
                    s.dir = -1;
                    s.mode = 'look';
                    s.pausePose = 'rear';
                    s.timer = 0.65;
                } else if (!isAmber && Math.random() < 0.60) {
                    startJump(ledges);
                } else {
                    startTurn(-1, mood, isAmber);
                }
            } else if (s.timer <= 0) {
                if (isAmber) {
                    s.timer = 2.0 + Math.random() * 1.5;
                } else if (Math.random() < 0.42) {
                    startJump(ledges);
                } else if (mood === 'rage' && Math.random() < 0.35) {
                    startTurn(-s.dir, mood, false);
                } else {
                    s.mode = 'look';
                    s.pausePose = pickPausePose(mood, false);
                    s.timer = mood === 'calm' ? (1.8 + Math.random() * 2.4) : (0.75 + Math.random() * 0.7);
                }
            }

            if (isAmber) {
                pose = mood;
            } else {
                const walkSet = settings.poses;
                const stride = settings.stride || 24;
                const stepFrame = Math.floor(s.strideDist / stride) % walkSet.length;
                pose = walkSet[stepFrame];
            }
            const bob = FRAME_BOB[pose] || 0;
            renderX = s.x;
            renderY = s.y - bob;
            tilt = FRAME_TILT[pose] || 0;
            airborne = AIRBORNE_POSES.has(pose);
        }

        if (s.hop > 0) {
            renderY -= Math.sin(s.hop * Math.PI) * 34;
            pose = isAmber ? (mood === 'ash' ? 'ash' : mood === 'dissolve' ? 'dissolve' : 'burn') : 'rear';
            tilt = 0;
            airborne = true;
        }

        el.classList.toggle('airborne', airborne);

        if (pose !== s.pose) {
            s.pose = pose;
            POSE_NAMES.forEach((name) => {
                const img = images.current[name];
                if (img) img.style.opacity = name === pose ? 1 : 0;
            });
        }

        const jitterX = settings.shake * (Math.random() - 0.5) * 3.5;
        const flicker = settings.flicker ? 0.86 + Math.random() * 0.14 : 1;
        const sx = s.dir * (1 + s.landSquash * 0.07);
        const sy = 1 - s.landSquash * 0.07;

        const remX = (renderX + jitterX) / 10;
        const remY = renderY / 10;
        const shadowRem = ((spirit_js_1.POSES[pose] && spirit_js_1.POSES[pose].width) || 0.36) * 44;

        el.style.opacity = s.opacity * fade * flicker;
        el.style.setProperty('--sw', shadowRem + 'rem');
        el.style.transform = `translate(${remX}rem, ${remY}rem) scale(${sx}, ${sy}) rotate(${tilt}deg)`;
    });

    return (React.createElement("div", { className: "Spirit", ref: root, "aria-hidden": "true" },
        React.createElement("div", { className: "shadow" }),
        POSE_NAMES.map((name) => {
            const meta = spirit_js_1.POSES[name] || { width: 0.36, y: 0 };
            return React.createElement("img", {
                key: name,
                ref: (el) => (images.current[name] = el),
                className: 'pose' + (FIRE_POSES.includes(name) ? ' fire' : ''),
                src: '/deer/' + name + '.webp',
                alt: "",
                draggable: "false",
                style: {
                    opacity: 0,
                    width: (meta.width * 64) + 'rem',
                    bottom: -(meta.y || 0) + 'rem'
                }
            });
        })));
}
};
defs["/components/Stage.jsx"]=function(require,module,exports,React){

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

};
defs["/components/StormClouds.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.STAGE_HEIGHT = exports.STAGE_WIDTH = void 0;
exports.default = StormClouds;
const react_1 = require("react");
const layouts_js_1 = require("../data/layouts.js");
const useAnimationFrame_js_1 = __importDefault(require("../hooks/useAnimationFrame.js"));
// Размер полосы в «единицах макета» (1 единица = 1 пиксель макета шириной 1420)
exports.STAGE_WIDTH = 1149;
exports.STAGE_HEIGHT = 350;
// Облака стоят кучей шириной 770 единиц и лежат на синей линии (низ полосы)
const SCALE = 770 / layouts_js_1.clouds.width;
const OFFSET_X = (exports.STAGE_WIDTH - layouts_js_1.clouds.width * SCALE) / 2;
const OFFSET_Y = exports.STAGE_HEIGHT - layouts_js_1.clouds.height * SCALE;
// Какие из рисунков «зернистые» (с размытой текстурой), а какие чистые контурные
const GRAINY = ['cloud-11.svg', 'cloud-2.svg', 'cloud-5.svg', 'cloud-6.svg', 'cloud-9.svg'];
// Все рисунки облаков с размерами и стартовой позицией (левый верхний угол)
const START = layouts_js_1.clouds.items.map((cloud) => ({
    file: cloud.file,
    grainy: GRAINY.includes(cloud.file),
    x: OFFSET_X + cloud.x * SCALE,
    y: OFFSET_Y + cloud.y * SCALE,
    width: cloud.w * SCALE,
    height: cloud.h * SCALE
}));
// level: 0 — штиль, 1 и 2 — облака покачиваются сильнее, 3 — сильный шторм и вихрь
const SWAY_SIZE = [0, 2, 4, 6];
const SWAY_SPEED = [0, 0.6, 0.9, 1.2];
const GRAVITY = 900; // как быстро падает облако (единиц в секунду за секунду)
function StormClouds({ level, quake, cloudReset }) {
    // «Место» каждого облака: какой рисунок на нём сейчас (img), где центр (cx, cy)
    // и летит ли оно вниз (falling). Рисунки могут меняться местами, поэтому
    // отдельно храним номер рисунка и отдельно — положение.
    const slots = (0, react_1.useRef)(START.map((cloud, index) => ({
        img: index,
        cx: cloud.x + cloud.width / 2,
        cy: cloud.y + cloud.height / 2,
        vx: 0,
        vy: 0,
        falling: false,
        returning: false, // едет ли облако обратно на своё исходное место
        cooldown: 0 // пауза, в течение которой облако не меняется рисунком
    })));
    const elements = (0, react_1.useRef)([]);
    const vortex = (0, react_1.useRef)(0); // 0 — обычное состояние, 1 — полный вихрь
    const angle = (0, react_1.useRef)(0); // на какой угол уже провернулся вихрь
    const dragging = (0, react_1.useRef)(null); // какое облако тащим
    const topLayer = (0, react_1.useRef)(1); // чтобы поднимать тащимое облако поверх остальных
    const shake = (0, react_1.useRef)(0); // сила землетрясения (от 1 до 0)
    const lastQuake = (0, react_1.useRef)(quake);
    const lastReset = (0, react_1.useRef)(cloudReset);
    // Номер облака, которое сейчас тащат (-1, если никакое)
    function draggedIndex() {
        return dragging.current ? dragging.current.index : -1;
    }
    // Разряд: облака подпрыгивают со страху и разбредаются в стороны
    (0, react_1.useEffect)(() => {
        if (quake === lastQuake.current)
            return;
        lastQuake.current = quake;
        shake.current = 1;
        slots.current.forEach((slot) => {
            slot.returning = false;
            slot.falling = true;
            slot.vy = -(170 + Math.random() * 130);
            slot.vx = (Math.random() - 0.5) * 260;
        });
    }, [quake]);
    // Выбрали BOLT: облака плавно возвращаются на исходные места,
    // каждое со своим первоначальным рисунком. После этого их снова можно таскать.
    (0, react_1.useEffect)(() => {
        if (cloudReset === lastReset.current)
            return;
        lastReset.current = cloudReset;
        dragging.current = null;
        slots.current.forEach((slot, index) => {
            slot.img = index;
            slot.falling = false;
            slot.returning = true;
            slot.vx = 0;
            slot.vy = 0;
            slot.cooldown = 0;
            showImage(index);
        });
    }, [cloudReset]);
    (0, useAnimationFrame_js_1.default)((time, delta) => {
        // Вихрь плавно включается и выключается
        const goal = level === 3 ? 1 : 0;
        vortex.current += (goal - vortex.current) * Math.min(1, delta * 1.5);
        angle.current += delta * 0.9 * vortex.current;
        shake.current = Math.max(0, shake.current - delta / 0.9);
        slots.current.forEach((slot, index) => {
            const element = elements.current[index];
            if (!element)
                return;
            const cloud = START[slot.img];
            slot.cooldown = Math.max(0, slot.cooldown - delta);
            // --- Возвращение на исходное место ---
            if (slot.returning && draggedIndex() !== index) {
                const homeX = cloud.x + cloud.width / 2;
                const homeY = cloud.y + cloud.height / 2;
                const ease = Math.min(1, delta * 6);
                slot.cx += (homeX - slot.cx) * ease;
                slot.cy += (homeY - slot.cy) * ease;
                if (Math.abs(homeX - slot.cx) < 1 && Math.abs(homeY - slot.cy) < 1) {
                    slot.cx = homeX;
                    slot.cy = homeY;
                    slot.returning = false;
                }
            }
            // --- Гравитация: отпущенное облако падает на синюю линию ---
            if (slot.falling && vortex.current < 0.05 && draggedIndex() !== index) {
                slot.vy += GRAVITY * delta;
                slot.cy += slot.vy * delta;
                slot.cx += slot.vx * delta;
                slot.vx *= 1 - Math.min(1, delta * 1.5); // боковое движение затухает
                const floor = exports.STAGE_HEIGHT + cloud.height * 0.08 - cloud.height / 2;
                if (slot.cy >= floor) {
                    slot.cy = floor;
                    if (Math.abs(slot.vy) > 70) {
                        slot.vy *= -0.28; // небольшой отскок
                    }
                    else {
                        slot.vy = 0;
                        slot.falling = false; // улеглось
                    }
                }
            }
            slot.cx = clamp(slot.cx, cloud.width / 2, exports.STAGE_WIDTH - cloud.width / 2);
            slot.cy = clamp(slot.cy, cloud.height / 2, 99999);
            // --- Где рисуем облако ---
            let x = slot.cx;
            let y = slot.cy;
            // Покачивание: чем сильнее шторм, тем сильнее качает
            x += Math.sin(time * SWAY_SPEED[level] + index * 1.7) * SWAY_SIZE[level] * 1.5;
            y += Math.cos(time * SWAY_SPEED[level] * 0.8 + index * 2.3) * SWAY_SIZE[level];
            // Дрожь во время землетрясения
            x += Math.sin(time * 70 + index * 3) * shake.current * 4;
            // Вихрь: поворачиваем положение облака вокруг центра полосы.
            // Считаем в «нормированных» координатах (от -1 до 1), поэтому
            // облака двигаются по эллипсам и не вылетают за полосу.
            if (vortex.current > 0.001) {
                const nx = (x - exports.STAGE_WIDTH / 2) / (exports.STAGE_WIDTH / 2);
                const ny = (y - exports.STAGE_HEIGHT / 2) / (exports.STAGE_HEIGHT / 2);
                const radius = Math.min(1, Math.hypot(nx, ny));
                // Те, что ближе к центру, крутятся быстрее — как настоящая воронка
                const turn = angle.current * (1.6 - radius);
                const rx = nx * Math.cos(turn) - ny * Math.sin(turn);
                const ry = nx * Math.sin(turn) + ny * Math.cos(turn);
                const swirlX = exports.STAGE_WIDTH / 2 + rx * (exports.STAGE_WIDTH / 2) * 0.8;
                const swirlY = exports.STAGE_HEIGHT / 2 + ry * (exports.STAGE_HEIGHT / 2) * 0.7;
                x += (swirlX - x) * vortex.current;
                y += (swirlY - y) * vortex.current;
            }
            const left = clamp(x - cloud.width / 2, 0, exports.STAGE_WIDTH - cloud.width);
            const top = clamp(y - cloud.height / 2, 0, exports.STAGE_HEIGHT * 1.2);
            element.style.left = (left / exports.STAGE_WIDTH) * 100 + '%';
            element.style.top = (top / exports.STAGE_HEIGHT) * 100 + '%';
        });
        swapGrainWhenTouching();
    });
    // Когда движущееся облако (его тащат или оно падает) касается другого облака,
    // они меняются зернистостью: «зернистое» становится чистым и наоборот.
    // Меняются сами рисунки; положение каждого облака остаётся на месте.
    function swapGrainWhenTouching() {
        const list = slots.current;
        for (let i = 0; i < list.length; i++) {
            for (let j = i + 1; j < list.length; j++) {
                const a = list[i];
                const b = list[j];
                const moving = a.falling || b.falling || draggedIndex() === i || draggedIndex() === j;
                if (!moving || a.cooldown > 0 || b.cooldown > 0)
                    continue;
                const first = START[a.img];
                const second = START[b.img];
                if (first.grainy === second.grainy)
                    continue; // одинаковые — менять нечего
                const touching = Math.abs(a.cx - b.cx) < (first.width + second.width) * 0.3 &&
                    Math.abs(a.cy - b.cy) < (first.height + second.height) * 0.3;
                if (touching) {
                    const keep = a.img;
                    a.img = b.img;
                    b.img = keep;
                    a.cooldown = 1.5;
                    b.cooldown = 1.5;
                    showImage(i);
                    showImage(j);
                }
            }
        }
    }
    // Подставляем в элемент рисунок, который сейчас закреплён за местом
    function showImage(index) {
        const element = elements.current[index];
        const cloud = START[slots.current[index].img];
        element.setAttribute('src', '/clouds/' + cloud.file);
        element.style.width = (cloud.width / exports.STAGE_WIDTH) * 100 + '%';
    }
    function handlePointerDown(event, index) {
        // Пока крутится вихрь, облака не ловятся
        if (vortex.current > 0.05)
            return;
        const slot = slots.current[index];
        const stage = event.currentTarget.parentElement.getBoundingClientRect();
        const unit = stage.width / exports.STAGE_WIDTH; // сколько пикселей экрана в одной единице макета
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.style.zIndex = ++topLayer.current;
        slot.falling = false;
        slot.returning = false;
        slot.vy = 0;
        dragging.current = {
            index,
            unit,
            stageLeft: stage.left,
            stageTop: stage.top,
            // где внутри облака мы за него взялись
            grabX: (event.clientX - stage.left) / unit - slot.cx,
            grabY: (event.clientY - stage.top) / unit - slot.cy
        };
    }
    function handlePointerMove(event) {
        const drag = dragging.current;
        if (!drag)
            return;
        const slot = slots.current[drag.index];
        const cloud = START[slot.img];
        slot.cx = clamp((event.clientX - drag.stageLeft) / drag.unit - drag.grabX, cloud.width / 2, exports.STAGE_WIDTH - cloud.width / 2);
        slot.cy = clamp((event.clientY - drag.stageTop) / drag.unit - drag.grabY, cloud.height / 2, exports.STAGE_HEIGHT + cloud.height * 0.08 - cloud.height / 2);
    }
    // Отпустили облако — оно не «приклеивается», а падает вниз под действием гравитации
    function handlePointerUp() {
        const drag = dragging.current;
        dragging.current = null;
        if (!drag)
            return;
        const slot = slots.current[drag.index];
        slot.falling = true;
        slot.vy = 0;
        slot.vx = 0;
    }
    return (React.createElement("div", { className: "scene" }, START.map((cloud, index) => (React.createElement("img", { key: cloud.file, ref: (element) => (elements.current[index] = element), className: "cloud", src: '/clouds/' + cloud.file, alt: "", draggable: "false", style: {
            left: (cloud.x / exports.STAGE_WIDTH) * 100 + '%',
            top: (cloud.y / exports.STAGE_HEIGHT) * 100 + '%',
            width: (cloud.width / exports.STAGE_WIDTH) * 100 + '%'
        }, onPointerDown: (event) => handlePointerDown(event, index), onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onPointerCancel: handlePointerUp })))));
}
function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

};
defs["/components/ToggleButton.jsx"]=function(require,module,exports,React){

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

};
defs["/components/WelcomeScreen.jsx"]=function(require,module,exports,React){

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
                autoFocus: true,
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
};
defs["/components/WindGusts.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = WindGusts;
const react_1 = require("react");
const layouts_js_1 = require("../data/layouts.js");
const useAnimationFrame_js_1 = __importDefault(require("../hooks/useAnimationFrame.js"));
const StormClouds_jsx_1 = require("./StormClouds.jsx");
// Порывы ветра почти во всю ширину полосы, по высоте — посередине
const SCALE = 1100 / layouts_js_1.gusts.width;
const OFFSET_X = (StormClouds_jsx_1.STAGE_WIDTH - layouts_js_1.gusts.width * SCALE) / 2;
const OFFSET_Y = (StormClouds_jsx_1.STAGE_HEIGHT - layouts_js_1.gusts.height * SCALE) / 2;
const START = layouts_js_1.gusts.items.map((gust, index) => {
    const width = gust.w * SCALE;
    const x = OFFSET_X + gust.x * SCALE;
    return {
        file: gust.file,
        y: OFFSET_Y + gust.y * SCALE,
        width,
        height: gust.h * SCALE,
        // Сколько пути порыв уже пролетел слева направо (от 0 до 1)
        phase: (x + width) / (StormClouds_jsx_1.STAGE_WIDTH + width),
        variation: 0.8 + ((index * 53) % 10) / 25
    };
});
// Сколько секунд порыв летит через всю полосу: ветер, ураган, торнадо.
// Уровень 0 считаем слабым ветром.
const CROSS_TIME = [14, 14, 8, 4.5];
function WindGusts({ level, quake }) {
    const elements = (0, react_1.useRef)([]);
    const phases = (0, react_1.useRef)(START.map((gust) => gust.phase));
    const shift = (0, react_1.useRef)(START.map(() => 0)); // на сколько порывы «разбрелись» по высоте
    const shake = (0, react_1.useRef)(0); // сила землетрясения (от 1 до 0)
    const lastQuake = (0, react_1.useRef)(quake);
    // Разряд: порывы вздрагивают, подпрыгивают и расходятся
    (0, react_1.useEffect)(() => {
        if (quake === lastQuake.current)
            return;
        lastQuake.current = quake;
        shake.current = 1;
        shift.current = shift.current.map((value) => Math.max(-40, Math.min(40, value + (Math.random() - 0.5) * 30)));
        phases.current = phases.current.map((phase) => (phase + (Math.random() - 0.5) * 0.08 + 1) % 1);
    }, [quake]);
    (0, useAnimationFrame_js_1.default)((time, delta) => {
        shake.current = Math.max(0, shake.current - delta / 0.9);
        START.forEach((gust, index) => {
            const element = elements.current[index];
            if (!element)
                return;
            phases.current[index] += (delta / CROSS_TIME[level]) * gust.variation;
            if (phases.current[index] > 1)
                phases.current[index] -= 1;
            const phase = phases.current[index];
            const x = -gust.width + phase * (StormClouds_jsx_1.STAGE_WIDTH + gust.width);
            // Чем сильнее ветер, тем сильнее порывы «дрожат» вверх-вниз
            const hop = Math.sin(shake.current * Math.PI) * 12;
            const y = gust.y +
                shift.current[index] -
                hop +
                Math.sin(time * 1.5 + index * 2) * 3 * level +
                Math.sin(time * 70 + index) * shake.current * 3;
            const fadeIn = Math.min(1, phase / 0.15);
            const fadeOut = Math.min(1, (1 - phase) / 0.15);
            element.style.left = (x / StormClouds_jsx_1.STAGE_WIDTH) * 100 + '%';
            element.style.top = (y / StormClouds_jsx_1.STAGE_HEIGHT) * 100 + '%';
            element.style.opacity = Math.min(fadeIn, fadeOut);
        });
    });
    return (React.createElement("div", { className: "scene" }, START.map((gust, index) => (React.createElement("img", { key: gust.file, ref: (element) => (elements.current[index] = element), className: "gust", src: '/wind/' + gust.file, alt: "", draggable: "false", style: { opacity: 0, width: (gust.width / StormClouds_jsx_1.STAGE_WIDTH) * 100 + '%' } })))));
}

};
defs["/data/disks.js"]=function(require,module,exports,React){

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SECRET_DISK = exports.DISKS = void 0;
const notes_js_1 = require("./notes.js");
// Три диска = три синтезатора. Звуки, мелодии (steps) и темп (bpm)
// взяты из исходного файла storm_01_synthesizer.tsx (звуки), а композиции написаны заново:
// каждая — 4 такта по 8 шагов (32 шага) и аккомпанемент из трёх слоёв.
//  steps — мелодия;  song.chords — аккорды для пэда;  song.bass — басовая линия по тактам;
//  layers — какие слои включены в режиме READY (в режиме OWN все слои выключены).
// outline — контурный диск, filled — залитый диск с текстурой.
// width / height — размер SVG-файла, centerX / centerY — центр внешнего кольца внутри файла.
// По этим числам мы совмещаем контурный и залитый диск центр в центр.
exports.DISKS = [
    {
        id: 'storm',
        name: 'BOLT',
        vibe: 'STORM',
        outline: { file: '/disks/disk-1.svg', width: 891, height: 881, centerX: 447.4, centerY: 442.8 },
        filled: { file: '/disks/disk-1-full.svg', width: 1010, height: 1020, centerX: 504.9, centerY: 510 },
        // Звук и мелодия взяты из исходного файла (диск BOLT)
        preset: {
            voice1: 'sawtooth',
            voice2: 'square',
            interval: 12, // второй голос на октаву выше
            detune: 9,
            cutoff: 4800,
            resonance: 4.2,
            fog: 0.16,
            delay: 0.3,
            attack: 0.008,
            decay: 0.22,
            sustain: 0.42,
            release: 0.34
        },
        chime: [60, 67, 72, 76],
        bpm: 72,
        steps: [
            (0, notes_js_1.melody)('D5 - F5 E5 C#5 - A4 -'),
            (0, notes_js_1.melody)('Bb4 C5 D5 F5 E5 - A4 -'),
            (0, notes_js_1.melody)('G4 - Bb4 Db5 C5 - - Ab4'),
            (0, notes_js_1.melody)('A4 Bb4 C#5 E5 F5 - C#5 -')
        ].flat(),
        layers: { bass: true, pad: true, voice: false, auto: true },
        song: {
            chords: [
                (0, notes_js_1.chord)('D3 F3 A3 C#4'),
                (0, notes_js_1.chord)('Bb2 D3 F3 A3'),
                (0, notes_js_1.chord)('G3 Bb3 Db4 F4'),
                (0, notes_js_1.chord)('A3 C#4 E4 G4 Bb4')
            ],
            bass: [
                (0, notes_js_1.bassLine)('D2 - - - A2 - F2 -'),
                (0, notes_js_1.bassLine)('Bb1 - - - F2 - D2 -'),
                (0, notes_js_1.bassLine)('G1 - - - D2 - Bb1 -'),
                (0, notes_js_1.bassLine)('A1 - - - E2 - C#2 -')
            ],
            // Автоматика: на каком шаге (0–31) какой пэд куда едет
            automation: [
                { step: 0, pad: 'tremolo', x: 0.3, y: 0.35 },
                { step: 0, pad: 'vacuum', x: 0, y: 0.5 },
                { step: 0, pad: 'split', x: 0, y: 0.4 },
                { step: 0, pad: 'shatter', x: 0, y: 0.5 },
                { step: 0, pad: 'static', x: 0, y: 0.5 },
                { step: 8, pad: 'vacuum', x: 0.22, y: 0.6 },
                { step: 8, pad: 'tremolo', x: 0.45, y: 0.55 },
                { step: 16, pad: 'split', x: 0.45, y: 0.25 },
                { step: 16, pad: 'tremolo', x: 0.55, y: 0.7 },
                { step: 22, pad: 'shatter', x: 0.28, y: 0.55 },
                { step: 24, pad: 'static', x: 0.22, y: 0.5 },
                { step: 24, pad: 'vacuum', x: 0.12, y: 0.5 },
                { step: 24, pad: 'shatter', x: 0, y: 0.55 },
                { step: 28, pad: 'shatter', x: 0.35, y: 0.7 },
                { step: 28, pad: 'tremolo', x: 0.7, y: 0.9 }
            ]
        }
    },
    {
        id: 'rain',
        name: 'WHITE FOG',
        vibe: 'RAIN',
        outline: { file: '/disks/disk-2.svg', width: 869, height: 827, centerX: 433.2, centerY: 419.7 },
        filled: { file: '/disks/disk-2-full.svg', width: 997, height: 960, centerX: 498.1, centerY: 479.9 },
        // Диск WHITE FOG
        preset: {
            voice1: 'sine',
            voice2: 'triangle',
            interval: 7,
            detune: 14,
            cutoff: 1280,
            resonance: 2.1,
            fog: 0.62,
            delay: 0.56,
            attack: 0.24,
            decay: 0.68,
            sustain: 0.74,
            release: 1.25
        },
        chime: [60, 64, 67, 71],
        bpm: 60,
        steps: [
            (0, notes_js_1.melody)('B4 - D5 E5 D5 - - F#4'),
            (0, notes_js_1.melody)('G4 - B4 - C5 B4 - E4'),
            (0, notes_js_1.melody)('A4 - C5 - E5 D5 C5 -'),
            (0, notes_js_1.melody)('B4 - D#5 F#5 E5 - D#5 -')
        ].flat(),
        layers: { bass: true, pad: true, voice: true, auto: true },
        song: {
            chords: [
                (0, notes_js_1.chord)('E3 G3 B3 F#4'),
                (0, notes_js_1.chord)('C3 E3 G3 B3'),
                (0, notes_js_1.chord)('A2 C3 E3 B3'),
                (0, notes_js_1.chord)('B2 E3 F#3 A3')
            ],
            bass: [
                (0, notes_js_1.bassLine)('E2 - - - B2 - - -'),
                (0, notes_js_1.bassLine)('C2 - - - G2 - - -'),
                (0, notes_js_1.bassLine)('A1 - - - E2 - - -'),
                (0, notes_js_1.bassLine)('B1 - - - F#2 - A2 -')
            ],
            // Автоматика: на каком шаге (0–31) какой пэд куда едет
            automation: [
                { step: 0, pad: 'split', x: 0.3, y: 0.2 },
                { step: 0, pad: 'voice', x: 0.25, y: 0.35 },
                { step: 0, pad: 'tremolo', x: 0, y: 0.3 },
                { step: 0, pad: 'vacuum', x: 0, y: 0.5 },
                { step: 8, pad: 'voice', x: 0.5, y: 0.4 },
                { step: 8, pad: 'vacuum', x: 0.15, y: 0.7 },
                { step: 16, pad: 'voice', x: 0.75, y: 0.45 },
                { step: 16, pad: 'tremolo', x: 0.25, y: 0.3 },
                { step: 16, pad: 'split', x: 0.45, y: 0.15 },
                { step: 24, pad: 'voice', x: 1, y: 0.5 },
                { step: 24, pad: 'vacuum', x: 0.3, y: 0.8 },
                { step: 24, pad: 'tremolo', x: 0.35, y: 0.25 },
                { step: 30, pad: 'vacuum', x: 0, y: 0.5 }
            ]
        }
    },
    {
        id: 'wind',
        name: 'ISOBAR',
        vibe: 'WIND',
        outline: { file: '/disks/disk-3.svg', width: 897, height: 941, centerX: 444.7, centerY: 476.2 },
        filled: { file: '/disks/disk-3-full.svg', width: 1035, height: 1070, centerX: 517.1, centerY: 534.5 },
        // Диск ISOBAR
        preset: {
            voice1: 'triangle',
            voice2: 'sawtooth',
            interval: 0,
            detune: -11,
            cutoff: 2150,
            resonance: 6.4,
            fog: 0.32,
            delay: 0.38,
            attack: 0.018,
            decay: 0.34,
            sustain: 0.46,
            release: 0.48
        },
        chime: [48, 55, 60, 67],
        bpm: 88,
        steps: [
            (0, notes_js_1.melody)('C5 - Eb5 B4 - G4 - B4'),
            (0, notes_js_1.melody)('Ab4 - C5 E5 Eb5 - - G4'),
            (0, notes_js_1.melody)('F4 Ab4 C5 D5 - Ab4 - Eb4'),
            (0, notes_js_1.melody)('G4 Ab4 B4 D5 F5 - B4 -')
        ].flat(),
        layers: { bass: true, pad: true, voice: false, auto: true },
        song: {
            chords: [
                (0, notes_js_1.chord)('C3 Eb3 G3 B3'),
                (0, notes_js_1.chord)('Ab2 C3 E3 G3'),
                (0, notes_js_1.chord)('F2 Ab2 C3 D3'),
                (0, notes_js_1.chord)('G2 B2 F3 Ab3')
            ],
            bass: [
                (0, notes_js_1.bassLine)('C2 - - - B1 - - -'),
                (0, notes_js_1.bassLine)('Ab1 - - - G1 - - -'),
                (0, notes_js_1.bassLine)('F1 - - - E1 - - -'),
                (0, notes_js_1.bassLine)('G1 - - - Gb1 - - -')
            ],
            // Автоматика: на каком шаге (0–31) какой пэд куда едет
            automation: [
                { step: 0, pad: 'static', x: 0.15, y: 0.6 },
                { step: 0, pad: 'tremolo', x: 0.4, y: 0.75 },
                { step: 0, pad: 'shatter', x: 0, y: 0.5 },
                { step: 0, pad: 'vacuum', x: 0, y: 0.5 },
                { step: 0, pad: 'split', x: 0, y: 0.5 },
                { step: 6, pad: 'shatter', x: 0.3, y: 0.6 },
                { step: 8, pad: 'shatter', x: 0, y: 0.6 },
                { step: 8, pad: 'vacuum', x: 0.45, y: 0.8 },
                { step: 14, pad: 'shatter', x: 0.4, y: 0.8 },
                { step: 16, pad: 'shatter', x: 0, y: 0.5 },
                { step: 16, pad: 'split', x: 0.6, y: 0.85 },
                { step: 16, pad: 'vacuum', x: 0.1, y: 0.5 },
                { step: 22, pad: 'static', x: 0.35, y: 0.3 },
                { step: 24, pad: 'tremolo', x: 0.7, y: 0.95 },
                { step: 24, pad: 'split', x: 0.2, y: 0.5 },
                { step: 28, pad: 'vacuum', x: 0.5, y: 0.9 },
                { step: 30, pad: 'shatter', x: 0.45, y: 0.9 }
            ]
        }
    }
];
// Секретный пресет. Его нельзя выбрать среди дисков: он открывается головоломкой
// в разделе CASE FILE (внизу страницы). Тёмная мелодия в ля миноре.
exports.SECRET_DISK = {
    id: 'amber',
    name: 'AMBER',
    preset: {
        voice1: 'triangle',
        voice2: 'sine',
        interval: 12,
        detune: 7,
        cutoff: 1500,
        resonance: 1.8,
        fog: 0.78,
        delay: 0.62,
        attack: 0.06,
        decay: 0.9,
        sustain: 0.55,
        release: 1.9
    },
    chime: [57, 60, 64, 69],
    bpm: 60,
    steps: [
        (0, notes_js_1.melody)('E5 - - C5 B4 - G#4 -'),
        (0, notes_js_1.melody)('A4 - C5 - E5 F5 E5 -'),
        (0, notes_js_1.melody)('D5 - F5 - B4 - A4 -'),
        (0, notes_js_1.melody)('G#4 B4 D5 E5 G5 - D5 -')
    ].flat(),
    layers: { bass: true, pad: true, voice: true, auto: true },
    song: {
        chords: [
            (0, notes_js_1.chord)('A2 C3 E3 G#3'),
            (0, notes_js_1.chord)('F2 A2 C3 E3'),
            (0, notes_js_1.chord)('D3 F3 A3 B3'),
            (0, notes_js_1.chord)('E3 G#3 D4 G4')
        ],
        bass: [
            (0, notes_js_1.bassLine)('A1 - - - E2 - - -'),
            (0, notes_js_1.bassLine)('F1 - - - C2 - - -'),
            (0, notes_js_1.bassLine)('D2 - - - A2 - - -'),
            (0, notes_js_1.bassLine)('E2 - - - B2 - D2 -')
        ],
        // Автоматика: на каком шаге (0–31) какой пэд куда едет
        automation: [
            { step: 0, pad: 'vacuum', x: 0.35, y: 0.7 },
            { step: 0, pad: 'voice', x: 0.1, y: 0.5 },
            { step: 0, pad: 'split', x: 0, y: 0.5 },
            { step: 0, pad: 'static', x: 0, y: 0.5 },
            { step: 0, pad: 'tremolo', x: 0.25, y: 0.2 },
            { step: 8, pad: 'split', x: 0.5, y: 0.15 },
            { step: 8, pad: 'voice', x: 0.3, y: 0.55 },
            { step: 12, pad: 'voice', x: 0.45, y: 0.6 },
            { step: 16, pad: 'static', x: 0.25, y: 0.2 },
            { step: 16, pad: 'tremolo', x: 0.4, y: 0.3 },
            { step: 16, pad: 'vacuum', x: 0.2, y: 0.6 },
            { step: 24, pad: 'vacuum', x: 0.6, y: 0.9 },
            { step: 24, pad: 'voice', x: 0.7, y: 0.7 },
            { step: 24, pad: 'split', x: 0.2, y: 0.3 },
            { step: 28, pad: 'tremolo', x: 0.15, y: 0.2 },
            { step: 28, pad: 'static', x: 0.1, y: 0.3 }
        ],
        // Крик Рэйчел: на 28-м шаге каждого второго круга (начиная со второго)
        scream: { step: 28, every: 2 }
    }
};

};
defs["/data/layouts.js"]=function(require,module,exports,React){

"use strict";
// Раскладка рисунков внутри общих SVG из макета (шторм.svg, дождь.svg, ветер.svg).
// x, y, w, h — позиция и размер каждого рисунка в «координатах макета»;
// width и height — размер всей композиции. Всё это потом переводится в проценты.
Object.defineProperty(exports, "__esModule", { value: true });
exports.gusts = exports.drops = exports.clouds = void 0;
// 11 облаков шторма
exports.clouds = {
    "width": 3263.0,
    "height": 1465.0,
    "items": [
        {
            "file": "cloud-2.svg",
            "x": 1715.3,
            "y": 90.9,
            "w": 867.0,
            "h": 740.0
        },
        {
            "file": "cloud-11.svg",
            "x": 1554.8,
            "y": 670.1,
            "w": 898.0,
            "h": 681.0
        },
        {
            "file": "cloud-9.svg",
            "x": 458.2,
            "y": 156.3,
            "w": 880.0,
            "h": 783.0
        },
        {
            "file": "cloud-1.svg",
            "x": 2415.4,
            "y": 566.7,
            "w": 483.0,
            "h": 718.0
        },
        {
            "file": "cloud-6.svg",
            "x": 0.0,
            "y": 618.0,
            "w": 849.0,
            "h": 740.0
        },
        {
            "file": "cloud-8.svg",
            "x": 1182.4,
            "y": 772.7,
            "w": 443.0,
            "h": 512.0
        },
        {
            "file": "cloud-7.svg",
            "x": 785.6,
            "y": 905.9,
            "w": 410.0,
            "h": 375.0
        },
        {
            "file": "cloud-3.svg",
            "x": 1309.6,
            "y": 268.7,
            "w": 518.0,
            "h": 545.0
        },
        {
            "file": "cloud-4.svg",
            "x": 2871.0,
            "y": 914.2,
            "w": 392.0,
            "h": 378.0
        },
        {
            "file": "cloud-10.svg",
            "x": 973.6,
            "y": 34.6,
            "w": 390.0,
            "h": 371.0
        },
        {
            "file": "cloud-5.svg",
            "x": 69.9,
            "y": 328.4,
            "w": 531.0,
            "h": 545.0
        }
    ]
};
// 38 капель дождя
exports.drops = {
    "width": 3067.0,
    "height": 1650.0,
    "items": [
        {
            "file": "drop-01.svg",
            "x": 400.5,
            "y": 6.7,
            "w": 128.8,
            "h": 132.9
        },
        {
            "file": "drop-02.svg",
            "x": 449.4,
            "y": 128.5,
            "w": 142.0,
            "h": 187.5
        },
        {
            "file": "drop-03.svg",
            "x": 799.6,
            "y": 31.3,
            "w": 98.3,
            "h": 122.1
        },
        {
            "file": "drop-04.svg",
            "x": 545.9,
            "y": 292.7,
            "w": 248.3,
            "h": 421.3
        },
        {
            "file": "drop-05.svg",
            "x": 895.0,
            "y": 235.2,
            "w": 108.4,
            "h": 163.1
        },
        {
            "file": "drop-06.svg",
            "x": 970.8,
            "y": 429.3,
            "w": 131.7,
            "h": 222.7
        },
        {
            "file": "drop-07.svg",
            "x": 1269.4,
            "y": 64.1,
            "w": 117.1,
            "h": 166.4
        },
        {
            "file": "drop-08.svg",
            "x": 1295.1,
            "y": 251.8,
            "w": 351.5,
            "h": 674.9
        },
        {
            "file": "drop-09.svg",
            "x": 1295.5,
            "y": 459.6,
            "w": 107.0,
            "h": 155.8
        },
        {
            "file": "drop-10.svg",
            "x": 149.3,
            "y": 475.3,
            "w": 283.5,
            "h": 421.1
        },
        {
            "file": "drop-11.svg",
            "x": 692.2,
            "y": 668.7,
            "w": 125.1,
            "h": 160.9
        },
        {
            "file": "drop-12.svg",
            "x": 1094.0,
            "y": 787.8,
            "w": 96.8,
            "h": 124.4
        },
        {
            "file": "drop-13.svg",
            "x": 1618.9,
            "y": 604.7,
            "w": 214.4,
            "h": 378.5
        },
        {
            "file": "drop-14.svg",
            "x": 1520.5,
            "y": 719.0,
            "w": 93.0,
            "h": 140.5
        },
        {
            "file": "drop-15.svg",
            "x": 1704.0,
            "y": 260.2,
            "w": 120.3,
            "h": 173.8
        },
        {
            "file": "drop-16.svg",
            "x": 1960.2,
            "y": 245.5,
            "w": 99.0,
            "h": 146.4
        },
        {
            "file": "drop-17.svg",
            "x": 737.0,
            "y": 918.1,
            "w": 201.2,
            "h": 360.7
        },
        {
            "file": "drop-18.svg",
            "x": 1963.3,
            "y": 521.2,
            "w": 140.3,
            "h": 235.2
        },
        {
            "file": "drop-19.svg",
            "x": 2316.0,
            "y": 262.8,
            "w": 123.4,
            "h": 198.7
        },
        {
            "file": "drop-20.svg",
            "x": 2631.4,
            "y": 200.5,
            "w": 74.8,
            "h": 110.2
        },
        {
            "file": "drop-21.svg",
            "x": 2229.4,
            "y": 614.8,
            "w": 301.6,
            "h": 517.9
        },
        {
            "file": "drop-22.svg",
            "x": 2108.9,
            "y": 727.8,
            "w": 154.1,
            "h": 243.3
        },
        {
            "file": "drop-23.svg",
            "x": 1819.5,
            "y": 902.4,
            "w": 105.1,
            "h": 136.5
        },
        {
            "file": "drop-24.svg",
            "x": 1870.9,
            "y": 1064.3,
            "w": 177.4,
            "h": 296.7
        },
        {
            "file": "drop-25.svg",
            "x": 1515.1,
            "y": 1100.2,
            "w": 89.6,
            "h": 108.9
        },
        {
            "file": "drop-26.svg",
            "x": 1160.8,
            "y": 1046.3,
            "w": 111.7,
            "h": 164.5
        },
        {
            "file": "drop-27.svg",
            "x": 649.5,
            "y": 1350.2,
            "w": 80.2,
            "h": 83.6
        },
        {
            "file": "drop-28.svg",
            "x": 0.0,
            "y": 1001.0,
            "w": 129.2,
            "h": 171.5
        },
        {
            "file": "drop-29.svg",
            "x": 392.9,
            "y": 789.7,
            "w": 135.8,
            "h": 176.5
        },
        {
            "file": "drop-30.svg",
            "x": 1759.9,
            "y": 1435.4,
            "w": 109.0,
            "h": 132.6
        },
        {
            "file": "drop-31.svg",
            "x": 2111.3,
            "y": 1230.2,
            "w": 108.8,
            "h": 160.3
        },
        {
            "file": "drop-32.svg",
            "x": 2682.5,
            "y": 403.2,
            "w": 220.0,
            "h": 405.3
        },
        {
            "file": "drop-33.svg",
            "x": 2977.5,
            "y": 323.6,
            "w": 89.3,
            "h": 110.2
        },
        {
            "file": "drop-34.svg",
            "x": 2751.3,
            "y": 749.3,
            "w": 145.4,
            "h": 221.6
        },
        {
            "file": "drop-35.svg",
            "x": 2500.7,
            "y": 909.0,
            "w": 115.1,
            "h": 137.9
        },
        {
            "file": "drop-36.svg",
            "x": 1633.0,
            "y": -0.0,
            "w": 121.8,
            "h": 181.3
        },
        {
            "file": "drop-37.svg",
            "x": 937.8,
            "y": 1318.7,
            "w": 225.6,
            "h": 330.4
        },
        {
            "file": "drop-38.svg",
            "x": 1372.0,
            "y": 1325.3,
            "w": 152.2,
            "h": 251.9
        }
    ]
};
// 7 порывов ветра
exports.gusts = {
    "width": 5221.0,
    "height": 1343.0,
    "items": [
        {
            "file": "wind-6.svg",
            "x": 133.3,
            "y": 260.9,
            "w": 4005.0,
            "h": 480.0
        },
        {
            "file": "wind-5.svg",
            "x": 1757.1,
            "y": 159.8,
            "w": 2260.0,
            "h": 673.0
        },
        {
            "file": "wind-7.svg",
            "x": 2287.3,
            "y": 297.4,
            "w": 2671.0,
            "h": 1045.0
        },
        {
            "file": "wind-1.svg",
            "x": 0.0,
            "y": 2.8,
            "w": 3657.0,
            "h": 292.0
        },
        {
            "file": "wind-3.svg",
            "x": 2771.4,
            "y": 578.7,
            "w": 2450.0,
            "h": 686.0
        },
        {
            "file": "wind-2.svg",
            "x": 393.9,
            "y": 995.3,
            "w": 1584.0,
            "h": 208.0
        },
        {
            "file": "wind-4.svg",
            "x": 3977.7,
            "y": 0.0,
            "w": 810.0,
            "h": 145.0
        }
    ]
};

};
defs["/data/notes.js"]=function(require,module,exports,React){

"use strict";
// Клавиши пианино: 11 белых и 7 чёрных, как на макете.
// Для кода берём event.code, а не символ: так клавиши работают
// и на русской раскладке.
Object.defineProperty(exports, "__esModule", { value: true });
exports.STEP_PITCH_POOL = exports.BLACK_KEYS = exports.WHITE_KEYS = void 0;
exports.midiToLabel = midiToLabel;
exports.n = n;
exports.melody = melody;
exports.chord = chord;
exports.bassLine = bassLine;
exports.WHITE_KEYS = [
    { code: 'KeyA', label: 'A', note: 'C4', midi: 60 },
    { code: 'KeyS', label: 'S', note: 'D4', midi: 62 },
    { code: 'KeyD', label: 'D', note: 'E4', midi: 64 },
    { code: 'KeyF', label: 'F', note: 'F4', midi: 65 },
    { code: 'KeyG', label: 'G', note: 'G4', midi: 67 },
    { code: 'KeyH', label: 'H', note: 'A4', midi: 69 },
    { code: 'KeyJ', label: 'J', note: 'B4', midi: 71 },
    { code: 'KeyK', label: 'K', note: 'C5', midi: 72 },
    { code: 'KeyL', label: 'L', note: 'D5', midi: 74 },
    { code: 'Semicolon', label: ';', note: 'E5', midi: 76 },
    { code: 'Quote', label: "'", note: 'F5', midi: 77 }
];
// after — после какой по счёту белой клавиши (с нуля) стоит чёрная
exports.BLACK_KEYS = [
    { code: 'KeyW', label: 'W', note: 'C#4', midi: 61, after: 0 },
    { code: 'KeyE', label: 'E', note: 'D#4', midi: 63, after: 1 },
    { code: 'KeyT', label: 'T', note: 'F#4', midi: 66, after: 3 },
    { code: 'KeyY', label: 'Y', note: 'G#4', midi: 68, after: 4 },
    { code: 'KeyU', label: 'U', note: 'A#4', midi: 70, after: 5 },
    { code: 'KeyO', label: 'O', note: 'C#5', midi: 73, after: 7 },
    { code: 'KeyP', label: 'P', note: 'D#5', midi: 75, after: 8 }
];
// Ноты (MIDI-номера), по которым «ходит» шаг секвенсора при клике на его название:
// клик — на полтона выше, Shift+клик — на полтона ниже
exports.STEP_PITCH_POOL = Array.from({ length: 37 }, (_, index) => 48 + index); // от C3 до C6 по полутонам
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
// 60 -> 'C4'
function midiToLabel(midi) {
    return NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
}
// ---------- Запись мелодий словами ----------
// Чтобы композиции читались как ноты, а не как номера, есть четыре помощника.
const NOTE_INDEX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
// 'D5' -> 74, 'C#4' -> 61, 'Bb3' -> 58
function n(name) {
    const match = /^([A-G])([#b]?)(-?\d)$/.exec(name);
    const shift = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
    return NOTE_INDEX[match[1]] + shift + (Number(match[3]) + 1) * 12;
}
// Мелодия: 'D5 - F5 E5' -> шаги секвенсора. '-' значит «пауза» (шаг выключен).
function melody(text) {
    let previous = 60;
    return text
        .split(/\s+/)
        .filter(Boolean)
        .map((token) => {
        if (token === '-')
            return { midi: previous, on: false };
        previous = n(token);
        return { midi: previous, on: true };
    });
}
// Аккорд: 'D3 F3 A3 C#4' -> [50, 53, 57, 61]
function chord(text) {
    return text.split(/\s+/).filter(Boolean).map(n);
}
// Бас на один такт (8 шагов): 'D2 - - - A2 - F2 -' -> [38, null, null, null, 45, null, 41, null]
function bassLine(text) {
    return text
        .split(/\s+/)
        .filter(Boolean)
        .map((token) => (token === '-' ? null : n(token)));
}

};
defs["/data/params.js"]=function(require,module,exports,React){

"use strict";
// Описание всех ручек: от какого до какого значения она крутится,
// линейно или по экспоненте (для частоты и времени так удобнее на слух),
// и как подписать значение под ручкой.
Object.defineProperty(exports, "__esModule", { value: true });
exports.PARAMS = void 0;
exports.toNormal = toNormal;
exports.fromNormal = fromNormal;
const percent = (value) => Math.round(value * 100) + '%';
const seconds = (value) => value < 1 ? Math.round(value * 1000) + ' ms' : value.toFixed(1) + ' s';
exports.PARAMS = {
    cutoff: {
        label: 'CUTOFF',
        min: 80,
        max: 12000,
        curve: 'exp',
        format: (value) => value >= 1000
            ? (value / 1000).toFixed(1) + ' KHz'
            : Math.round(value) + ' Hz'
    },
    // Резонанс ограничен 10 (в исходнике 14): выше фильтр начинает «свистеть»
    resonance: {
        label: 'RESONANCE',
        min: 0.5,
        max: 10,
        curve: 'lin',
        format: (value) => value.toFixed(1) + ' Q'
    },
    fog: { label: 'FOG MIST', min: 0, max: 1, curve: 'lin', format: percent },
    delay: { label: 'DELAY', min: 0, max: 1, curve: 'lin', format: percent },
    attack: {
        label: 'ATTACK',
        min: 0.005,
        max: 1.5,
        curve: 'exp',
        format: seconds
    },
    decay: { label: 'DECAY', min: 0.02, max: 2, curve: 'exp', format: seconds },
    sustain: {
        label: 'SUSTAIN',
        min: 0.05,
        max: 1,
        curve: 'lin',
        format: percent
    },
    release: {
        label: 'RELEASE',
        min: 0.06,
        max: 2.8,
        curve: 'exp',
        format: seconds
    },
    // Темп специально ограничен 60–160 bpm, чтобы секвенсор не «захлёбывался»
    tempo: {
        label: 'TEMPO',
        min: 60,
        max: 160,
        curve: 'lin',
        format: (value) => Math.round(value) + ' bpm'
    },
    mix: { label: 'FIELD MIX', min: 0, max: 1, curve: 'lin', format: percent }
};
// Настоящее значение (например 5400 Hz) -> положение ручки от 0 до 1
function toNormal(param, value) {
    if (param.curve === 'exp') {
        return Math.log(value / param.min) / Math.log(param.max / param.min);
    }
    return (value - param.min) / (param.max - param.min);
}
// Положение ручки от 0 до 1 -> настоящее значение
function fromNormal(param, normal) {
    if (param.curve === 'exp') {
        return param.min * Math.pow(param.max / param.min, normal);
    }
    return param.min + normal * (param.max - param.min);
}

};
defs["/data/spirit.js"]=function(require,module,exports,React){

"use strict";
// Дух-лань (Рэйчел Эмбер). 20 спрайтов лежат в public/deer (16 синих + 4 дымно-пепельных для AMBER).
// width — относительная ширина (в Spirit.jsx умножается на 64 -> rem),
// y — смещение вниз в rem для точного выравнивания линии копыт опорных поз по грани панели.
Object.defineProperty(exports, "__esModule", { value: true });
exports.MOODS = exports.POSES = void 0;
exports.moodFor = moodFor;
exports.POSES = {
    stand:          { width: 0.359, y: 0.20 }, // 703x698 (grounded, blue)
    walk_contact:   { width: 0.357, y: 0.19 }, // 704x691 (grounded, blue)
    walk:           { width: 0.360, y: 0.20 }, // 704x691 (grounded, blue)
    walk_pass:      { width: 0.347, y: 0.19 }, // 685x695 (grounded, blue)
    walk2:          { width: 0.340, y: 0.16 }, // 695x740 (grounded, blue)
    look:           { width: 0.387, y: 0.20 }, // 737x612 (grounded, blue)
    gallop_gather:  { width: 0.455, y: 0.00 }, // 740x504 (airborne, blue)
    gallop_push:    { width: 0.433, y: 0.19 }, // 740x535 (grounded, blue)
    gallop:         { width: 0.504, y: 0.00 }, // 740x400 (airborne, blue)
    leap:           { width: 0.492, y: 0.00 }, // 740x473 (airborne, blue)
    jump_takeoff:   { width: 0.478, y: 0.21 }, // 740x567 (grounded, blue)
    jump_land:      { width: 0.492, y: 0.00 }, // 740x541 (airborne, blue)
    sprint_low:     { width: 0.510, y: 0.00 }, // 740x332 (airborne, blue)
    rear:           { width: 0.292, y: 0.14 }, // 519x740 (grounded, blue)
    whirl:          { width: 0.362, y: 0.00 }, // 724x740 (airborne, blue)
    charge:         { width: 0.363, y: 0.00 }, // 740x660 (airborne, blue)
    burn:           { width: 0.369, y: 0.20 }, // 700x740 (grounded, amber)
    burnrun:        { width: 0.513, y: 0.00 }, // 740x436 (airborne, amber)
    dissolve:       { width: 0.531, y: 0.00 }, // 740x435 (airborne, amber)
    ash:            { width: 0.474, y: 0.00 }, // 740x371 (airborne, amber)
};
// Настроения:
//  poses — профильный цикл движения (единый ракурс вправо без резких поворотов головы),
//  speed — базовая скорость движения, stride — дистанция (в px холста) на один кадр цикла,
//  shake — дрожь, flicker — мерцание (для AMBER), fade — растворение к концу такта.
exports.MOODS = {
    // Спокойный 4-фазный шаг (stand / walk2 / look используются только на паузах)
    calm: {
        poses: ['walk_contact', 'walk', 'walk_pass', 'walk_contact'],
        speed: 0.08,
        stride: 24,
        shake: 0,
        pause: true
    },
    // Резвый 4-фазный галоп
    swift: {
        poses: ['gallop_gather', 'gallop_push', 'gallop', 'leap'],
        speed: 0.30,
        stride: 24,
        shake: 0,
        pause: false
    },
    // Бушующий спринт в строгом профиле (whirl — на разворотах, rear — на разряде/краю, charge — на паузе)
    rage: {
        poses: ['gallop_gather', 'gallop_push', 'sprint_low', 'leap'],
        speed: 0.50,
        stride: 28,
        shake: 0.85,
        pause: false
    },
    // Секретная запись AMBER: 4 такта = 4 стадии дымно-пепельного образа
    burn: { poses: ['burn'], speed: 0.05, stride: 40, shake: 0.15, flicker: true },
    burnrun: { poses: ['burnrun'], speed: 0.32, stride: 34, shake: 0.25, flicker: true },
    dissolve: { poses: ['dissolve'], speed: 0.14, stride: 36, shake: 0.2, flicker: true },
    ash: { poses: ['ash'], speed: 0.07, stride: 40, shake: 0, fade: true }
};
const BY_BAR = {
    storm: ['calm', 'calm', 'swift', 'rage'],
    rain: ['calm', 'calm', 'calm', 'swift'],
    wind: ['swift', 'swift', 'rage', 'rage'],
    amber: ['burn', 'burnrun', 'dissolve', 'ash']
};
function moodFor(disk, mode, bar, bpm) {
    if (disk === 'amber')
        return BY_BAR.amber[bar];
    if (mode === 'ready')
        return BY_BAR[disk][bar];
    if (bpm < 75)
        return 'calm';
    if (bpm < 100)
        return 'swift';
    return 'rage';
}

};
defs["/hooks/useAnimationFrame.js"]=function(require,module,exports,React){

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = useAnimationFrame;
const react_1 = require("react");
// Вызывает callback(время, сколько_прошло_с_прошлого_кадра) на каждом кадре,
// пока компонент есть на экране. Время и «дельта» — в секундах.
function useAnimationFrame(callback) {
    // Храним самую свежую версию callback, чтобы не перезапускать цикл на каждый рендер
    const callbackRef = (0, react_1.useRef)(callback);
    callbackRef.current = callback;
    (0, react_1.useEffect)(() => {
        let frameId = 0;
        let previous = performance.now();
        function loop(now) {
            // Если вкладка была свёрнута, «дельта» может быть огромной — ограничиваем
            const delta = Math.min((now - previous) / 1000, 0.1);
            previous = now;
            callbackRef.current(now / 1000, delta);
            frameId = requestAnimationFrame(loop);
        }
        frameId = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frameId);
    }, []);
}

};
defs["/main.jsx"]=function(require,module,exports,React){

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const client_1 = __importDefault(require("react-dom/client"));
const App_jsx_1 = __importDefault(require("./App.jsx"));
require("./stylesheets/reset.css");
require("./stylesheets/basics.css");
client_1.default.createRoot(document.getElementById('root')).render(react_1.default.createElement(App_jsx_1.default, null));

};

window.__assets=assets;
function load(p){ if(cache[p])return cache[p].exports; var m={exports:{}};cache[p]=m;
  defs[p](function(n){return req(p.replace(/[^/]*$/,''),n)},m,m.exports,React); return m.exports; }
function req(from,name){
  if(name==='react')return Object.assign({},React,{default:React,__esModule:true});
  if(/\.css$/.test(name))return {};
  var parts=(from+name).split('/'),out=[];
  parts.forEach(function(s){if(s==='..')out.pop();else if(s!=='.'&&s!=='')out.push(s)});
  var path='/'+out.join('/');
  var found=[path,path+'.js',path+'.jsx'].filter(function(c){return defs[c]})[0];
  if(!found)throw new Error('Module not found: '+name);
  return load(found);
}
// Все картинки из src="/..." подменяем на встроенные (в опубликованной странице внешних файлов нет)
function fixImg(img){var s=img.getAttribute('src');if(s&&assets[s]&&img.src!==assets[s])img.src=assets[s];}
function fixVideo(v){var s=v.getAttribute('src');if(s&&assets[s]){v.src=assets[s];var p=v.getAttribute('poster');if(p&&assets[p])v.poster=assets[p];v.muted=true;var r=v.play();if(r&&r.catch)r.catch(function(){});}}
new MutationObserver(function(list){list.forEach(function(r){
  if(r.type==='attributes')fixImg(r.target);
  r.addedNodes&&r.addedNodes.forEach(function(n){if(n.nodeType===1){if(n.tagName==='IMG')fixImg(n);if(n.tagName==='VIDEO')fixVideo(n);n.querySelectorAll&&(n.querySelectorAll('img').forEach(fixImg),n.querySelectorAll('video').forEach(fixVideo));}});
})}).observe(document.getElementById('root'),{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
var App=load('/App.jsx').default;
ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));

})();
