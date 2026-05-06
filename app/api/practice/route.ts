import { VertexAI } from '@google-cloud/vertexai'
import { NextRequest, NextResponse } from 'next/server'
import { readFileSync } from 'fs'
import { join } from 'path'
import { rateLimit, getClientIP } from '@/lib/rate-limit'

// Load problem bank at startup (from data/ directory, NOT public/)
let problemBank: any[] = []
try {
  // Try data/ first (correct location), fallback to public/ for migration
  let bankPath = join(process.cwd(), 'data', 'problem-bank.json')
  try {
    problemBank = JSON.parse(readFileSync(bankPath, 'utf-8'))
  } catch {
    bankPath = join(process.cwd(), 'public', 'problem-bank.json')
    problemBank = JSON.parse(readFileSync(bankPath, 'utf-8'))
    console.warn('Problem bank loaded from public/ — please move to data/')
  }
  console.log(`Problem bank loaded: ${problemBank.length} problems`)
} catch (e) {
  console.warn('Problem bank not found, AI-only mode')
}

const IMAGE_BASE_URL = 'https://storage.googleapis.com/math-tutor-images-aihub/images'

function cleanLatexUnits(text: string): string {
  if (!text) return text
  let r = text
  // Geometry symbols
  r = r.replace(/\\triangle\s*/g, '△')
  r = r.replace(/\\angle\s*/g, '∠')
  r = r.replace(/\\overline{([^}]+)}/g, '$1')
  r = r.replace(/\\overrightarrow{([^}]+)}/g, '$1')
  r = r.replace(/\\circ/g, '°')
  r = r.replace(/\\perp/g, '⊥')
  r = r.replace(/\\parallel/g, '∥')
  r = r.replace(/\\cong/g, '≅')
  r = r.replace(/\\sim/g, '∼')
  r = r.replace(/\\neq/g, '≠')
  r = r.replace(/\\leq/g, '≤')
  r = r.replace(/\\geq/g, '≥')
  r = r.replace(/\\pm/g, '±')
  r = r.replace(/\\infty/g, '∞')
  r = r.replace(/\\sqrt{([^}]+)}/g, '√($1)')
  r = r.replace(/\\sqrt/g, '√')
  // Math operators
  r = r.replace(/\\times/g, '×')
  r = r.replace(/\\div/g, '÷')
  r = r.replace(/\\cdot/g, '·')
  r = r.replace(/\\frac{([^}]+)}{([^}]+)}/g, '($1/$2)')
  // Text/mathrm wrappers
  r = r.replace(/\\text{([^}]+)}/g, '$1')
  r = r.replace(/\\mathrm{~?([^}]+)}/g, '$1')
  r = r.replace(/\\textbf{([^}]+)}/g, '$1')
  // Brackets
  r = r.replace(/\\left\(/g, '(')
  r = r.replace(/\\right\)/g, ')')
  r = r.replace(/\\left\[/g, '[')
  r = r.replace(/\\right\]/g, ']')
  r = r.replace(/\\left\{/g, '{')
  r = r.replace(/\\right\}/g, '}')
  r = r.replace(/\\left\./g, '')
  r = r.replace(/\\right\./g, '')
  // Superscript/subscript
  r = r.replace(/\^\{([^}]+)\}/g, '$1')
  r = r.replace(/_\{([^}]+)\}/g, '$1')
  // Greek letters
  r = r.replace(/\\pi/g, 'π')
  r = r.replace(/\\alpha/g, 'α')
  r = r.replace(/\\beta/g, 'β')
  r = r.replace(/\\gamma/g, 'γ')
  r = r.replace(/\\theta/g, 'θ')
  r = r.replace(/\\delta/g, 'δ')
  // Spacing and misc
  r = r.replace(/\\,/g, ' ')
  r = r.replace(/\\;/g, ' ')
  r = r.replace(/\\quad/g, ' ')
  r = r.replace(/\\\\/g, ' ')
  // Circle numbers for options
  r = r.replace(/\\textcircled{([^}]+)}/g, '①')
  // Remaining stray backslashes
  r = r.replace(/\\(?=[a-zA-Z])/g, '')
  return r
}
function getImageUrl(imageFile: string | undefined): string | null {
  if (!imageFile) return null
  // imageFile format: P3_1_01_00040_00469.png ??grade prefix is P3, M1, M2, M3, H, etc.
  const match = imageFile.match(/^(P\d|M\d|H)_/)
  if (!match) return null
  const grade = match[1]
  return `${IMAGE_BASE_URL}/${grade}/${imageFile}`
}

