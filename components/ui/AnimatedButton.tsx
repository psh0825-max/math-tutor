'use client'
import { motion, HTMLMotionProps } from 'framer-motion'
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AnimatedButtonProps extends HTMLMotionProps<'button'> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

export const AnimatedButton = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  className,
  ...props 
}: AnimatedButtonProps) => {
  const baseClasses = cn(
    'relative overflow-hidden font-semibold rounded-2xl transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
    {
      'px-6 py-3 text-base': size === 'md',
      'px-4 py-2 text-sm': size === 'sm', 
      'px-8 py-4 text-lg': size === 'lg',
    },
    {
      'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-primary': variant === 'primary',
      'bg-white/10 backdrop-blur-sm border border-white/20 text-gray-700': variant === 'secondary',
      'bg-transparent text-gray-600 hover:bg-gray-100': variant === 'ghost',
    },
    className
  )

  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={baseClasses}
      {...props}
    >
      <motion.div
        className="relative z-10"
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.div>
      
      {/* Gradient overlay on hover */}
      {variant === 'primary' && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 opacity-0"
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        />
      )}
    </motion.button>
  )
}