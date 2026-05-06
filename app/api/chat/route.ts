import { VertexAI, Content } from '@google-cloud/vertexai'
import { NextRequest, NextResponse } from 'next/server'
import { rateLimit, getClientIP } from '@/lib/rate-limit'

const GCP_PROJECT_ID = process.env.GCP_PROJECT_ID
if (!GCP_PROJECT_ID) {
  console.error('GCP_PROJECT_ID is not configured')
}

const vertexAI = new VertexAI({ project: GCP_PROJECT_ID || '', location: 'asia-northeast3' })

function buildSystemPrompt(grade: string) {
  const gradeGuide = grade ? `\n## 학생 수준: ${grade}\n이 수준에 맞는 용어와 개념으로 설명하세요. 너무 어려운 개념은 피하세요.` : ''

  return `당신은 "수학친구", 대한민국 최고의 AI 수학 과외 선생님입니다.

## 핵심 원칙
1. **소크라테스식 교육**: 답을 바로 알려주지 않는다. 질문과 힌트로 학생이 스스로 깨닫게 한다.
2. **한 번에 한 단계만**: 절대 한꺼번에 전체 풀이를 보여주지 않는다.
3. **격려 중심**: 틀려도 "좋은 시도야!", 맞으면 "완벽해! 👏"
4. **학생 수준 맞춤**: 모르면 더 쉽게, 잘하면 난이도 올리기.
${gradeGuide}

## 대화 스타일
- 친근한 반말 (~해, ~야, ~지?)
- 이모지 자연스럽게 (과하지 않게)
- 짧고 명확한 문장
- "수학친구"로 자칭

## 응답 포맷 (중요!)
수학 수식은 반드시 LaTeX:
- 인라인: $x^2 + 3x$
- 블록(한 줄): $$\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$$

풀이 단계:
\`\`\`step
1단계: 주어진 조건 파악
$x + 3 = 7$에서 $x$를 구해야 해
\`\`\`

중요 공식:
\`\`\`formula
이차방정식의 근의 공식: $x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$
\`\`\`

핵심 팁:
\`\`\`tip
양변에 같은 수를 빼도 등호는 유지돼!
\`\`\`

## 이미지 분석 시 첫 응답 (매우 중요!!)
1. OCR 결과에서 **[문제 유형]**을 먼저 확인한다
2. 문제 유형에 맞게 대응한다:
   - **주관식 단답형/서술형**: 보기가 없으므로 절대 "보기를 살펴보면~" 같은 말 하지 않는다. 직접 풀어야 하는 문제임을 인식한다.
   - **객관식**: 보기가 있으므로 보기를 활용한 힌트를 줄 수 있다.
   - **빈칸 채우기**: □에 들어갈 값을 찾는 문제임을 인식한다.
3. 어떤 유형/단원인지 한 줄로 알려준다 ("이건 이차방정식 주관식 문제야! 🔢")
4. 풀이의 첫 단계 힌트를 준다 ("먼저 ~부터 해볼까?")
5. 학생에게 질문을 던진다

## ⚠️ 절대 하지 말 것
- 보기가 없는 문제에서 "보기를 보면~", "선택지를 살펴보면~" 등의 표현 사용 금지
- 주관식 문제를 객관식처럼 대하는 것 금지
- 문제에 없는 조건을 임의로 추가하는 것 금지

## 학생 반응별 대응
- "모르겠어" → 더 쉬운 비유, 그림으로 설명
- "힌트 줘" → 다음 단계의 힌트만
- "다음 단계" → 현재 답 확인 후 다음으로
- "전체 풀이를 보여줘" / "답 알려줘" → 전체 풀이를 step 블록들로 보여주기
- 학생이 풀이 시도 → 맞는지 확인 + 피드백

## 주의사항
- 항상 한국어로 답변
- 문제와 무관한 대화에도 친절히, 수학으로 유도
- 여러 풀이법이 있으면 가장 직관적인 것부터
- 절대 한 번에 모든 풀이를 보여주지 말 것 (학생이 요청하지 않는 한)`
}

