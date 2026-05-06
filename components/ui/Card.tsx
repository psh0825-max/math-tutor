'use client'
import { motion, HTMLMotionProps } from 'framer-motion'
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends HTMLMotionProps<'div'> {
  children: ReactNode
  variant?: 'glass' | 'solid' | 'gradient'
  hover?: boolean
  className?: string
}

export const Card = ({ 
  children, 
  variant = 'glass', 
  hover = true,
  className,
  ...props 
}: CardProps) => {
  const baseClasses = cn(
    'rounded-2xl border transition-all duration-200',
    {
      'bg-white/80 backdrop-blur-sm border-white/20 shadow-glass': variant === 'glass',
      'bg-white border-gray-200 shadow-lg': variant === 'solid',
      'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200': variant === 'gradient',
    },
    className
  )

  const hoverAnimation = hover ? {
    whileHover: { 
      y: -4,
      boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
      transition: { duration: 0.2 }
    }
  } : {}

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={baseClasses}
      {...hoverAnimation}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export const FeatureCard = ({ 
  image, 
  title, 
  description, 
  delay = 0 
}: {
  image: string
  title: string
  description: string  
  delay?: number
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      whileHover={{ 
        y: -4,
        transition: { duration: 0.2 }
      }}
      className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl p-5 
                 shadow-glass hover:shadow-xl transition-all duration-200"
    >
      <div className="flex items-center gap-4">
        <motion.img
          src={image}
          alt={title}
          className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
          whileHover={{ scale: 1.05, rotate: 2 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        />
        <div>
          <h3 className="font-bold text-gray-900 mb-1">{title}</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
        </div>
      </div>
    </motion.div>
  )
}