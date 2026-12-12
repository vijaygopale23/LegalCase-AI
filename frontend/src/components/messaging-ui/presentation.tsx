import { ArrowDown, MessageSquare } from 'lucide-react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode, RefObject } from 'react'

export function UnreadTrack({ checked }: { checked: boolean }) {
  const reducedMotion = useReducedMotion()
  return <span className="messages-switch" aria-hidden="true">
    <motion.span initial={false} animate={{ x: checked ? 16 : 0 }}
      transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 30 }} />
  </span>
}

export function ConversationRow({ index, active, children }: { index: number; active: boolean; children: ReactNode }) {
  const reducedMotion = useReducedMotion()
  function spotlight(event: MouseEvent<HTMLDivElement>) {
    if (reducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`)
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`)
  }
  return <motion.div className="messages-lane-row" onMouseMove={spotlight}
    initial={!reducedMotion && index < 10 ? { y: 8, opacity: 0 } : false}
    animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.24, delay: Math.min(index, 9) * 0.03 }}>
    {active && <motion.span className="messages-active-row" aria-hidden="true"
      layoutId={reducedMotion ? undefined : 'active-conversation'}
      transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
    {children}
  </motion.div>
}

export function EmptyConversation({ children }: { children: ReactNode }) {
  const icon = useRef<HTMLSpanElement>(null)
  const inView = useInView(icon)
  const reducedMotion = useReducedMotion()
  return <div className="messages-empty">
    <span ref={icon} className={inView && !reducedMotion ? 'messages-empty-motion' : undefined}
      aria-hidden="true"><MessageSquare size={27} /></span>
    <p className="muted">{children}</p>
  </div>
}

export function ScrollToLatest({ stream }: { stream: RefObject<HTMLDivElement | null> }) {
  const [visible, setVisible] = useState(false)
  const reducedMotion = useReducedMotion()
  useEffect(() => {
    const area = stream.current
    const content = area?.firstElementChild
    if (!area || !content) return
    const update = () => setVisible(area.scrollHeight - area.clientHeight - area.scrollTop > 24)
    const observer = new ResizeObserver(update)
    observer.observe(area)
    observer.observe(content)
    area.addEventListener('scroll', update, { passive: true })
    update()
    return () => { observer.disconnect(); area.removeEventListener('scroll', update) }
  }, [stream])
  if (!visible) return null
  return <motion.button className="messages-scroll-latest" type="button" aria-label="Scroll to latest"
    initial={reducedMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
    onClick={() => {
      const area = stream.current
      if (!area) return
      area.focus({ preventScroll: true })
      area.scrollTo({ top: area.scrollHeight, behavior: reducedMotion ? 'instant' : 'smooth' })
    }}>
    <ArrowDown size={18} aria-hidden="true" />
  </motion.button>
}
