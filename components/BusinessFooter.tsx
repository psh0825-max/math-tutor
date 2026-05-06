"use client";

import Link from "next/link";

export default function BusinessFooter() {
  return (
    <footer className="border-t border-white/10 bg-black/30 backdrop-blur-sm mt-16">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-sm font-bold text-white mb-2">LightOn Plus Lab</h3>
            <div className="text-xs text-gray-500 space-y-1 leading-relaxed">
              <p>대표: 박승혁</p>
              <p>사업자등록번호: 229-15-70907</p>
              <p>통신판매업신고: 제 2026-안양동안-0514 호</p>
              <p>주소: 경기도 안양시 동안구 관평로 333, 6동 504호</p>
              <p>이메일: support@lightonpluslab.com</p>
              <p>전화: 070-8098-5734</p>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-2">법적 고지</h4>
            <div className="flex flex-wrap gap-3 text-xs">
              <Link href="/terms" className="text-gray-400 hover:text-white transition-colors">이용약관</Link>
              <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors">개인정보처리방침</Link>
              <Link href="/refund" className="text-gray-400 hover:text-white transition-colors">환불정책</Link>
              <Link href="/pricing" className="text-gray-400 hover:text-white transition-colors">요금제</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-white/5 pt-4 text-center text-xs text-gray-600">
          © {new Date().getFullYear()} LightOn Plus Lab. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