const GCP_PROJECT_ID = process.env.GCP_PROJECT_ID
if (!GCP_PROJECT_ID) {
  console.error('GCP_PROJECT_ID is not configured')
}

const vertexAI = new VertexAI({ project: GCP_PROJECT_ID || '', location: 'asia-northeast3' })

// 문제 은행에서 토픽 매핑 (앱 토픽 → 문제 은행 토픽들)
const BANK_TOPIC_MAP: Record<string, string[]> = {
  // === 1학년 ===
  'counting': ['수', '자릿값', '크기 비교', '홀수', '짝수', '뛰어 세기'],
  'addition-1': ['덧셈', '뺄셈'],
  'shapes-1': ['모양', '세모', '네모', '동그라미'],
  'compare': ['비교', '크기', '길이', '높이'],
  'fifty': ['수', '자릿값', '50까지'],
  // === 2학년 ===
  'three-digit': ['수', '자릿값', '크기 비교', '백'],
  'addition-2': ['덧셈', '뺄셈', '받아올림', '받아내림'],
  'shapes-2': ['도형', '삼각형', '사각형', '원', '직각'],
  'length': ['길이', '측정', 'cm', 'm'],
  'multiply-intro': ['곱셈', '구구단', '곱하기'],
  'classify': ['분류', '기준'],
  // === 3학년 ===
  'addition-3': ['덧셈', '뺄셈', '받아올림', '받아내림', '세 자리'],
  'plane-shapes': ['평면도형', '직각삼각형', '직사각형', '정사각형'],
  'division': ['나눗셈', '나누기', '몫', '나머지'],
  'multiply-3': ['곱셈', '곱하기', '세 자리'],
  'length-time': ['길이', '시간', 'km', 'mm', '시', '분', '초'],
  'fraction-intro': ['분수', '소수', '분모', '분자'],
  // === 4학년 ===
  'big-numbers': ['큰 수', '억', '만', '조'],
  'angle': ['각도', '각', '도', '예각', '둔각', '직각'],
  'multiply-divide': ['곱셈', '나눗셈', '두 자리', '세 자리'],
  'shape-move': ['이동', '대칭', '밀기', '뒤집기', '돌리기'],
  'bar-graph': ['막대그래프', '그래프', '표'],
  'pattern': ['규칙', '배열', '대응'],
  // === 5학년 ===
  'mixed-calc': ['혼합 계산', '사칙연산', '덧셈', '뺄셈', '곱셈', '나눗셈'],
  'factor-multiple': ['약수', '배수', '최대공약수', '최소공배수', '소인수분해'],
  'rule-match': ['규칙', '대응', '비례'],
  'fraction-add': ['약분', '통분', '분수'],
  'fraction-calc': ['분수', '덧셈', '뺄셈', '대분수', '가분수'],
  'perimeter-area': ['둘레', '넓이', '다각형', '삼각형', '평행사변형', '사다리꼴'],
  // === 6학년 ===
  'fraction-div': ['분수', '나눗셈'],
  'prism-pyramid': ['각기둥', '각뿔', '전개도'],
  'decimal-div': ['소수', '나눗셈'],
  'ratio': ['비', '비율', '백분율', '비례', '비례식', '비례배분'],
  'graphs': ['그래프', '원그래프', '띠그래프', '꺾은선'],
  'volume': ['부피', '겉넓이', '직육면체', '정육면체'],
  // === Legacy topics (for backward compatibility) ===
  'numbers': ['수', '자릿값', '크기 비교', '뛰어 세기', '홀수', '짝수'],
  'addition': ['덧셈', '뺄셈', '받아올림', '받아내림', '사칙연산', '혼합 계산'],
  'multiplication': ['곱셈', '나눗셈', '구구단', '곱하기', '나누기', '묶음', '몫'],
  'shapes': ['도형', '삼각형', '사각형', '원', '직각', '둘레', '넓이', '정사각형', '직사각형'],
  'measurement': ['측정', '길이', '무게', '시간', '들이', '각도', '반올림', '올림', '버림'],
  'fraction': ['분수', '소수', '대분수', '가분수', '약분', '통분', '기약분수'],
  'geometry': ['합동', '대칭', '각도', '넓이', '부피', '전개도', '겨냥도', '직육면체', '각기둥', '각뿔', '원기둥', '원뿔'],
  'data': ['그래프', '표', '평균', '경우의 수', '막대', '꺾은선', '원그래프', '띠그래프'],
  // === 중등 ===
  'number-expr': ['정수', '유리수', '절댓값', '소인수분해', '거듭제곱', '약수', '배수'],
  'equation': ['방정식', '부등식', '등식', '이항', '인수분해', '다항식'],
  'probability': ['확률', '통계', '도수분포', '상관', '표준편차', '분산', '히스토그램'],
  'function': ['함수', '일차함수', '이차함수', '기울기', '좌표', '그래프'],
  'trigonometry': ['삼각비', '삼각함수', '사인', '코사인', '탄젠트', '피타고라스'],
  'calculus': ['극한', '미분', '적분', '도함수', '접선', '넓이'],
  'common-math1': ['다항식', '방정식', '부등식', '원', '직선'],
  'common-math2': ['함수', '극한', '미분', '통계'],
}

