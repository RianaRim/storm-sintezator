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
        const initState = states[diskId + ':ready'];
        await (0, engine_js_1.startAudio)(initState.params);
        (0, engine_js_1.setStyle)(initState.song.style, initState.bpm);
        (0, engine_js_1.loadScream)('/rachel-scream.mp3');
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
        if (entered && current.song)
            (0, engine_js_1.setStyle)(current.song.style, current.bpm);
    }, [entered, current.song, current.bpm]);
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
        (0, engine_js_1.allNotesOff)();
        (0, sequencer_js_1.resetSequencer)();
        setPressed(new Set());
        setBar(0);
        if (mode)
            setModes((all) => ({ ...all, [id]: mode }));
        setActiveDisk(id);
        const disk = id === 'amber' ? disks_js_1.SECRET_DISK : disks_js_1.DISKS.find((item) => item.id === id);
        (0, engine_js_1.setStyle)(disk.song.style, disk.bpm);
        (0, engine_js_1.playChime)(disk.chime);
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
    async function playSecret() {
        if (activeDisk === 'amber' && running) {
            selectDisk('storm');
            return;
        }
        await (0, engine_js_1.loadScream)('/rachel-scream.mp3');
        setRainLevelState(2);
        selectDisk('amber');
        setRunning(true);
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
