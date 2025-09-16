// app/onboarding/page.tsx
// 온보딩 페이지 (임시 구현)
// 회원가입 완료 후 사용자가 리다이렉트되는 페이지
// 관련 파일: lib/auth/actions.ts, app/signup/page.tsx

export default function OnboardingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          환영합니다! 🎉
        </h1>
        <p className="text-gray-600 mb-8">
          AI 메모장에 성공적으로 가입하셨습니다.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
          <p className="text-blue-800 text-sm">
            이메일을 확인하여 계정을 활성화해주세요.
            <br />
            활성화 후 로그인할 수 있습니다.
          </p>
        </div>
      </div>
    </div>
  )
}

export const metadata = {
  title: '온보딩 | AI 메모장',
  description: 'AI 메모장 서비스에 오신 것을 환영합니다.',
}