// 학년을 문제은행 grade 값으로 매핑
const GRADE_MAP: Record<string, string[]> = {
  // 초등 개별 학년
  'e1': ['elementary', 'elem-low'],
  'e2': ['elementary', 'elem-low'],
  'e3': ['elementary', 'elem-low'],
  'e4': ['elementary', 'elem-low', 'elem-high'],
  'e5': ['elementary', 'elem-high'],
  'e6': ['elementary', 'elem-high'],
  // Legacy group IDs
  'elem-low': ['elementary', 'elem-low'],
  'elem-high': ['elementary', 'elem-high'],
  'mid': ['mid'],
  'high': ['high'],
  'sat': ['high'],
}

function getBankProblems(topic: string, count: number, grade?: string) {
  const bankTopics = BANK_TOPIC_MAP[topic] || []
  const gradeFilter = grade ? (GRADE_MAP[grade] || []) : []
  
  const matching = problemBank.filter((p: any) => {
    // Must have explanation
    if (!(p.explanation || p.e)) return false
    if (gradeFilter.length > 0) {
      const pGrade = p.grade || p.g || ''
      if (!gradeFilter.includes(pGrade)) return false
    }
    if (bankTopics.length === 0) return gradeFilter.length > 0
    const pTopic = p.topic || p.tp || ''
    return bankTopics.some(bt => pTopic.includes(bt))
  })
  const shuffled = matching.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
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

    // Input validation
    const { grade, topic, problemType = 'mixed', count: rawCount = 3, mode = 'ai' } = body

    if (!grade || typeof grade !== 'string' || grade.length > 20) {
      return NextResponse.json({ error: '학년을 선택해주세요' }, { status: 400 })
    }
    if (!topic || typeof topic !== 'string' || topic.length > 50) {
      return NextResponse.json({ error: '단원을 선택해주세요' }, { status: 400 })
    }
    const validTypes = ['multiple-choice', 'short-answer', 'fill-blank', 'mixed', 'descriptive']
    if (typeof problemType !== 'string' || !validTypes.includes(problemType)) {
      return NextResponse.json({ error: '잘못된 문제 유형이에요' }, { status: 400 })
    }
    const validModes = ['ai', 'bank', 'hybrid']
    if (typeof mode !== 'string' || !validModes.includes(mode)) {
      return NextResponse.json({ error: '잘못된 모드에요' }, { status: 400 })
    }

    // Cap count to prevent abuse
    const count = Math.min(Math.max(1, Number(rawCount) || 3), 20)
    
    // mode: 'bank' = 문제 은행만, 'ai' = AI 생성, 'hybrid' = 혼합
    if (mode === 'bank') {
      const bankProblems = getBankProblems(topic, count, grade)
      if (bankProblems.length === 0) {
        return NextResponse.json({ error: '해당 단원의 문제가 없어요' }, { status: 404 })
      }
      return NextResponse.json({
        problems: bankProblems.map((p: any, i: number) => ({
          id: i + 1,
          type: p.type || (p.t === 'm' ? 'multiple-choice' : p.t === 'd' ? 'descriptive' : 'short-answer'),
          question: cleanLatexUnits(p.question || p.q),
          difficulty: p.difficulty || (p.d === 'e' ? 'easy' : p.d === 'h' ? 'hard' : 'medium'),
          options: [],
          answer: p.answer || p.a || '',
          explanation: cleanLatexUnits(p.explanation || p.e || '') || `정답은 ${p.answer || p.a}입니다. 풀이를 직접 생각해보세요! 💪`,
          points: 10,
          source: 'bank',
          imageUrl: getImageUrl(p.imageFile || p.img),
        })),
        meta: { grade, topic, totalPoints: bankProblems.length * 10, source: 'problem-bank', totalBank: problemBank.length }
      })
    }

    const gradeMap: Record<string, string> = {
      'e1': '초등학교 1학년', 'e2': '초등학교 2학년', 'e3': '초등학교 3학년',
      'e4': '초등학교 4학년', 'e5': '초등학교 5학년', 'e6': '초등학교 6학년',
      'elem-low': '초등학교 1~3학년', 'elem-high': '초등학교 4~6학년',
      '7': '중학교 1학년', '8': '중학교 2학년', '9': '중학교 3학년',
      'mid': '중학교', 'high': '고등학교', 'sat': '수능/대입',
    }
    const gradeLabel = gradeMap[grade] || grade

    const topicPrompts: Record<string, string> = {
      numbers: '100까지의 수, 자릿값, 수의 크기 비교, 짝수/홀수',
      addition: '받아올림/받아내림 있는 덧셈 뺄셈, 세 수의 계산, 문장제',
      multiplication: '구구단, 곱셈의 원리, 2자리x1자리, 곱셈 문장제',
      shapes: '삼각형, 사각형, 원, 도형의 성질, 둘레와 넓이',
      measurement: '길이(cm, m), 무게(g, kg), 시간, 들이(mL, L)',
      fraction: '분수의 덧셈뺄셈곱셈나눗셈, 소수의 사칙연산, 분수와소수의 변환, 가분수/대분수',
      ratio: '비와 비율, 백분율, 비례식, 비례배분',
      geometry: '합동, 대칭, 각도, 도형의 넓이와 부피',
      data: '표와 그래프, 평균, 경우의 수(정렬 기초)',
      'number-expr': '정수와 유리수, 수의 체계, 절댓값, 소인수분해',
      equation: '일차방정식, 연립방정식, 이차방정식, 부등식, 다항식 방정식',
      probability: '확률, 통계, 도수분포, 상관관계',
      function: '함수의 정의와 그래프, 일리함수, 무리함수, 합성함수, 역함수',
      trigonometry: '삼각비, 삼각함수, 사인법칙, 코사인법칙',
      calculus: '극한, 미분계수, 도함수와 방정식, 적분과 넓이, 정적분부정적분, 극값극소, 접선의 방정식',
      'common-math1': '다항식, 방정식, 부등식, 도형(원/직선)',
      'common-math2': '함수와 극한, 미분, 통계 기초',
    }
    const topicDetail = topicPrompts[topic] || topic

    const typeInstructions: Record<string, string> = {
      'multiple-choice': '모든 문제를 4지선다 객관식으로 만드세요.',
      'short-answer': '모든 문제를 주관식 단답형으로 만드세요. options는 빈 배열 [], answer는 정답 문자열.',
      'fill-blank': '모든 문제를 빈칸 채우기로 만드세요. question에 ___로 빈칸 표시.',
      'mixed': `문제 유형을 섞어서 만드세요:
- 4지선다 객관식 1개(type: "multiple-choice", options에 4개, answer는 0-based 인덱스)
- 주관식 단답형 1개(type: "short-answer", options: [], answer는 정답 문자열)
- 빈칸 채우기 또는 서술형 1개(type: "fill-blank" 또는 "descriptive", options: [], answer는 정답)`,
    }
    const typeInstruction = typeInstructions[problemType] || typeInstructions['mixed']

    const aiCount = mode === 'hybrid' ? Math.ceil(count / 2) : count

    const prompt = `당신은 한국 수학 교과서 ${gradeLabel} 학생을 위한 수학 학습문제 ${aiCount}개를 생성하는 전문가입니다.

## 단원: ${topicDetail}

## 문제 유형
${typeInstruction}

## 난이도 배분
- 쉬움(easy) 1개: 기본 개념 확인, 단순 계산
- 보통(medium) 1개: 개념 응용, 2단계 풀이
- 어려움(hard) 1개: 심화 사고력, 3단계 이상 풀이 또는 복합 문제

## 단위 규칙 (반드시 준수!)
- **길이**: mm, cm, m, km만 사용. 현실적 값 사용 (연필 15cm, 교실 8m, 서울-부산 400km)
- **무게**: g, kg, t만 사용 (사과 200g, 쌀 5kg, 트럭 3t)
- **넓이**: cm², m² (교실 바닥 60m², 종이 A4 624cm²)
- **부피/들이**: mL, L, m³ (우유 200mL, 물통 2L, 수영장 50m³)
- **돈**: 원 단위만 사용, 현실적 가격 (연필 500원, 공책 1500원, 과자 1200원)
- **시간**: 시, 분, 초 사용
- **사람/물건**: 명, 개, 마리, 권, 대, 송이, 그루 등 한국어 단위 사용
- 비현실적 단위 혼용 절대 금지 (예: "5cm 무게의 사과" ❌)

## 문제 작성 규칙
1. 한국어로 작성
2. **문장제 위주** — 일상생활 상황이나 맥락이 있는 문제
3. 수학 기호만 LaTeX 형식 사용 ($...$) — 단위(cm, kg, mL 등)는 LaTeX 밖에 일반 텍스트로
4. 도형 문제는 조건을 텍스트로 상세 설명 (예: "한 변의 길이가 5cm인 정삼각형")
5. **단위는 LaTeX로 감싸지 말 것!** 5cm (O), $5\\text{cm}$ (X), $5\\mathrm{cm}$ (X) — 단위는 항상 일반 텍스트로 작성
5. 한국 교과과정에 나오는 일상적 맥락 사용 (학교, 시장, 과일가게, 문구점, 운동장 등)


## 학년별 제한 (반드시 준수!)
- **초등 1~2학년**: 도형은 모양 찾기, 같은 모양만. 넓이/둘레/각도 사용 금지. 덧뺄셈은 받아올림 없는 두 자리 수까지.
- **초등 3학년**: 도형은 직각삼각형, 정사각형, 직사각형만. 넓이 계산 없음. 길이 단위는 cm, m만.
- **초등 4학년**: 각도, 삼각형/사각형 분류 가능. 넓이는 직사각형/정사각형만. 부피 계산 금지.
- **초등 5~6학년**: 넓이(삼각형, 평행사변형, 사다리꼴), 부피(직육면체) 가능.
- **중학생 이상**: 모든 개념 사용 가능.

## JSON 형식
\`\`\`json
[
  {
    "question": "문제 텍스트 (LaTeX 수식은 $...$ 사용)",
    "type": "multiple-choice 또는 short-answer 또는 fill-blank 또는 descriptive",
    "options": ["선택지1", "선택지2", "선택지3", "선택지4"],
    "answer": 0,
    "difficulty": "easy 또는 medium 또는 hard",
    "explanation": "풀이 과정을 단계별로 설명",
    "topic": "${topic}"
  }
]
\`\`\`

## 중요
- 객관식 answer는 0-based 인덱스(number), 주관식은 문자열(string)
- 설명은 마크다운 형식으로 가독성 좋게
- LaTeX 수식은 $...$ 감싸기
- 같은 유형의 문제 반복 금지`

    const model = vertexAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
    })

    const responseText = result.response?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    
    // 이스케이프 문자 정정 (Gemini가 가끔 \\를 하나만 씀)
    let fixed = responseText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()
    
    let problems
    try {
      problems = JSON.parse(fixed)
    } catch {
      // 2nd try: fix bad escapes
      fixed = fixed.replace(/\\(?!["\\/bfnrtu])/g, '\\\\')
      try {
        problems = JSON.parse(fixed)
      } catch {
        return NextResponse.json({ error: '문제 생성 실패. 다시 시도해주세요.' }, { status: 500 })
      }
    }

    if (!Array.isArray(problems) || problems.length === 0) {
      return NextResponse.json({ error: '문제가 생성되지 않았어요' }, { status: 500 })
    }

    // === AI 문제 검증 (2nd 모델에서 답 검증) ===
    try {
      const verifyModel = vertexAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
      const verifyPrompt = problems.map((p: any, i: number) =>
        `문제 ${i + 1}: ${p.question}${p.options?.length ? '\n보기: ' + p.options.map((o: any, j: number) => `${j}) ${o}`).join(', ') : ''}\n제시된 답: ${p.answer}`
      ).join('\n\n')

      const verifyResult = await verifyModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: `다음 수학 문제들을 직접 풀어서 정답을 JSON으로 반환하세요.
각 문제에 대해 { "correct": true/false, "expectedAnswer": "정답" } 형태로 반환.

${verifyPrompt}

JSON 배열로 반환: [{ "correct": boolean, "expectedAnswer": string }, ...]` }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
        },
      })

      const verifyText = (verifyResult.response?.candidates?.[0]?.content?.parts?.[0]?.text || '').replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      const verifications = JSON.parse(verifyText)

      if (Array.isArray(verifications)) {
        problems.forEach((p: any, i: number) => {
          if (verifications[i]) {
            p.verified = verifications[i].correct
            if (!verifications[i].correct && verifications[i].expectedAnswer) {
              p.answer = verifications[i].expectedAnswer
              p.verified = true
            }
          }
        })
      }
    } catch (verifyErr) {
      // 검증 실패해도 문제는 그대로 반환
      console.warn('AI verification failed:', verifyErr)
    }

    // 하이브리드 모드: AI 문제 + 문제은행 1:1 비율
    if (mode === 'hybrid') {
      const bankCount = Math.floor(count / 2) || 1
      const bankProblems = getBankProblems(topic, bankCount, grade)
      bankProblems.forEach((bp: any) => {
        problems.push({
          question: `📚 [문제 은행] ${bp.question || bp.q}`,
          type: bp.type || (bp.t === 'm' ? 'multiple-choice' : 'short-answer'),
          options: [],
          answer: bp.answer || bp.a || '',
          difficulty: bp.difficulty || (bp.d === 'e' ? 'easy' : bp.d === 'h' ? 'hard' : 'medium'),
          explanation: cleanLatexUnits(bp.explanation || bp.e || '') || `정답은 ${bp.answer || bp.a}입니다. 풀이를 직접 생각해보세요! 💪`,
          points: 10,
          source: 'bank',
          imageUrl: getImageUrl(bp.imageFile || bp.img),
        })
      })
    }

    return NextResponse.json({
      problems: problems.map((p: any, i: number) => ({
        id: i + 1,
        ...p,
        points: p.points || (p.difficulty === 'hard' ? 15 : p.difficulty === 'easy' ? 5 : 10),
        imageUrl: p.imageUrl || null,
      })),
      meta: { grade, topic, problemType, mode, totalPoints: problems.reduce((s: number, p: any) => s + (p.points || 10), 0) }
    })

  } catch (error) {
    console.error('Practice API error:', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ error: '문제 생성 중 오류가 발생했어요' }, { status: 500 })
  }
}
