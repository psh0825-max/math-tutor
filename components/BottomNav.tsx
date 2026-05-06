'use client'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { NAV_ITEMS } from '@/lib/constants'
import React from 'react'
import { HomeIcon, CameraNavIcon, PenToolIcon, BarChartIcon, SettingsIcon, BookOpenIcon, NotepadIcon, TrophyIcon, UserIcon, ClipboardIcon } from './icons'

const iconMap: Record<string, (props: { size: number; color: string; filled: boolean }) => React.ReactNode> = {
  'home': (p) => <HomeIcon size={p.size} color={p.color} filled={p.filled} />,
  'camera': (p) => <CameraNavIcon size={p.size} color={p.color} filled={p.filled} />,
  'pen-tool': (p) => <PenToolIcon size={p.size} color={p.color} filled={p.filled} />,
  'bar-chart': (p) => <BarChartIcon size={p.size} color={p.color} />,
  'settings': (p) => <SettingsIcon size={p.size} color={p.color} filled={p.filled} />,
  'book-open': (p) => <BookOpenIcon size={p.size} color={p.color} filled={p.filled} />,
  'clipboard': (p) => <ClipboardIcon size={p.size} color={p.color} filled={p.filled} />,
  'notepad': (p) => <NotepadIcon size={p.size} color={p.color} filled={p.filled} />,
  'trophy': (p) => <TrophyIcon size={p.size} color={p.color} filled={p.filled} />,
  'user': (p) => <UserIcon size={p.size} color={p.color} filled={p.filled} />,
}

export default function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()

  if (pathname === '/profile') return null
  if (pathname === '/privacy' || pathname === '/terms') return null

  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      aria-label="메인 네비게이션"
      className="fixed bottom-0 left-0 right-0 z-[1000] max-w-[448px] mx-auto"
      style={{
        background: 'var(--nav-bg)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '1px solid var(--nav-border)',
        boxShadow: '0 -4px 30px rgba(0,0,0,0.3)',
      }}
    >
      <div className="flex justify-around items-center pt-2 pb-[max(8px,env(safe-area-inset-bottom))]">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.path
          const IconRenderer = iconMap[item.icon]

          return (
            <motion.button
              key={item.path}
              onClick={() => router.push(item.path)}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className="relative flex flex-col items-center gap-1 bg-transparent border-none cursor-pointer px-3 py-1 rounded-xl min-h-[44px] justify-center"
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: active ? 1 : 1.05 }}
              transition={{ type: 'spring', stiffness: 400, damping: 17 }}
            >
              <AnimatePresence>
                {active && (
                  <motion.div
                    layoutId="activeTab"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute inset-0 rounded-xl"
                    style={{
                      background: 'linear-gradient(135deg, rgba(251,146,60,0.18), rgba(244,114,182,0.12))',
                      border: '1px solid rgba(251,146,60,0.2)',
                    }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </AnimatePresence>

              <motion.div
                animate={{
                  scale: active ? [1, 1.2, 1] : 1,
                  y: active ? [0, -2, 0] : 0
                }}
                transition={{
                  duration: active ? 0.6 : 0.2,
                  ease: 'easeOut'
                }}
                className="relative z-10"
              >
                {IconRenderer && IconRenderer({
                  size: 22,
                  color: active ? '#fb923c' : 'var(--text-muted)',
                  filled: active,
                })}
              </motion.div>

              <motion.span
                animate={{
                  color: active ? '#fb923c' : 'var(--text-muted)',
                  fontWeight: active ? 700 : 500,
                  y: active ? [0, -1, 0] : 0
                }}
                transition={{ duration: 0.2 }}
                className="text-[10px] relative z-10"
              >
                {item.label}
              </motion.span>

              <AnimatePresence>
                {active && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute -bottom-1 w-1 h-1 rounded-full z-10"
                    style={{ background: 'linear-gradient(135deg, #fb923c, #f472b6)' }}
                  />
                )}
              </AnimatePresence>
            </motion.button>
          )
        })}
      </div>

      <motion.div
        className="absolute inset-x-0 bottom-full h-4 pointer-events-none"
        style={{ background: 'linear-gradient(to top, rgba(10,10,20,0.4), transparent)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      />
    </motion.nav>
  )
}
