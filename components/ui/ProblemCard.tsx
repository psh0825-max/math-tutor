'use client'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { DifficultyBadge, SubjectBadge } from './Badge'
import { Card } from './Card'

interface ProblemCardProps {
  title: string
  difficulty: 1 | 2 | 3 | 4 | 5
  subject?: string
  description?: string
  progress?: number
  xp?: number
  isCompleted?: boolean
  onClick?: () => void
  className?: string
  delay?: number
}

export function ProblemCard({
  title,
  difficulty,
  subject,
  description,
  progress,
  xp,
  isCompleted = false,
  onClick,
  className,
  delay = 0
}: ProblemCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.5, 
        delay,
        ease: [0.25, 0.46, 0.45, 0.94] 
      }}
      whileHover={{ 
        y: -8,
        scale: 1.02,
        transition: { duration: 0.2 }
      }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        'cursor-pointer relative overflow-hidden',
        className
      )}
    >
      <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl p-4 shadow-glass hover:shadow-2xl transition-all duration-300">
        {/* Completed overlay */}
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute top-2 right-2"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1], rotate: [0, 10, 0] }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs"
            >
              ✓
            </motion.div>
          </motion.div>
        )}

        {/* Header with badges */}
        <div className="flex items-start gap-2 mb-3">
          <DifficultyBadge difficulty={difficulty} />
          {subject && (
            <SubjectBadge 
              subject={subject as any} 
              className="ml-auto"
            />
          )}
        </div>

        {/* Title */}
        <h3 className="font-bold text-gray-900 text-base mb-2 leading-tight">
          {title}
        </h3>

        {/* Description */}
        {description && (
          <p className="text-sm text-gray-600 mb-3 leading-relaxed line-clamp-2">
            {description}
          </p>
        )}

        {/* Progress bar */}
        {typeof progress === 'number' && (
          <div className="mb-3">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>진행률</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, delay: delay + 0.5, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
              />
            </div>
          </div>
        )}

        {/* XP reward */}
        {xp && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.7, type: 'spring', stiffness: 500 }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg"
          >
            <motion.span
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ⭐
            </motion.span>
            {xp}XP
          </motion.div>
        )}

        {/* Hover effect gradient */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-blue-50/0 to-indigo-50/0 rounded-2xl opacity-0"
          whileHover={{
            opacity: 1,
            background: 'linear-gradient(to right, rgba(59, 130, 246, 0.05), rgba(99, 102, 241, 0.05))'
          }}
          transition={{ duration: 0.3 }}
        />
      </div>
    </motion.div>
  )
}

// 문제 목록을 위한 그리드 컨테이너
export function ProblemGrid({ children, className }: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.1
          }
        }
      }}
      className={cn(
        'grid grid-cols-1 gap-3 sm:grid-cols-2',
        className
      )}
    >
      {children}
    </motion.div>
  )
}