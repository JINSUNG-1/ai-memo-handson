// app/login/page.tsx
// 로그인 페이지 (기본 구조)
// 추후 스토리에서 구현될 로그인 기능을 위한 기본 페이지
// 관련 파일: app/signup/page.tsx, components/auth/signup-form.tsx

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">로그인</h1>
        <p className="text-gray-600 mb-8">
          로그인 기능은 추후 구현 예정입니다.
        </p>
        <a
          href="/signup"
          className="text-blue-600 hover:underline"
        >
          회원가입하러 가기
        </a>
      </div>
    </div>
  )
}

export const metadata = {
  title: '로그인 | AI 메모장',
  description: 'AI 메모장 서비스에 로그인하세요.',
}
