'use client'
import { motion } from 'framer-motion'
import { AnimatedButton } from './ui/AnimatedButton'
import { FadeInUp, ScaleIn } from './ui/AnimatedContainer'

interface EmptyStateProps {
  type: 'history' | 'wrong-notes' | 'achievements' | 'search' | 'custom'
  title?: string
  description?: string
  actionLabel?: string
  onAction?: () => void
}

const configs = {
  history: {
    emoji: '📚',
    img: '/empty-start.png',
    title: '아직 풀어본 문제가 없어요!',
    description: '학습 탭에서 첫 문제를 찍어보세요\n지금 시작하면 50XP를 드려요! ✨',
    actionLabel: '문제 풀러 가기',
  },
  'wrong-notes': {
    emoji: '🎯',
    img: '/empty-perfect.png',
    title: '완벽해요! 틀린 문제가 없네요',
    description: '연습문제를 풀다가 틀리면\n여기에 자동 저장되어 복습할 수 있어요',
    actionLabel: '연습하러 가기',
  },
  achievements: {
    emoji: '🏆',
    img: '/empty-start.png',
    title: '첫 배지를 향해 출발!',
    description: '문제를 풀고 배지를 수집해보세요\n친구들과 경쟁해보는 건 어때요?',
    actionLabel: '학습 시작하기',
  },
  search: {
    emoji: '🔍',
    img: '/empty-start.png',
    title: '검색 결과가 없어요',
    description: '다른 키워드로 검색하거나\n문제 유형을 바꿔보세요',
    actionLabel: undefined,
  },
  custom: {
    emoji: '✨',
    img: '/empty-start.png',
    title: '',
    description: '',
    actionLabel: undefined,
  },
}

export default function EmptyState({ 
  type, 
  title, 
  description, 
  actionLabel, 
  onAction 
}: EmptyStateProps) {
  const config = configs[type]
  const displayTitle = title || config.title
  const displayDesc = description || config.description
  const displayAction = actionLabel || config.actionLabel

  return (
    <div className="text-center py-12 px-6">
      {/* Floating emoji */}
      <ScaleIn delay={0.2}>
        <motion.div
          className="text-6xl mb-6 inline-block"
          animate={{
            y: [0, -10, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        >
          {config.emoji}
        </motion.div>
      </ScaleIn>

      {/* Illustration */}
      <FadeInUp delay={0.4}>
        <motion.img
          src={config.img}
          alt=""
          className="w-28 h-28 object-contain mx-auto mb-6 opacity-90"
          whileHover={{ scale: 1.1, rotate: 2 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        />
      </FadeInUp>

      {/* Title with gradient */}
      <FadeInUp delay={0.6}>
        <h3 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-3">
          {displayTitle}
        </h3>
      </FadeInUp>

      {/* Description */}
      <FadeInUp delay={0.8}>
        <p className="text-sm text-gray-500 leading-relaxed mb-8 whitespace-pre-line max-w-xs mx-auto">
          {displayDesc}
        </p>
      </FadeInUp>

      {/* Action button */}
      {displayAction && onAction && (
        <FadeInUp delay={1.0}>
          <AnimatedButton
            onClick={onAction}
            variant="primary"
            size="md"
            className="px-6 py-3 shadow-xl"
          >
            <span className="flex items-center gap-2">
              {displayAction}
              <motion.span
                animate={{ x: [0, 3, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                →
              </motion.span>
            </span>
          </AnimatedButton>
        </FadeInUp>
      )}

      {/* Decorative elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full opacity-20"
            style={{
              top: `${20 + i * 30}%`,
              left: `${10 + i * 25}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 3 + i,
              repeat: Infinity,
              delay: i * 0.5,
            }}
          />
        ))}
      </div>
    </div>
  )
}