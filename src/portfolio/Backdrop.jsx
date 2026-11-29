import { useEffect, useRef, useState } from 'react'

const viewerUrl = 'https://cdn.spline.design/@splinetool/viewer@2.0.93/build/spline-viewer.js'

let viewerReady
function loadViewer() {
  if (!viewerReady) {
    viewerReady = import(/* @vite-ignore */ viewerUrl).catch(error => {
      viewerReady = undefined
      throw error
    })
  }
  return viewerReady
}

export default function Backdrop({ scene = 'scene', className = '' }) {
  const host = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const container = host.current
    let viewer

    function removeViewer() {
      viewer?.remove()
      viewer = undefined
      setReady(false)
    }

    function updateViewer() {
      if (motion.matches) {
        removeViewer()
        return
      }
      if (viewer) return

      const element = document.createElement('spline-viewer')
      element.setAttribute('loading', 'eager')
      element.setAttribute('url', import.meta.env.BASE_URL + 'fragment/' + scene + '.splinecode')
      element.addEventListener('load-complete', () => {
        if (viewer === element) setReady(true)
      }, { once: true })
      viewer = element
      container.append(element)
      loadViewer().catch(() => {
        if (viewer === element) removeViewer()
      })
    }

    updateViewer()
    motion.addEventListener('change', updateViewer)
    return () => {
      motion.removeEventListener('change', updateViewer)
      viewer?.remove()
      viewer = undefined
    }
  }, [scene])

  return <div className={`backdrop ${className}`} data-ready={ready} ref={host} aria-hidden="true" />
}
