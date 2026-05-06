const fs = require('fs');
const filePath = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
const code = fs.readFileSync(filePath, 'utf-8');
const lines = code.split('\n');

// Keep lines 0-77 (imports through getBankProblems)
// Find 'export async function POST'
let postIdx = lines.findIndex(l => l.includes('export async function POST'));
const header = lines.slice(0, postIdx).join('\n');

const postFunction = `export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API 키 미설정' }, { status: 500 })
    }

    const { grade, topic, problemType = 'mixed', count = 3, mode = 'ai' } = await req.json()
    
    // mode: 'bank' = 문제 은행만, 'ai' = AI 생성, 'hybrid' = 혼합
    if (mode === 'bank') {
      const bankProblems = getBankProblems(topic, count, grade)
      if (bankProblems.length === 0) {
        return NextResponse.json({ error: '해당 단원의 문제가 없어요' }, { status: 404 })
      }
      return NextResponse.json({
        problems: bankProblems.map((p, i) => ({
          id: i + 1,
          type: p.type || (p.t === 'm' ? 'multiple-choice' : p.t === 'd' ? 'descriptive' : 'short-answer'),
          question: p.question || p.q,
          difficulty: p.difficulty || (p.d === 'e' ? 'easy' : p.d === 'h' ? 'hard' : 'medium'),
          options: [],
          answer: p.answer || p.a || '',
          explanation: p.explanation || p.e || '',
          points: 10,
          source: 'bank',
          imageUrl: getImageUrl(p.imageFile || p.img),
        })),
        meta: { grade, topic, totalPoints: bankProblems.length * 10, source: 'problem-bank', totalBank: problemBank.length }
      })
    }

    const gradeMap = {
      'elem-low': '초등학교 1~3학년',
      'elem-high': '초등학교 4~6학년',
      '1': '초등학교 1학년', '2': '초등학교 2학년', '3': '초등학교 3학년',
      '4': '초등학교 4학년', '5': '초등학교 5학년', '6': '초등학교 6학년',
      '7': '중학교 1학년', '8': '중학교 2학년', '9': '중학교 3학년',
      '10': '고등학교 1학년', '11': '고등학교 2학년', '12': '고등학교 3학년',
    }
    const gradeLabel = gradeMap[grade] || grade

    const topicPrompts = {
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

    const typeInstructions = {
      'multiple-choice': '모든 문제를 4지선다 객관식으로 만드세요.',
      'short-answer': '모든 문제를 주관식 단답형으로 만드세요. options는 빈 배열 [], answer는 정답 문자열.',
      'fill-blank': '모든 문제를 빈칸 채우기로 만드세요. question에 ___로 빈칸 표시.',
      'mixed': \`문제 유형을 섞어서 만드세요:
- 4지선다 객관식 1개(type: "multiple-choice", options에 4개, answer는 0-based 인덱스)
- 주관식 단답형 1개(type: "short-answer", options: [], answer는 정답 문자열)
- 빈칸 채우기 또는 서술형 1개(type: "fill-blank" 또는 "descriptive", options: [], answer는 정답)\`,
    }
    const typeInstruction = typeInstructions[problemType] || typeInstructions['mixed']

    const prompt = \`당신은 한국 수학 교과서 \${gradeLabel} 학생을 위한 수학 학습문제 \${count}개를 생성하는 전문가입니다.

## 단원: \${topicDetail}

## 문제 유형
\${typeInstruction}

## 난이도 배분
- 쉬움(easy) 1개: 기본 개념 확인, 단순 계산
- 보통(medium) 1개: 개념 응용, 2단계 풀이
- 어려움(hard) 1개: 심화 사고력, 3단계 이상 풀이 또는 복합 문제

## 단위 규칙 (반드시 준수!)
- **길이**: mm, cm, m, km만 사용. 현실적 값 사용 (연필 15cm, 교실 8m, 서울-부산 400km)
- **무게**: g, kg, t만 사용 (사과 200g, 쌀 5kg, 트럭 3t)
- **넓이**: cm\u00B2, m\u00B2 (교실 바닥 60m\u00B2, 종이 A4 624cm\u00B2)
- **부피/들이**: mL, L, m\u00B3 (우유 200mL, 물통 2L, 수영장 50m\u00B3)
- **돈**: 원 단위만 사용, 현실적 가격 (연필 500원, 공책 1500원, 과자 1200원)
- **시간**: 시, 분, 초 사용
- **사람/물건**: 명, 개, 마리, 권, 대, 송이, 그루 등 한국어 단위 사용
- 비현실적 단위 혼용 절대 금지 (예: "5cm 무게의 사과" ❌)

## 문제 작성 규칙
1. 한국어로 작성
2. **문장제 위주** — 일상생활 상황이나 맥락이 있는 문제
3. 수학 기호는 LaTeX 형식 사용 ($...$)
4. 도형 문제는 조건을 텍스트로 상세 설명 (예: "한 변의 길이가 5cm인 정삼각형")
5. 한국 교과과정에 나오는 일상적 맥락 사용 (학교, 시장, 과일가게, 문구점, 운동장 등)

## JSON 형식
\\\`\\\`\\\`json
[
  {
    "question": "문제 텍스트 (LaTeX 수식은 $...$ 사용)",
    "type": "multiple-choice 또는 short-answer 또는 fill-blank 또는 descriptive",
    "options": ["선택지1", "선택지2", "선택지3", "선택지4"],
    "answer": 0,
    "difficulty": "easy 또는 medium 또는 hard",
    "explanation": "풀이 과정을 단계별로 설명",
    "topic": "\${topic}"
  }
]
\\\`\\\`\\\`

## 중요
- 객관식 answer는 0-based 인덱스(number), 주관식은 문자열(string)
- 설명은 마크다운 형식으로 가독성 좋게
- LaTeX 수식은 $...$ 감싸기
- 같은 유형의 문제 반복 금지\`

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
    })

    const responseText = result.response.text()
    
    // 이스케이프 문자 정정 (Gemini가 가끔 \\\\를 하나만 씀)
    let fixed = responseText
      .replace(/\`\`\`json\\n?/g, '')
      .replace(/\`\`\`\\n?/g, '')
      .trim()
    
    let problems
    try {
      problems = JSON.parse(fixed)
    } catch {
      // 2nd try: fix bad escapes
      fixed = fixed.replace(/\\\\(?!["\\\\/bfnrtu])/g, '\\\\\\\\')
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
      const verifyModel = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
      const verifyPrompt = problems.map((p, i) =>
        \`문제 \${i + 1}: \${p.question}\${p.options?.length ? '\\n보기: ' + p.options.map((o, j) => \`\${j}) \${o}\`).join(', ') : ''}\\n제시된 답: \${p.answer}\`
      ).join('\\n\\n')

      const verifyResult = await verifyModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: \`다음 수학 문제들을 직접 풀어서 정답을 JSON으로 반환하세요.
각 문제에 대해 { "correct": true/false, "expectedAnswer": "정답" } 형태로 반환.

\${verifyPrompt}

JSON 배열로 반환: [{ "correct": boolean, "expectedAnswer": string }, ...]\` }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
        },
      })

      const verifyText = verifyResult.response.text().replace(/\`\`\`json\\n?/g, '').replace(/\`\`\`\\n?/g, '').trim()
      const verifications = JSON.parse(verifyText)

      if (Array.isArray(verifications)) {
        problems.forEach((p, i) => {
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

    // 하이브리드 모드: AI 문제 + 문제은행 1개 추가
    if (mode === 'hybrid') {
      const bankProblems = getBankProblems(topic, 1, grade)
      if (bankProblems.length > 0) {
        const bp = bankProblems[0]
        problems.push({
          question: \`📚 [문제 은행] \${bp.question || bp.q}\`,
          type: bp.type || (bp.t === 'm' ? 'multiple-choice' : 'short-answer'),
          options: [],
          answer: bp.answer || bp.a || '',
          difficulty: bp.difficulty || (bp.d === 'e' ? 'easy' : bp.d === 'h' ? 'hard' : 'medium'),
          explanation: bp.explanation || bp.e || '',
          points: 10,
          source: 'bank',
          imageUrl: getImageUrl(bp.imageFile || bp.img),
        })
      }
    }

    return NextResponse.json({
      problems: problems.map((p, i) => ({
        id: i + 1,
        ...p,
        points: p.points || (p.difficulty === 'hard' ? 15 : p.difficulty === 'easy' ? 5 : 10),
        imageUrl: p.imageUrl || null,
      })),
      meta: { grade, topic, problemType, mode, totalPoints: problems.reduce((s, p) => s + (p.points || 10), 0) }
    })

  } catch (error) {
    console.error('Practice API error:', error)
    return NextResponse.json({ error: '문제 생성 중 오류가 발생했어요' }, { status: 500 })
  }
}
`;

const fullCode = header + '\n' + postFunction;
fs.writeFileSync(filePath, fullCode, 'utf-8');

// Verify
const verify = fs.readFileSync(filePath, 'utf-8');
const garbled = verify.split('\n').filter(l => /[\u81FE\u8AAC\u5A9B\u5146]/.test(l));
console.log('Done! Lines:', verify.split('\n').length, 'Garbled:', garbled.length);
