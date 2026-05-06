'use client'
import { motion } from 'framer-motion'
import { cn, difficultyColors, subjectColors } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'difficulty' | 'subject' | 'success' | 'warning' | 'error'
  difficulty?: 1 | 2 | 3 | 4 | 5
  subject?: keyof typeof subjectColors
  size?: 'sm' | 'md' | 'lg'
  className?: string
  animate?: boolean
}

export function Badge({ 
  children, 
  variant = 'default', 
  difficulty,
  subject,
  size = 'md',
  className,
  animate = true
}: BadgeProps) {
  const baseClasses = cn(
    'inline-flex items-center justify-center rounded-full font-semibold transition-all duration-200',
    {
      'px-2 py-1 text-xs': size === 'sm',
      'px-3 py-1.5 text-sm': size === 'md', 
      'px-4 py-2 text-base': size === 'lg',
    },
    className
  )

  // 난이도별 색상
  if (variant === 'difficulty' && difficulty) {
    const difficultyClass = difficultyColors[difficulty]
    const Component = animate ? motion.span : 'span'
    
    return (
      <Component
        className={cn(baseClasses, difficultyClass, 'border')}
        {...(animate && {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 1 },
          transition: { type: 'spring', stiffness: 500, damping: 30 },
          whileHover: { scale: 1.05 },
          whileTap: { scale: 0.95 }
        })}
      >
        <span className="flex items-center gap-1">
          {'★'.repeat(difficulty)}
          <span className="ml-1">{children}</span>
        </span>
      </Component>
    )
  }

  // 과목별 색상
  if (variant === 'subject' && subject && subject in subjectColors) {
    const subjectColor = subjectColors[subject]
    const Component = animate ? motion.span : 'span'
    
    return (
      <Component
        className={cn(baseClasses, subjectColor, 'text-white')}
        {...(animate && {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 1 },
          transition: { type: 'spring', stiffness: 500, damping: 30 },
          whileHover: { scale: 1.05 },
          whileTap: { scale: 0.95 }
        })}
      >
        {children}
      </Component>
    )
  }

  // 기본 variant 색상
  const variantClasses = {
    default: 'bg-gray-100 text-gray-700',
    success: 'bg-green-100 text-green-700 border border-green-200',
    warning: 'bg-orange-100 text-orange-700 border border-orange-200', 
    error: 'bg-red-100 text-red-700 border border-red-200',
  }

  const Component = animate ? motion.span : 'span'
  
  return (
    <Component
      className={cn(baseClasses, variantClasses[variant as keyof typeof variantClasses])}
      {...(animate && {
        initial: { scale: 0, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        transition: { type: 'spring', stiffness: 500, damping: 30 },
        whileHover: { scale: 1.05 },
        whileTap: { scale: 0.95 }
      })}
    >
      {children}
    </Component>
  )
}

export function DifficultyBadge({ difficulty, className }: { 
  difficulty: 1 | 2 | 3 | 4 | 5
  className?: string 
}) {
  const labels = {
    1: '쉬움',
    2: '보통', 
    3: '어려움',
    4: '매우 어려움',
    5: '극한',
  }

  return (
    <Badge
      variant="difficulty"
      difficulty={difficulty}
      size="sm"
      className={className}
    >
      {labels[difficulty]}
    </Badge>
  )
}

export function SubjectBadge({ subject, className }: { 
  subject: keyof typeof subjectColors
  className?: string 
}) {
  return (
    <Badge
      variant="subject"
      subject={subject}
      size="sm"
      className={className}
    >
      {subject}
    </Badge>
  )
}