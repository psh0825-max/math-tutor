'use client'
import { useState, useEffect } from 'react'

// Pre-render KaTeX to string (NOT DOM mutation)
let katexMod: any = null
async function loadKatex() {
  if (!katexMod) katexMod = (await import('katex')).default
  return katexMod
}

function escapeHtml(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function renderText(t: string): string {
  let h = escapeHtml(t)
    .replace(/```step\n?([\s\S]*?)```/g, '<div class="blk sb"><div class="bl">📝 풀이</div>$1</div>')
    .replace(/```formula\n?([\s\S]*?)```/g, '<div class="blk fb"><div class="bl">📐 공식</div>$1</div>')
    .replace(/```tip\n?([\s\S]*?)```/g, '<div class="blk tb"><div class="bl">💡 팁</div>$1</div>')
    .replace(/\[STEP\](.*?)\[\/STEP\]/g, '<div class="blk sb">$1</div>')
    .replace(/\[FORMULA\](.*?)\[\/FORMULA\]/g, '<div class="blk fb">$1</div>')
    .replace(/\[HIGHLIGHT\](.*?)\[\/HIGHLIGHT\]/g, '<mark class="hl">$1</mark>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>')
  return h
}

async function renderWithKatex(text: string): Promise<string> {
  try {
    const k = await loadKatex()
    let h = renderText(text)
    // Block math $$...$$
    h = h.replace(/\$\$([\s\S]*?)\$\$/g, (_, t: string) => {
      try {
        return k.renderToString(t.trim().replace(/<br\/>/g, '\n'), { displayMode: true, throwOnError: false })
      } catch { return t }
    })
    // Inline math $...$
    h = h.replace(/\$([^$\n]+?)\$/g, (_, t: string) => {
      try {
        return k.renderToString(t.trim(), { displayMode: false, throwOnError: false })
      } catch { return t }
    })
    return h
  } catch {
    return renderText(text)
  }
}

export default function MathRenderer({ text }: { text: string }) {
  const [html, setHtml] = useState(() => renderText(text))

  useEffect(() => {
    renderWithKatex(text).then(setHtml)
  }, [text])

  return <div dangerouslySetInnerHTML={{ __html: html }} />
}

// 음성용 텍스트 정리
export function stripForVoice(t: string): string {
  return t
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/\$\$[\s\S]*?\$\$/g, '')
    .replace(/\$[^$]+?\$/g, '')
    .replace(/\*\*/g, '')
    .trim()
}