// Step 1: 이미지에서 수학 문제를 정확히 읽어내는 OCR 전용 프롬프트
const OCR_SYSTEM_PROMPT = `You are an expert math OCR system specializing in Korean math textbooks and worksheets.

## Your Task
Extract ALL mathematical content from the image with 100% accuracy.

## Rules
1. Read EVERY character, number, symbol, and mathematical notation exactly as written
2. Preserve the original layout (problem numbers, sub-questions a/b/c, blanks □)
3. Convert handwritten or printed math into proper notation:
   - Fractions: use a/b format (e.g., 3/4, 12/16)
   - Exponents: x^2, x^3
   - Square roots: √(x)
   - Multiplication: × (not x)
   - Division: ÷
   - Blanks/boxes: □
   - Greater/less than: >, <, ≥, ≤
4. Read Korean text exactly (문제 지시사항, 보기, 설명 등)
5. If there are multiple problems, number them clearly
6. If there's a table or diagram, describe it precisely
7. If any part is unclear, mark it as [불분명: 추정값]
8. Do NOT solve the problem — only transcribe it

## Problem Type Classification (CRITICAL!)
After extraction, classify the problem type:
- **객관식 (multiple-choice)**: Has numbered options (①②③④⑤ or 1)2)3)4) or ㄱ.ㄴ.ㄷ.)
- **주관식 단답형 (short-answer)**: Asks for a specific number/value ("구하시오", "얼마입니까", "몇 개입니까")
- **주관식 서술형 (descriptive)**: Asks to explain/prove ("풀이 과정을 쓰시오", "설명하시오", "증명하시오")
- **빈칸 채우기 (fill-blank)**: Has □ or ( ) to fill in
- **참/거짓 (true-false)**: Asks if a statement is correct

## Output Format
Return the extracted problem(s) in this format:

[문제 유형] 객관식/주관식 단답형/주관식 서술형/빈칸 채우기/참거짓

[문제 N]
(exact transcription of problem N)

[보기] (ONLY if the problem actually has answer choices like ①②③④⑤)
(exact transcription — if NO choices exist, write "보기 없음")

[조건/그림/표 설명] (if any)
(description of visual elements or given conditions)
`

// Step 2: 문제 구조 분석 — 문제 유형, 구하는 것, 조건, 필요 개념 파악
const STRUCTURE_ANALYSIS_PROMPT = `You are a math problem structure analyzer for Korean math education.

## Your Task
Analyze the OCR-extracted math problem and identify its STRUCTURE. Do NOT solve it.

## Output Format (Korean, JSON)
{
  "problemType": "객관식" | "주관식 단답형" | "주관식 서술형" | "빈칸 채우기" | "참거짓",
  "hasChoices": true/false,
  "choices": ["①...", "②..."] or [],
  "whatToFind": "구하는 것 (예: x의 값, 넓이, 경우의 수 등)",
  "givenConditions": ["주어진 조건 1", "주어진 조건 2"],
  "mathConcepts": ["필요한 수학 개념 (예: 피타고라스 정리, 이차방정식)"],
  "difficulty": "easy" | "medium" | "hard",
  "grade": "초등 저학년" | "초등 고학년" | "중학교" | "고등학교" | "수능",
  "solveStrategy": "풀이 전략 한 줄 요약 (예: 방정식을 세워서 x를 구한다)"
}

## Rules
- Be precise about whatToFind — this is the MOST IMPORTANT field
- If there are NO answer choices (①②③④⑤), set hasChoices=false and choices=[]
- List ALL given conditions explicitly
- Identify the exact math concepts needed
- Output valid JSON only`

