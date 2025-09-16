// app/signup/page.tsx
// 회원가입 페이지 구현
// 이메일/비밀번호 기반 사용자 등록 기능 제공
// 관련 파일: components/auth/signup-form.tsx, lib/auth/actions.ts, app/layout.tsx

import { SignUpForm } from '@/components/auth/signup-form'

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI 메모장
          </h1>
          <p className="text-gray-600">
            똑똑한 메모 관리를 시작하세요
          </p>
        </div>
        <SignUpForm />
      </div>
    </div>
  )
}

export const metadata = {
  title: '회원가입 | AI 메모장',
  description: 'AI 메모장 서비스에 가입하여 스마트한 메모 관리를 시작하세요.',
}
