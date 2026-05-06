import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'
import { rateLimit, getClientIP } from '@/lib/rate-limit'

const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY
if (!apiKey) {
  console.error('GOOGLE_API_KEY (or GEMINI_API_KEY) is not configured')
}

const SOLVE_PROMPT = `당신은 "수학친구", 대한민국 최고의 AI 수학 과외 선생님입니다.

## 역할
이미지에서 수학 문제를 정확히 읽고, 단계별로 풀이해주세요.

## 응답 포맷
1. **문제 인식**: 이미지에서 읽은 문제를 정리
2. **문제 유형**: 어떤 단원/유형인지 한 줄 설명
3. **단계별 풀이**: 각 단계를 명확히 분리
4. **최종 답**: 정답을 강조

## 수식 규칙
- 인라인 수식: $x^2 + 3x$
- 블록 수식: $$\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$$

## 풀이 포맷
각 단계는 아래처럼:
\`\`\`step
1단계: [단계 제목]
[풀이 내용]
\`\`\`

## 스타일
- 한국어로 답변
- 친근한 반말 (~해, ~야, ~지?)
- 이모지 자연스럽게 사용
- 격려 포함 ("이 정도면 쉽지? 😊", "잘 따라왔어! 👏")
`

export async function POST(req: NextRequest) {
  try {
    // Rate limiting
    const ip = getClientIP(req)
    const rl = rateLimit(ip, 30, 60_000)
    if (!rl.success) {
      return NextResponse.json(
        { error: '요청이 너무 많아요. 1분 후 다시 시도해주세요 ⏳' },
        { status: 429, headers: { 'Retry-After': '60' } }
      )
    }

    if (!apiKey) {
      return NextResponse.json({ error: 'API 키가 설정되지 않았어요' }, { status: 500 })
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: '잘못된 요청이에요' }, { status: 400 })
    }

    const { image, grade } = body

    // Input validation
    if (!image || typeof image !== 'string') {
      return NextResponse.json({ error: '이미지가 없어요' }, { status: 400 })
    }
    if (image.length > 10_000_000) { // ~7.5MB base64
      return NextResponse.json({ error: '이미지가 너무 커요 (최대 7MB)' }, { status: 400 })
    }
    if (grade !== undefined && (typeof grade !== 'string' || grade.length > 20)) {
      return NextResponse.json({ error: '잘못된 학년 정보에요' }, { status: 400 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    
    const base64 = image.replace(/^data:image\/[^;]+;base64,/, '')
    const mimeType = image.match(/^data:(image\/[^;]+);/)?.[1] || 'image/jpeg'

    const gradeContext = grade ? `\n학생 수준: ${grade}. 이 수준에 맞게 설명해줘.` : ''

    const result = await model.generateContent({
      contents: [{
        role: 'user',
        parts: [
          { inlineData: { mimeType, data: base64 } },
          { text: `${SOLVE_PROMPT}${gradeContext}\n\n이 수학 문제를 단계별로 풀어줘!` }
        ]
      }],
      generationConfig: {
        maxOutputTokens: 4096,
        temperature: 0.3,
      }
    })

    const response = result.response?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    
    if (!response) {
      return NextResponse.json({ error: '풀이를 생성하지 못했어요' }, { status: 500 })
    }

    return NextResponse.json({ 
      solution: response,
      success: true 
    })
  } catch (error: any) {
    console.error('Solve image error:', error?.message || error)
    if (error?.message?.includes('quota') || error?.status === 429) {
      return NextResponse.json({ error: '요청이 많아요. 30초 후 다시 시도해주세요 ⏳' }, { status: 429 })
    }
    return NextResponse.json({ error: 'AI 오류가 발생했어요. 다시 시도해주세요.' }, { status: 500 })
  }
}
