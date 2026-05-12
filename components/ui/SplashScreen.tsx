'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export function SplashScreen() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 1600)
    return () => clearTimeout(t)
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#f5f5f5] dark:bg-[#0a0a0a]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="flex flex-col items-center gap-3"
          >
            <span className="font-sans text-[32px] font-bold tracking-tight text-[#0a0a0a] dark:text-white">
              Expense
            </span>
            <span className="font-sans text-[11px] tracking-[0.2em] uppercase text-black/40 dark:text-white/40">
              Track · Budget · Save
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
