'use client'

import Link from 'next/link'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            ← 홈으로 돌아가기
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold">이용약관</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            시행일: 2026년 3월 22일 | 최종 수정: 2026년 3월 22일
          </p>
        </div>

        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* 제1조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제1조 (목적)</h2>
            <p>
              본 약관은 라이트온 플러스 랩(이하 &ldquo;회사&rdquo;)이 제공하는 &ldquo;수학친구&rdquo;
              서비스(이하 &ldquo;서비스&rdquo;)의 이용과 관련하여 회사와 이용자 간의 권리, 의무 및
              책임사항, 기타 필요한 사항을 규정함을 목적으로 합니다.
            </p>
          </section>

          {/* 제2조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제2조 (용어의 정의)</h2>
            <ol className="list-decimal list-inside space-y-2 pl-2">
              <li>
                <strong>&ldquo;서비스&rdquo;</strong>란 회사가 제공하는 AI 기반 수학 학습 도우미
                웹 애플리케이션으로, 사진 풀이, AI 채팅, 연습문제, 학습 진도 추적 등의 기능을 포함합니다.
              </li>
              <li>
                <strong>&ldquo;이용자&rdquo;</strong>란 본 약관에 동의하고 서비스를 이용하는 자를 말합니다.
              </li>
              <li>
                <strong>&ldquo;무료 서비스&rdquo;</strong>란 일일 사용량 제한이 있는 기본 서비스를 말합니다.
              </li>
              <li>
                <strong>&ldquo;Pro 서비스&rdquo;</strong>란 월정액 구독을 통해 제공되는 유료 프리미엄 서비스를 말합니다.
              </li>
            </ol>
          </section>

          {/* 제3조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제3조 (서비스의 내용)</h2>
            <p className="mb-2">회사가 제공하는 서비스는 다음과 같습니다.</p>
            <ol className="list-decimal list-inside space-y-1 pl-2">
              <li><strong>사진 풀이:</strong> 수학 문제 이미지를 AI가 분석하여 풀이를 제공</li>
              <li><strong>AI 채팅 튜터:</strong> 수학 관련 질문에 AI가 대화형으로 답변</li>
              <li><strong>연습문제:</strong> 학년·단원별 수학 연습문제 제공</li>
              <li><strong>학습 진도 추적:</strong> XP, 레벨, 배지, 스트릭 등 게이미피케이션 요소</li>
              <li><strong>오답 노트:</strong> 틀린 문제 자동 저장 및 복습 기능</li>
              <li><strong>학습 분석:</strong> 단원별 정답률, 취약 영역 분석 및 추천</li>
            </ol>
          </section>

          {/* 제4조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제4조 (서비스 이용 조건)</h2>
            <ol className="list-decimal list-inside space-y-2 pl-2">
              <li>이용자는 본 약관에 동의함으로써 서비스를 이용할 수 있습니다.</li>
              <li>
                서비스 이용을 위해 Google 계정으로 로그인이 필요할 수 있으며, 로그인 없이도 일부 기능을 이용할 수 있습니다.
              </li>
              <li>이용자는 서비스를 <strong>개인적, 비상업적 용도</strong>로만 사용할 수 있습니다.</li>
              <li>
                본 서비스는 초등학교 1학년부터 고등학교 3학년까지의 수학 학습을 대상으로 합니다.
              </li>
            </ol>
          </section>

          {/* 제5조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">
              제5조 (무료 서비스 및 이용 제한)
            </h2>
            <p className="mb-2">무료 서비스의 일일 이용 제한은 다음과 같습니다.</p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-4 font-medium">기능</th>
                    <th className="text-left py-2 font-medium">일일 제한</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="py-2 pr-4">사진 풀이</td>
                    <td className="py-2">5회</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">연습문제</td>
                    <td className="py-2">10회</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">AI 채팅 메시지</td>
                    <td className="py-2">20회</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">Wolfram Alpha 검증</td>
                    <td className="py-2">3회</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">단계별 상세 풀이</td>
                    <td className="py-2">Pro 전용</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">일일 이용 제한은 매일 자정(KST 기준)에 초기화됩니다.</p>
          </section>

          {/* 제6조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">
              제6조 (유료 서비스 — Pro 구독)
            </h2>
            <ol className="list-decimal list-inside space-y-2 pl-2">
              <li>
                <strong>구독 요금:</strong> Pro 서비스의 월 구독료는 <strong>₩9,900</strong>이며,
                회사는 요금을 변경할 수 있습니다. 요금 변경 시 최소 30일 전에 서비스 내 공지 또는
                이메일로 사전 고지합니다.
              </li>
              <li>
                <strong>Pro 서비스 혜택:</strong> 모든 기능 무제한 이용, 단계별 상세 풀이,
                AI 맞춤 복습 추천, 학습 리포트, 광고 없음.
              </li>
              <li>
                <strong>결제:</strong> 구독은 월 단위 자동 결제(정기 결제)로 운영되며,
                이용자가 해지하지 않는 한 매월 자동 갱신됩니다.
              </li>
              <li>
                <strong>해지:</strong> 이용자는 언제든지 서비스 내 설정에서 구독을 해지할 수 있으며,
                해지 후에도 남은 구독 기간까지는 Pro 서비스를 이용할 수 있습니다.
              </li>
              <li>
                <strong>환불 정책:</strong>
                <ul className="list-disc list-inside pl-4 mt-1 space-y-1">
                  <li>
                    구독 결제일로부터 <strong>7일 이내</strong>이고 서비스를 이용하지 않은 경우
                    전액 환불이 가능합니다.
                  </li>
                  <li>
                    구독 기간 중 서비스를 이용한 경우, 「전자상거래 등에서의 소비자보호에 관한 법률」에 따라
                    이용일수에 해당하는 금액을 차감 후 환불합니다.
                  </li>
                  <li>
                    환불 요청은 이메일(support@lightonpluslab.com)로 접수하며,
                    접수일로부터 <strong>3영업일 이내</strong>에 처리합니다.
                  </li>
                </ul>
              </li>
              <li>
                <strong>무료 체험:</strong> 회사는 프로모션의 일환으로 무료 체험 기간을 제공할 수 있으며,
                체험 기간 종료 시 자동으로 유료 전환될 수 있습니다. 이 경우 전환 전 이메일로 안내합니다.
              </li>
            </ol>
          </section>

          {/* 제7조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">
              제7조 (미성년자 이용 및 결제)
            </h2>
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <ol className="list-decimal list-inside space-y-2 pl-2">
                <li>
                  <strong>14세 미만 아동</strong>이 서비스를 이용하고자 하는 경우,
                  「개인정보 보호법」 제22조에 따라 <strong>법정대리인(부모 등)의 동의</strong>가
                  필요합니다.
                </li>
                <li>
                  <strong>미성년자의 유료 결제:</strong> 미성년자가 Pro 서비스를 구독하고자 하는 경우,
                  법정대리인의 동의를 받아야 합니다. 법정대리인의 동의 없이 이루어진 결제는
                  법정대리인이 이를 취소할 수 있습니다 (「민법」 제5조).
                </li>
                <li>
                  회사는 미성년자의 결제 여부를 확인하기 위해 법정대리인의 동의 절차를
                  별도로 운영할 수 있습니다.
                </li>
              </ol>
            </div>
          </section>

          {/* 제8조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">
              제8조 (AI 생성 콘텐츠 면책)
            </h2>
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <ol className="list-decimal list-inside space-y-2 pl-2">
                <li>
                  본 서비스는 Google Gemini AI 및 Wolfram Alpha 등 외부 AI/API 기술을 활용하여
                  수학 풀이를 제공합니다.
                </li>
                <li>
                  <strong>
                    AI가 생성한 수학 풀이, 해설, 답변의 정확성, 완전성, 적시성을 보장하지 않습니다.
                  </strong>{' '}
                  AI 풀이에는 오류가 포함될 수 있으며, 이를 학습의 참고 자료로만 활용하시기 바랍니다.
                </li>
                <li>
                  AI 생성 결과물을 시험 답안, 과제 제출물 등으로 그대로 사용하여 발생하는 문제에 대해
                  회사는 책임을 지지 않습니다.
                </li>
                <li>
                  이용자는 AI 풀이의 결과를 <strong>교사, 교과서, 공인된 참고서</strong> 등과
                  대조하여 검증하시기 바랍니다.
                </li>
                <li>
                  AI 기술의 특성상 동일한 문제에 대해 다른 풀이 방법이나 결과가 제시될 수 있습니다.
                </li>
              </ol>
            </div>
          </section>

          {/* 제9조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제9조 (이용자의 의무)</h2>
            <p className="mb-2">이용자는 다음 행위를 하여서는 안 됩니다.</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>타인의 개인정보를 도용하거나 부정하게 사용하는 행위</li>
              <li>서비스를 이용하여 부정한 목적(시험 부정행위 등)에 활용하는 행위</li>
              <li>서비스의 운영을 방해하거나 안정성을 해치는 행위</li>
              <li>자동화된 수단(봇, 스크래퍼 등)을 이용하여 서비스에 접근하는 행위</li>
              <li>서비스의 보안 조치를 우회하거나 무력화하는 행위</li>
              <li>기타 관련 법령 및 본 약관에 위반되는 행위</li>
            </ul>
          </section>

          {/* 제10조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제10조 (지적재산권)</h2>
            <ol className="list-decimal list-inside space-y-2 pl-2">
              <li>
                서비스의 디자인, 소프트웨어, 문제은행, 로고, 브랜드 등 서비스에 관한 일체의
                지적재산권은 <strong>회사에 귀속</strong>됩니다.
              </li>
              <li>
                이용자가 서비스를 통해 업로드한 수학 문제 이미지에 대한 권리는 이용자에게 있으며,
                회사는 AI 풀이 제공을 위한 목적으로만 해당 이미지를 처리합니다.
              </li>
              <li>
                AI가 생성한 풀이 결과물은 이용자가 개인 학습 목적으로 자유롭게 활용할 수 있으나,
                이를 상업적으로 재배포하거나 2차 저작물로 활용하는 것은 금지됩니다.
              </li>
              <li>
                이용자는 서비스의 콘텐츠를 회사의 사전 서면 동의 없이 복제, 배포, 전송, 전시,
                판매, 라이선스 부여할 수 없습니다.
              </li>
            </ol>
          </section>

          {/* 제11조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제11조 (서비스 중단 및 변경)</h2>
            <ol className="list-decimal list-inside space-y-2 pl-2">
              <li>
                회사는 시스템 점검, 교체, 고장, 통신 장애 등 불가피한 사유가 있는 경우
                서비스의 전부 또는 일부를 <strong>일시적으로 중단</strong>할 수 있습니다.
              </li>
              <li>
                서비스 중단 시 사전에 서비스 내 공지를 통해 이용자에게 알립니다.
                다만, 긴급한 사유가 있는 경우 사후 고지할 수 있습니다.
              </li>
              <li>
                회사는 서비스의 내용, 이용 방법, 이용 시간을 변경할 수 있으며,
                중요한 변경 사항은 <strong>최소 7일 전</strong>에 공지합니다.
              </li>
              <li>
                회사는 사업 종료, 기술적 사유 등으로 서비스를 <strong>영구 중단</strong>할 수 있으며,
                이 경우 <strong>최소 30일 전</strong>에 이용자에게 이메일 및 서비스 내 공지로 통보합니다.
                유료 구독 이용자에게는 잔여 기간에 대한 환불을 제공합니다.
              </li>
              <li>
                외부 AI 서비스(Google Gemini, Wolfram Alpha) 제공업체의 정책 변경 또는 서비스 중단으로
                인해 일부 기능이 제한될 수 있으며, 이에 대해 회사는 합리적인 범위에서
                대체 서비스를 제공하기 위해 노력합니다.
              </li>
            </ol>
          </section>

          {/* 제12조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제12조 (면책 조항)</h2>
            <ol className="list-decimal list-inside space-y-2 pl-2">
              <li>
                회사는 천재지변, 전쟁, 기간통신사업자의 서비스 중단 등 불가항력적 사유로 인한
                서비스 중단에 대해 책임을 지지 않습니다.
              </li>
              <li>
                이용자의 귀책 사유(브라우저 데이터 삭제, 기기 변경 등)로 인한 학습 데이터 손실에 대해
                회사는 책임을 지지 않습니다.
              </li>
              <li>
                학습 데이터는 이용자의 브라우저 localStorage에 저장되므로,
                브라우저 캐시 삭제, 시크릿 모드 사용, 기기 변경 시 데이터가 유실될 수 있습니다.
                회사는 이에 대한 별도의 백업 의무를 지지 않습니다.
              </li>
              <li>
                서비스 내 AI가 생성한 풀이의 정확성에 대한 면책은 제8조에 따릅니다.
              </li>
              <li>
                이용자 간 또는 이용자와 제3자 간에 서비스를 매개로 발생한 분쟁에 대해
                회사는 개입할 의무가 없으며, 이로 인한 손해에 대해 책임을 지지 않습니다.
              </li>
            </ol>
          </section>

          {/* 제13조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제13조 (약관의 변경)</h2>
            <ol className="list-decimal list-inside space-y-2 pl-2">
              <li>
                회사는 필요한 경우 본 약관을 변경할 수 있으며, 변경된 약관은 서비스 내 공지사항 또는
                이메일을 통해 <strong>시행일 7일 전</strong>부터 공지합니다.
              </li>
              <li>
                이용자에게 불리한 약관 변경의 경우, <strong>시행일 30일 전</strong>부터 공지하며,
                이메일 등으로 개별 통지합니다.
              </li>
              <li>
                이용자가 변경된 약관에 동의하지 않는 경우 서비스 이용을 중단하고
                회원 탈퇴를 할 수 있습니다. 약관 변경 공지 후 서비스를 계속 이용하는 경우
                변경된 약관에 동의한 것으로 간주합니다.
              </li>
            </ol>
          </section>

          {/* 제14조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제14조 (준거법 및 관할법원)</h2>
            <ol className="list-decimal list-inside space-y-2 pl-2">
              <li>본 약관의 해석 및 회사와 이용자 간의 분쟁에 대하여는 대한민국 법을 적용합니다.</li>
              <li>
                서비스 이용과 관련하여 발생한 분쟁에 대해 소송이 제기될 경우,
                회사의 본점 소재지를 관할하는 법원을 전속 관할법원으로 합니다.
              </li>
            </ol>
          </section>

          {/* 부칙 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">부칙</h2>
            <p>본 약관은 2026년 3월 22일부터 시행합니다.</p>
          </section>

          {/* 사업자 정보 */}
          <section className="rounded-lg border border-border p-4">
            <h2 className="text-lg font-semibold mb-3">사업자 정보</h2>
            <div className="space-y-1">
              <p><strong>상호:</strong> 라이트온 플러스 랩 (LightOn Plus Lab)</p>
              <p><strong>대표:</strong> 박승혁</p>
              <p><strong>사업자등록번호:</strong> 229-15-70907</p>
              <p><strong>이메일:</strong> support@lightonpluslab.com</p>
              <p><strong>전화:</strong> 070-8098-5734</p>
            </div>
          </section>

          {/* Footer */}
          <footer className="pt-6 border-t border-border text-sm text-muted-foreground">
            <p>© 2026 LightOn Plus Lab. All rights reserved.</p>
          </footer>
        </div>
      </div>
    </div>
  )
}
