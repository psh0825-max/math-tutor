import { NextRequest, NextResponse } from 'next/server'
import { rateLimit, getClientIP } from '@/lib/rate-limit'

async function getAccessToken(): Promise<string> {
  const res = await fetch(
    'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
    { headers: { 'Metadata-Flavor': 'Google' } }
  )
  if (!res.ok) throw new Error('No token')
  return (await res.json()).access_token
}

function clean(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/\$\$[\s\S]*?\$\$/g, '')
    .replace(/\$[^$]+?\$/g, '')
    .replace(/\*\*/g, '')
    // Remove ALL emojis
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200)
}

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

    const { text } = body

    // Input validation
    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'No text' }, { status: 400 })
    }
    if (text.length > 5000) {
      return NextResponse.json({ error: '텍스트가 너무 길어요 (최대 5000자)' }, { status: 400 })
    }

    const c = clean(text)
    if (!c) return NextResponse.json({ error: 'Empty' }, { status: 400 })

    const token = await getAccessToken()

    // Chirp 3: HD — most natural voice (Kore = warm female)
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        input: { text: c },
        voice: {
          languageCode: 'ko-KR',
          name: 'ko-KR-Chirp3-HD-Kore',
        },
        audioConfig: {
          audioEncoding: 'MP3',
          sampleRateHertz: 24000,
        },
      }),
    })

    if (!r.ok) {
      // Fallback to Neural2 if Chirp3 fails
      console.error('Chirp3 failed, trying Neural2 fallback')
      const r2 = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          input: { text: c },
          voice: { languageCode: 'ko-KR', name: 'ko-KR-Neural2-A' },
          audioConfig: { audioEncoding: 'MP3', sampleRateHertz: 24000 },
        }),
      })
      if (!r2.ok) return NextResponse.json({ error: 'TTS fail' }, { status: 500 })
      const d2 = await r2.json()
      return new NextResponse(Buffer.from(d2.audioContent, 'base64'), { headers: { 'Content-Type': 'audio/mpeg' } })
    }

    const d = await r.json()
    return new NextResponse(Buffer.from(d.audioContent, 'base64'), { headers: { 'Content-Type': 'audio/mpeg' } })
  } catch (e: any) {
    console.error('TTS error:', e?.message)
    return NextResponse.json({ error: 'TTS error' }, { status: 500 })
  }
}
