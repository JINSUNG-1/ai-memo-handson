// lib/auth/types.ts
// 인증 관련 TypeScript 타입 정의
// 회원가입, 로그인 등 인증 플로우에서 사용되는 데이터 타입들
// 관련 파일: lib/auth/actions.ts, app/signup/page.tsx, components/auth/signup-form.tsx

export interface SignUpFormData {
  email: string
  password: string
  confirmPassword: string
}

export interface SignUpResponse {
  success: boolean
  message: string
  errors?: {
    email?: string
    password?: string
    confirmPassword?: string
  }
}

export interface AuthError {
  message: string
  field?: string
}