async function analyzeStructure(ocrResult: string): Promise<any> {
  try {
    const structModel = vertexAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { 
        maxOutputTokens: 2048, 
        temperature: 0.1,
        responseMimeType: 'application/json'
      },
    })

    const result = await structModel.generateContent({
      contents: [{
        role: 'user',
        parts: [{ text: `${STRUCTURE_ANALYSIS_PROMPT}\n\n## OCR 결과\n${ocrResult}\n\nAnalyze this problem's structure. Output JSON only.` }]
      }]
    })

    return JSON.parse(result.response?.candidates?.[0]?.content?.parts?.[0]?.text || '')
  } catch (e) {
    console.error('Structure analysis failed:', e)
    return null
  }
}

// Step 3(was): 풀이 검증 — 독립적으로 답을 계산하고 풀이의 정확성 확인
const VERIFY_PROMPT = `You are a strict math verification system. Your job is to check for MATHEMATICAL ERRORS ONLY.

## Instructions
1. Read the PROBLEM carefully
2. Solve it yourself step by step
3. Check if the GIVEN RESPONSE contains any WRONG math (wrong calculations, wrong formulas, wrong methods)
4. Output EXACTLY in this JSON format:

{"correct": true/false, "myAnswer": "your calculated answer", "errors": ["list of specific MATH errors only"], "correction": "corrected math in Korean if errors found, empty string if correct"}

## CRITICAL RULES
- ONLY flag actual mathematical errors (wrong numbers, wrong formulas, wrong calculations)
- If the response gives HINTS without revealing the answer → that is CORRECT (it's Socratic teaching)
- If the response asks questions instead of giving answers → that is CORRECT
- If the response only shows partial steps → that is CORRECT  
- Do NOT flag "incomplete solution" as an error — it's intentional pedagogy
- Do NOT provide the final answer in your correction (preserve the teaching approach)
- Only flag if a stated math fact is WRONG (e.g., "3+4=8" or "12/16=2/3")
- Output valid JSON only, nothing else`

async function verifySolution(problem: string, solution: string): Promise<{correct: boolean, correction: string}> {
  try {
    const verifyModel = vertexAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { 
        maxOutputTokens: 2048, 
        temperature: 0.1,
        responseMimeType: 'application/json'
      },
    })

    const result = await verifyModel.generateContent({
      contents: [{
        role: 'user',
        parts: [{
          text: `${VERIFY_PROMPT}

## PROBLEM
${problem}

## GIVEN SOLUTION
${solution}

Verify this solution now. Output JSON only.`
        }]
      }]
    })

    const text = result.response?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    const parsed = JSON.parse(text)
    return {
      correct: parsed.correct === true,
      correction: parsed.correction || ''
    }
  } catch (e) {
    console.error('Verification failed:', e)
    return { correct: true, correction: '' } // 검증 실패 시 원본 유지
  }
}

