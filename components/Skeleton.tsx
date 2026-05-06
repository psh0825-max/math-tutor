'use client'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  borderRadius?: string | number
  className?: string
}

export default function Skeleton({ 
  width = '100%', 
  height = 20, 
  borderRadius = 8, 
  className 
}: SkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        'relative overflow-hidden bg-gray-200 dark:bg-gray-700',
        className
      )}
      style={{ width, height, borderRadius }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        animate={{
          x: ['-100%', '100%']
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      />
    </motion.div>
  )
}

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl p-4 mb-3 shadow-glass"
    >
      <Skeleton 
        width="60%" 
        height={16} 
        borderRadius={8}
        className="mb-3" 
      />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          width={i === lines - 1 ? '40%' : '100%'}
          height={12}
          borderRadius={6}
          className={i < lines - 1 ? 'mb-2' : ''}
        />
      ))}
    </motion.div>
  )
}

export function SkeletonProblem() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Difficulty Badge Skeleton */}
      <Skeleton 
        width={80} 
        height={24} 
        borderRadius={12}
        className="mb-4" 
      />
      
      {/* Problem Card Skeleton */}
      <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl p-4 mb-4 shadow-glass">
        <Skeleton width="90%" height={14} className="mb-3" />
        <Skeleton width="70%" height={14} className="mb-3" />
        <Skeleton width="50%" height={14} />
      </div>
      
      {/* Answer Options Skeleton */}
      {[1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1, duration: 0.4 }}
        >
          <Skeleton
            height={48}
            borderRadius={12}
            className="mb-2"
          />
        </motion.div>
      ))}
    </motion.div>
  )
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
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
      className="grid grid-cols-2 gap-3"
    >
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          variants={{
            hidden: { opacity: 0, scale: 0.8 },
            visible: { 
              opacity: 1, 
              scale: 1,
              transition: { duration: 0.4 }
            }
          }}
        >
          <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl p-4 shadow-glass">
            <Skeleton width="100%" height={60} borderRadius={8} className="mb-3" />
            <Skeleton width="70%" height={12} className="mb-2" />
            <Skeleton width="50%" height={10} />
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}