'use client'

import Link from 'next/link'

export default function PrivacyPage() {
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
          <h1 className="text-2xl sm:text-3xl font-bold">개인정보처리방침</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            시행일: 2026년 3월 22일 | 최종 수정: 2026년 3월 22일
          </p>
        </div>

        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* 개요 */}
          <section>
            <p>
              라이트온 플러스 랩(이하 &ldquo;회사&rdquo;)은 「개인정보 보호법」 제30조에 따라
              이용자의 개인정보를 보호하고 이와 관련한 고충을 신속하고 원활하게 처리할 수 있도록
              다음과 같이 개인정보 처리방침을 수립·공개합니다.
            </p>
          </section>

          {/* 제1조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제1조 (수집하는 개인정보 항목 및 수집 방법)</h2>
            <p className="mb-2">회사는 서비스 제공을 위해 다음의 개인정보를 수집합니다.</p>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-4 font-medium">구분</th>
                    <th className="text-left py-2 pr-4 font-medium">수집 항목</th>
                    <th className="text-left py-2 font-medium">수집 방법</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="py-2 pr-4">Google 소셜 로그인</td>
                    <td className="py-2 pr-4">이메일 주소, 이름, 프로필 사진 URL</td>
                    <td className="py-2">Google OAuth 2.0 인증</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">서비스 이용 과정</td>
                    <td className="py-2 pr-4">학습 기록(풀이 이력, 정답률, 소요 시간), 학습 진도(XP, 레벨, 배지, 스트릭), 오답 노트, 연습문제 로그</td>
                    <td className="py-2">서비스 이용 시 자동 생성</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">사진 풀이 기능</td>
                    <td className="py-2 pr-4">이용자가 촬영·업로드한 수학 문제 이미지</td>
                    <td className="py-2">이용자 직접 제공</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">AI 채팅 기능</td>
                    <td className="py-2 pr-4">이용자가 입력한 질문 텍스트</td>
                    <td className="py-2">이용자 직접 입력</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">구독 정보</td>
                    <td className="py-2 pr-4">구독 플랜(Free/Pro), 구독 시작·만료일</td>
                    <td className="py-2">서비스 이용 시 자동 생성</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 제2조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제2조 (개인정보의 처리 목적)</h2>
            <p className="mb-2">회사는 수집한 개인정보를 다음의 목적으로 처리합니다.</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>회원 가입·로그인 및 이용자 식별</li>
              <li>AI 기반 수학 풀이 서비스 제공 (사진 풀이, 채팅 질의응답)</li>
              <li>학습 진도 추적 및 맞춤형 학습 추천</li>
              <li>연습문제 제공 및 오답 분석</li>
              <li>구독(Pro) 서비스 관리</li>
              <li>서비스 개선 및 신규 기능 개발</li>
              <li>이용자 문의 및 불만 처리</li>
            </ul>
          </section>

          {/* 제3조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제3조 (개인정보의 보유 및 파기)</h2>
            <p className="mb-2">
              회사는 개인정보의 수집·이용 목적이 달성된 후에는 해당 정보를 지체 없이 파기합니다.
            </p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li><strong>회원 정보(이메일, 이름, 프로필 사진):</strong> 회원 탈퇴 시 즉시 파기</li>
              <li><strong>학습 기록 및 진도 데이터:</strong> 이용자의 브라우저 로컬 저장소(localStorage)에 저장되며, 이용자가 직접 삭제하거나 브라우저 데이터 삭제 시 파기</li>
              <li><strong>AI API 전송 데이터(이미지, 텍스트):</strong> API 호출 완료 후 회사 서버에 별도 저장하지 않음 (제3자 서버 정책은 제5조 참조)</li>
              <li><strong>관련 법령에 따른 보존:</strong> 전자상거래 등에서의 소비자 보호에 관한 법률에 따라 계약·결제 기록은 5년, 소비자 불만·분쟁 처리 기록은 3년간 보관</li>
            </ul>
          </section>

          {/* 제4조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제4조 (자동 수집 장치의 설치·운영 및 거부)</h2>
            <p className="mb-2">
              회사는 별도의 쿠키(Cookie)를 사용하지 않으나, 브라우저의 <strong>localStorage</strong>를
              활용하여 다음 데이터를 이용자의 기기에 저장합니다.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-4 font-medium">저장 키</th>
                    <th className="text-left py-2 font-medium">저장 내용</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="py-2 pr-4 font-mono text-xs">mt-gamification</td>
                    <td className="py-2">XP, 레벨, 배지, 스트릭, 총 풀이 수</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-mono text-xs">mt-learning-progress</td>
                    <td className="py-2">단원별 학습 진도, 일별 학습 기록</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-mono text-xs">mt-daily-usage-v2</td>
                    <td className="py-2">일일 기능별 사용 횟수 (사진 풀이, 연습문제, 채팅 등)</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-mono text-xs">mt-subscription</td>
                    <td className="py-2">구독 플랜, 활성화 및 만료 일시</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-mono text-xs">mt-wrong-notes</td>
                    <td className="py-2">오답 노트 (틀린 문제, 정답, 풀이)</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-mono text-xs">mt-practice-log</td>
                    <td className="py-2">연습문제 풀이 기록 (날짜, 단원, 정답률, 소요 시간)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">
              이용자는 브라우저 설정에서 localStorage 데이터를 직접 삭제할 수 있습니다.
              다만, 삭제 시 학습 기록 및 진도가 초기화됩니다.
            </p>
          </section>

          {/* 제5조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제5조 (개인정보의 제3자 제공 및 처리 위탁)</h2>
            <p className="mb-2">
              회사는 원칙적으로 이용자의 동의 없이 개인정보를 제3자에게 제공하지 않습니다.
              다만, 서비스 제공을 위해 다음과 같이 외부 서비스에 데이터를 전송합니다.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-4 font-medium">제공받는 자</th>
                    <th className="text-left py-2 pr-4 font-medium">전송 데이터</th>
                    <th className="text-left py-2 pr-4 font-medium">목적</th>
                    <th className="text-left py-2 font-medium">보유 기간</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="py-2 pr-4">Google LLC (Gemini API)</td>
                    <td className="py-2 pr-4">이용자가 입력한 수학 문제 텍스트, 업로드한 수학 문제 이미지</td>
                    <td className="py-2 pr-4">AI 기반 수학 풀이 생성</td>
                    <td className="py-2">Google API 정책에 따름</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">Google LLC (OAuth)</td>
                    <td className="py-2 pr-4">인증 토큰</td>
                    <td className="py-2 pr-4">소셜 로그인 인증</td>
                    <td className="py-2">세션 종료 시까지</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">Wolfram Alpha LLC</td>
                    <td className="py-2 pr-4">수학 수식 텍스트</td>
                    <td className="py-2 pr-4">수학 연산 검증</td>
                    <td className="py-2">Wolfram 정책에 따름</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-muted-foreground">
              ※ Google Gemini API로 전송된 텍스트 및 이미지 데이터는 Google의{' '}
              <a
                href="https://ai.google.dev/gemini-api/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground"
              >
                Gemini API 이용약관
              </a>
              에 따라 처리됩니다. 이용자의 데이터가 AI 모델 학습에 사용될 수 있으며,
              민감한 개인정보가 포함된 이미지는 업로드하지 않도록 주의해 주세요.
            </p>
          </section>

          {/* 제6조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제6조 (정보주체의 권리·의무 및 행사 방법)</h2>
            <p className="mb-2">
              이용자(정보주체)는 회사에 대해 언제든지 다음 각 호의 개인정보 보호 관련 권리를 행사할 수 있습니다.
            </p>
            <ol className="list-decimal list-inside space-y-2 pl-2">
              <li><strong>개인정보 열람 요구:</strong> 회사가 보유하고 있는 본인의 개인정보를 열람할 수 있습니다.</li>
              <li><strong>오류 정정 요구:</strong> 개인정보에 오류가 있는 경우 정정을 요구할 수 있습니다.</li>
              <li><strong>삭제 요구:</strong> 개인정보의 삭제를 요구할 수 있습니다.</li>
              <li><strong>처리정지 요구:</strong> 개인정보의 처리 정지를 요구할 수 있습니다.</li>
            </ol>
            <p className="mt-3">
              위 권리 행사는 이메일(support@lightonpluslab.com)을 통해 요청하실 수 있으며,
              회사는 지체 없이(10일 이내) 필요한 조치를 취하겠습니다.
            </p>
            <p className="mt-2">
              이용자의 브라우저 localStorage에 저장된 학습 데이터는 이용자가 직접 브라우저 설정에서
              삭제할 수 있습니다. (설정 → 개인정보 및 보안 → 사이트 데이터 삭제)
            </p>
          </section>

          {/* 제7조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">
              제7조 (14세 미만 아동의 개인정보 보호)
            </h2>
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <p className="mb-3">
                회사는 「개인정보 보호법」 제22조에 따라 <strong>14세 미만 아동</strong>의 개인정보를
                수집·이용하기 위해 다음과 같은 조치를 취합니다.
              </p>
              <ol className="list-decimal list-inside space-y-2 pl-2">
                <li>
                  14세 미만 아동이 서비스에 가입(Google 로그인)하고자 하는 경우,
                  <strong> 법정대리인(부모 등)의 동의</strong>를 받아야 합니다.
                </li>
                <li>
                  법정대리인은 아동의 개인정보에 대해 열람, 정정, 삭제, 처리정지를 요구할 수 있습니다.
                </li>
                <li>
                  법정대리인의 동의 없이 수집된 14세 미만 아동의 개인정보가 확인될 경우,
                  해당 정보를 지체 없이 파기합니다.
                </li>
                <li>
                  회사는 법정대리인의 동의를 확인하기 위해 법정대리인의 이름, 연락처(이메일 또는 전화번호)를
                  추가로 수집할 수 있습니다.
                </li>
              </ol>
              <p className="mt-3 text-muted-foreground text-sm">
                ※ 본 서비스는 초등학교 1학년부터 이용 가능하며, 14세 미만 아동의 서비스 이용이 예상됩니다.
                보호자께서는 자녀의 서비스 이용에 관심을 가져주시기 바랍니다.
              </p>
            </div>
          </section>

          {/* 제8조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제8조 (개인정보의 안전성 확보 조치)</h2>
            <p className="mb-2">
              회사는 개인정보의 안전성 확보를 위해 다음과 같은 조치를 취하고 있습니다.
            </p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>HTTPS(SSL/TLS) 암호화 통신 적용</li>
              <li>Google OAuth 2.0을 통한 안전한 인증 (비밀번호 직접 저장 없음)</li>
              <li>API 키 및 인증 정보의 서버 측 관리</li>
              <li>학습 데이터의 이용자 기기 내 로컬 저장 (서버 미전송)</li>
              <li>정기적인 보안 점검 및 취약점 관리</li>
            </ul>
          </section>

          {/* 제9조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제9조 (개인정보 보호책임자)</h2>
            <p className="mb-2">
              회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 이용자의 개인정보 관련
              불만 처리 및 피해 구제를 위해 아래와 같이 개인정보 보호책임자를 지정하고 있습니다.
            </p>
            <div className="rounded-lg border border-border p-4 space-y-1">
              <p><strong>개인정보 보호책임자</strong></p>
              <p>성명: 박승혁</p>
              <p>직위: 대표</p>
              <p>이메일: support@lightonpluslab.com</p>
              <p>전화: 070-8098-5734</p>
            </div>
          </section>

          {/* 제10조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제10조 (권익침해 구제방법)</h2>
            <p className="mb-2">
              이용자는 개인정보 침해로 인한 피해 구제를 위해 다음 기관에 상담·신고할 수 있습니다.
            </p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>개인정보침해 신고센터 (한국인터넷진흥원): 118, privacy.kisa.or.kr</li>
              <li>개인정보 분쟁조정위원회: 1833-6972, kopico.go.kr</li>
              <li>대검찰청 사이버수사과: 1301, spo.go.kr</li>
              <li>경찰청 사이버수사국: 182, ecrm.police.go.kr</li>
            </ul>
          </section>

          {/* 제11조 */}
          <section>
            <h2 className="text-lg font-semibold mb-3">제11조 (개인정보처리방침의 변경)</h2>
            <p>
              본 개인정보처리방침은 법령, 정책 또는 보안 기술의 변경에 따라 내용이 추가·삭제·수정될 수 있습니다.
              변경 시에는 시행일 최소 7일 전부터 서비스 내 공지사항 또는 이메일을 통해 고지하겠습니다.
            </p>
          </section>

          {/* Footer */}
          <footer className="pt-6 border-t border-border text-sm text-muted-foreground">
            <p>시행일: 2026년 3월 22일</p>
            <p>상호: 라이트온 플러스 랩 (LightOn Plus Lab)</p>
            <p>© 2026 LightOn Plus Lab. All rights reserved.</p>
          </footer>
        </div>
      </div>
    </div>
  )
}