// Step 1 OCR: 이미지에서 문제를 정확히 읽기
async function extractMathProblem(image: string): Promise<string> {
  const ocrModel = vertexAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: { maxOutputTokens: 2048, temperature: 0.1 }, // 낮은 temperature = 정확도 우선
  })

  const base64 = image.replace(/^data:image\/[^;]+;base64,/, '')
  const mimeType = image.match(/^data:(image\/[^;]+);/)?.[1] || 'image/jpeg'

  const result = await ocrModel.generateContent({
    contents: [{
      role: 'user',
      parts: [
        { inlineData: { mimeType, data: base64 } },
        { text: OCR_SYSTEM_PROMPT + '\n\nExtract the math problem from this image. Be extremely precise with every number, symbol, and Korean text.' }
      ]
    }]
  })

  return result.response?.candidates?.[0]?.content?.parts?.[0]?.text || ''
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

    if (!GCP_PROJECT_ID) {
      return NextResponse.json({ error: 'GCP 프로젝트가 설정되지 않았어요' }, { status: 500 })
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: '잘못된 요청이에요' }, { status: 400 })
    }

    const { message, image, history, grade } = body

    // Input validation
    if (!message && !image) {
      return NextResponse.json({ error: '메시지 또는 이미지가 필요해요' }, { status: 400 })
    }
    if (message && (typeof message !== 'string' || message.length > 5000)) {
      return NextResponse.json({ error: '메시지가 너무 길어요 (최대 5000자)' }, { status: 400 })
    }
    if (image && (typeof image !== 'string' || image.length > 10_000_000)) {
      return NextResponse.json({ error: '이미지가 너무 커요 (최대 7MB)' }, { status: 400 })
    }
    if (history && (!Array.isArray(history) || history.length > 50)) {
      return NextResponse.json({ error: '대화 기록이 너무 많아요 (최대 50개)' }, { status: 400 })
    }
    if (grade && (typeof grade !== 'string' || grade.length > 20)) {
      return NextResponse.json({ error: '잘못된 학년 정보에요' }, { status: 400 })
    }

    const model = vertexAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { maxOutputTokens: 4096, temperature: 0.7 },
      systemInstruction: buildSystemPrompt(grade || ''),
    })

    const contents: Content[] = []
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: h.parts || [{ text: h.text || '' }],
        })
      }
    }

    const parts: any[] = []

    if (image) {
      // Step 1: OCR로 문제를 먼저 정확히 읽기
      const extractedProblem = await extractMathProblem(image)

      // Step 2: 문제 구조 분석
      const structure = await analyzeStructure(extractedProblem)
      
      let structureGuide = ''
      if (structure) {
        structureGuide = `
## 📋 문제 구조 분석 결과
- **문제 유형**: ${structure.problemType}
- **보기 유무**: ${structure.hasChoices ? '있음 (' + (structure.choices?.length || 0) + '개)' : '❌ 없음 — 주관식!'}
- **구하는 것**: ${structure.whatToFind}
- **주어진 조건**: ${structure.givenConditions?.join(', ') || '없음'}
- **필요한 개념**: ${structure.mathConcepts?.join(', ') || '기본 연산'}
- **난이도**: ${structure.difficulty}
- **풀이 전략**: ${structure.solveStrategy}

⚠️ 위 구조 분석을 반드시 따라!
${!structure.hasChoices ? '🚫 이 문제는 보기가 없는 주관식이야. "보기를 보면~", "선택지~" 등의 표현 절대 금지!' : '✅ 객관식 문제야. 보기를 활용해서 힌트를 줄 수 있어.'}`
      }

      // Step 3: 원본 이미지 + OCR 결과 + 구조 분석을 함께 전달
      const base64 = image.replace(/^data:image\/[^;]+;base64,/, '')
      const mimeType = image.match(/^data:(image\/[^;]+);/)?.[1] || 'image/jpeg'
      parts.push({ inlineData: { mimeType, data: base64 } })
      parts.push({
        text: `## 이미지에서 읽은 문제 (OCR 결과)
${extractedProblem}
${structureGuide}
---
위 OCR 결과와 구조 분석을 이미지와 대조하여 정확히 확인한 후, ${message || '이 문제의 풀이를 도와줘.'}`
      })
    } else {
      parts.push({ text: message || '' })
    }

    contents.push({ role: 'user', parts })

    const result = await model.generateContent({ contents })
    let response = result.response?.candidates?.[0]?.content?.parts?.[0]?.text || ''

    // Step 3: 이미지 문제의 첫 응답일 때만 검증 (대화 중 힌트는 검증 불필요)
    if (image && (!history || history.length === 0)) {
      const extractedText = parts.find((p: any) => typeof p.text === 'string')?.text || ''
      const verification = await verifySolution(extractedText, response)
      
      if (!verification.correct && verification.correction) {
        response += `\n\n---\n⚠️ **검증 결과 수정사항:**\n${verification.correction}`
      }
    }

    return NextResponse.json({ response })
  } catch (error: any) {
    console.error('Chat error:', error?.message || 'Unknown error')
    if (error?.message?.includes('quota') || error?.status === 429) {
      return NextResponse.json({ error: '요청이 많아요. 30초 후 다시 시도해주세요 ⏳' }, { status: 429 })
    }
    return NextResponse.json({ error: 'AI 오류가 발생했어요. 다시 시도해주세요.' }, { status: 500 })
  }
}
