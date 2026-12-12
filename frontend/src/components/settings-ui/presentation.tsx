import { Camera } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { Avatar } from '../Avatar'

export function SettingsCard({ order, className = '', children }: { order: number; className?: string; children: ReactNode }) {
  const reducedMotion = useReducedMotion()
  function spotlight(event: MouseEvent<HTMLDivElement>) {
    if (reducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--settings-x', `${event.clientX - box.left}px`)
    event.currentTarget.style.setProperty('--settings-y', `${event.clientY - box.top}px`)
  }
  return <motion.div className={'settings-card ' + className} onMouseMove={spotlight}
    initial={reducedMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.25, delay: order * 0.08 }}>{children}</motion.div>
}

export function SettingsAvatar({ name, file, savedUrl }: { name: string; file?: File; savedUrl?: string }) {
  const [preview, setPreview] = useState<{ file: File; url: string }>()
  const reducedMotion = useReducedMotion()
  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview({ file, url })
    return () => URL.revokeObjectURL(url)
  }, [file])
  const src = file && preview?.file === file ? preview.url : savedUrl
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
  return <motion.span className="settings-avatar" initial={reducedMotion ? false : { scale: 0.9, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.26 }}>
    <Avatar name={name} imageUrl={src} initials={initials} alt="Your profile" decorative={false}
      className="grid h-full w-full place-items-center" />
    <span className="settings-camera" aria-hidden="true"><Camera size={24} /></span>
  </motion.span>
}

export function SettingsToggle({ checked }: { checked: boolean }) {
  const reducedMotion = useReducedMotion()
  return <span className="settings-toggle" aria-hidden="true">
    <motion.span initial={false} animate={{ x: checked ? 20 : 0 }}
      transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 30 }} />
  </span>
}

export function ProfileCompleteness({ percent, ring = false }: { percent: number; ring?: boolean }) {
  const reducedMotion = useReducedMotion()
  const circumference = 2 * Math.PI * 17
  if (ring) return <div className="advocate-completeness">
    <svg className="advocate-completeness-ring" viewBox="0 0 40 40" aria-hidden="true">
      <circle className="advocate-ring-track" cx="20" cy="20" r="17" />
      <motion.circle className="advocate-ring-progress" cx="20" cy="20" r="17"
        transform="rotate(-90 20 20)" strokeLinecap="round" strokeDasharray={circumference}
        initial={reducedMotion ? false : { strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: circumference * (1 - percent / 100) }}
        transition={{ duration: reducedMotion ? 0 : 1 }} />
    </svg>
    <span>{percent}% complete</span>
  </div>
  return <div className="settings-completeness">
    <span>{percent}% complete</span>
    <span className="settings-completeness-track" aria-hidden="true">
      <motion.span initial={reducedMotion ? false : { scaleX: 0 }} animate={{ scaleX: percent / 100 }}
        transition={{ duration: reducedMotion ? 0 : 1 }} />
    </span>
  </div>
}
