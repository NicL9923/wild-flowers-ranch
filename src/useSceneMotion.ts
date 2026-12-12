import { type PointerEvent, useEffect, useRef, useState, useSyncExternalStore } from 'react'

const motionQuery = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const query = window.matchMedia(motionQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export function useSceneMotion() {
  const hero = useRef<HTMLElement>(null)
  const [manuallyPaused, setManuallyPaused] = useState(false)
  // Static HTML stays still until the browser supplies its motion preference.
  const reducedMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(motionQuery).matches,
    () => null,
  )
  const paused = manuallyPaused || reducedMotion !== false

  function resetScene() {
    hero.current?.style.removeProperty('--scene-x')
    hero.current?.style.removeProperty('--scene-y')
  }

  useEffect(() => {
    if (paused) resetScene()
  }, [paused])

  function moveScene(event: PointerEvent<HTMLElement>) {
    if (paused || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const style = event.currentTarget.style
    style.setProperty('--scene-x', ((event.clientX - left) / width - 0.5) * -12 + 'px')
    style.setProperty('--scene-y', ((event.clientY - top) / height - 0.5) * -8 + 'px')
  }

  return {
    heroProps: { ref: hero, onPointerMove: moveScene, onPointerLeave: resetScene },
    paused,
    reducedMotion,
    togglePause: () => setManuallyPaused((value) => !value),
  }
}
