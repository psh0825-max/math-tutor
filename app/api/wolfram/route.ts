import { NextRequest, NextResponse } from 'next/server'
import { rateLimit, getClientIP } from '@/lib/rate-limit'

const WOLFRAM_APP_ID = process.env.WOLFRAM_APP_ID || ''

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

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: '잘못된 요청이에요' }, { status: 400 })
    }

    const { query } = body

    // Input validation
    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: '수식을 입력해주세요' }, { status: 400 })
    }
    if (query.length > 500) {
      return NextResponse.json({ error: '수식이 너무 길어요 (최대 500자)' }, { status: 400 })
    }

    if (!WOLFRAM_APP_ID) {
      return NextResponse.json({ 
        error: 'Wolfram Alpha API 키가 설정되지 않았어요. 환경변수 WOLFRAM_APP_ID를 설정해주세요.',
        needsSetup: true 
      }, { status: 503 })
    }

    const encoded = encodeURIComponent(query)
    const url = `https://api.wolframalpha.com/v2/query?input=${encoded}&appid=${WOLFRAM_APP_ID}&format=plaintext,image&output=JSON&podstate=Step-by-step+solution`

    const response = await fetch(url)
    const data = await response.json()

    if (!data.queryresult || !data.queryresult.success) {
      return NextResponse.json({ 
        error: '이 수식을 이해하지 못했어요. 다른 형태로 입력해보세요.',
        suggestion: '예: x^2 + 3x + 2 = 0, integrate x^2, derivative of sin(x)'
      }, { status: 400 })
    }

    const pods = data.queryresult.pods || []
    const result: {
      input: string | null
      solution: string | null
      steps: string | null
      graph: string | null
      allPods: { title: string; text: string | null; image: string | null }[]
    } = {
      input: null,
      solution: null,
      steps: null,
      graph: null,
      allPods: []
    }

    for (const pod of pods) {
      const title = pod.title || ''
      const subpods = pod.subpods || []
      
      const text = subpods.map((sp: any) => sp.plaintext).filter(Boolean).join('\n')
      const image = subpods[0]?.img?.src || null

      result.allPods.push({ title, text: text || null, image })

      if (title === 'Input' || title === 'Input interpretation') {
        result.input = text
      } else if (title === 'Result' || title === 'Solution' || title === 'Exact result' || title === 'Real solution' || title === 'Real solutions') {
        result.solution = text
      } else if (title.includes('Step-by-step') || title.includes('step')) {
        result.steps = text
      } else if (title === 'Plot' || title === 'Plots' || title.includes('plot') || title.includes('graph')) {
        result.graph = image
      }
    }

    return NextResponse.json({
      success: true,
      ...result
    })
  } catch (error: any) {
    console.error('Wolfram API error:', error)
    return NextResponse.json({ error: 'Wolfram Alpha 연동 오류가 발생했어요' }, { status: 500 })
  }
}
