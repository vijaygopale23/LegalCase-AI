import { ArrowUpRight, BookOpen } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

const visible = { opacity: 1, y: 0 }

export function ResearchLanding({ questions, onChoose }: { questions: string[]; onChoose: (question: string) => void }) {
  const reducedMotion = useReducedMotion()
  return <div className="chat-landing research-landing">
    <motion.span className="research-landing-icon" aria-hidden="true" initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.24 }}><BookOpen size={30} /></motion.span>
    <motion.h2 initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={visible} transition={{ duration: 0.24 }}>
      Research a legal question
    </motion.h2>
    <motion.p initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.24, delay: 0.07 }}>
      Look up Indian statutes and judgments, or select an authorized case to examine its evidence.
    </motion.p>
    <div className="chat-suggestions">{questions.map((text, index) => <motion.button type="button" key={text}
      initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={visible}
      transition={{ duration: 0.25, delay: 0.12 + index * 0.07 }}
      whileHover={reducedMotion ? undefined : { y: -2, transition: { duration: 0.15 } }}
      whileTap={reducedMotion ? undefined : { scale: 0.99, transition: { duration: 0.12 } }}
      onClick={() => onChoose(text)}>
      <span>{text}</span><ArrowUpRight size={15} aria-hidden="true" />
    </motion.button>)}</div>
  </div>
}

export function ResearchAvatar() {
  return <span className="research-avatar" aria-hidden="true"><BookOpen size={17} /></span>
}

export function ResearchTypingDots() {
  return <span className="research-typing-dots" aria-hidden="true"><i /><i /><i /></span>
}
