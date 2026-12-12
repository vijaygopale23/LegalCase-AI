import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'

type AvatarProps = {
  name: string
  imageUrl?: string | null
  size?: number
  className?: string
  initials?: string
  alt?: string
  decorative?: boolean
}

function AvatarPhoto({ url, alt }: { url: string; alt: string }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const reducedMotion = useReducedMotion()

  if (failed) return null
  return <motion.img src={url} alt={alt} className="absolute inset-0 h-full w-full rounded-full object-cover"
    initial={false} animate={{ opacity: loaded ? 1 : 0, scale: loaded || reducedMotion ? 1 : 0.9 }}
    transition={{ duration: reducedMotion ? 0 : 0.22 }}
    onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
}

export function Avatar({ name, imageUrl, size, className = '', initials, alt = '', decorative = true }: AvatarProps) {
  const fallback = initials ?? name.split(' ').slice(0, 2).map(part => part[0]).join('')
  return <span className={'relative overflow-hidden rounded-full ' + className}
    style={size === undefined ? undefined : { width: size, height: size }}
    aria-hidden={decorative || undefined}>
    <span aria-hidden={decorative || Boolean(alt) || undefined}>{fallback}</span>
    {imageUrl && <AvatarPhoto key={imageUrl} url={imageUrl} alt={alt} />}
  </span>
}
