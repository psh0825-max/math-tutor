import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 애니메이션 지연 유틸리티
export function getStaggerDelay(index: number, baseDelay: number = 60): string {
  return `${index * baseDelay}ms`;
}

// 난이도별 색상 매핑
export const difficultyColors = {
  1: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  2: 'bg-blue-100 text-blue-700 border-blue-200', 
  3: 'bg-amber-100 text-amber-700 border-amber-200',
  4: 'bg-orange-100 text-orange-700 border-orange-200',
  5: 'bg-red-100 text-red-700 border-red-200',
} as const;

// 과목별 색상 매핑
export const subjectColors = {
  '대수': 'bg-blue-500',
  '기하': 'bg-purple-500',
  '미적분': 'bg-red-500',
  '확률과 통계': 'bg-green-500',
  '수학I': 'bg-indigo-500',
  '수학II': 'bg-cyan-500',
} as const;

// 그레이드명 매핑
export const gradeNames = {
  'elem4': '초등 4학년',
  'elem5': '초등 5학년', 
  'elem6': '초등 6학년',
  'mid1': '중1',
  'mid2': '중2',
  'mid3': '중3',
  'high1': '고1',
  'high2': '고2',
  'high3': '고3',
} as const;