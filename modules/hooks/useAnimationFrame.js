'use strict'
Object.defineProperty(exports, '__esModule', { value: true })
exports.default = useAnimationFrame
const react_1 = require('react')
// Вызывает callback(время, сколько_прошло_с_прошлого_кадра) на каждом кадре,
// пока компонент есть на экране. Время и «дельта» — в секундах.
function useAnimationFrame(callback) {
  // Храним самую свежую версию callback, чтобы не перезапускать цикл на каждый рендер
  const callbackRef = (0, react_1.useRef)(callback)
  callbackRef.current = callback
  ;(0, react_1.useEffect)(() => {
    let frameId = 0
    let previous = performance.now()
    function loop(now) {
      // Если вкладка была свёрнута, «дельта» может быть огромной — ограничиваем
      const delta = Math.min((now - previous) / 1000, 0.1)
      previous = now
      callbackRef.current(now / 1000, delta)
      frameId = requestAnimationFrame(loop)
    }
    frameId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frameId)
  }, [])
}
