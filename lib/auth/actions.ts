// lib/auth/actions.ts
// 회원가입 관련 서버 액션 구현
// Supabase Auth를 사용한 사용자 등록 및 에러 핸들링
// 관련 파일: app/signup/page.tsx, lib/supabase.ts, lib/auth/types.ts

'use server'

import { redirect } from 'next/navigation'
import { supabase } from '../supabase'
import { SignUpFormData, SignUpResponse } from './types'
import { validateSignUpForm } from './validation'

export async function signUpAction(formData: FormData): Promise<SignUpResponse> {
  const data: SignUpFormData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  }

  // 클라이언트 사이드 검증을 서버에서도 재검증
  const validation = validateSignUpForm(data)
  if (!validation.isValid) {
    return {
      success: false,
      message: '입력 정보를 확인해주세요.',
      errors: validation.errors
    }
  }

  try {
    // 환경변수가 설정되지 않았을 때 모의 응답 반환
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!supabaseUrl || supabaseUrl === 'https://placeholder.supabase.co') {
      console.log('데모 모드로 실행 중...')
      return {
        success: true,
        message: '✅ 데모 모드: 회원가입이 시뮬레이션되었습니다! 실제 회원가입을 위해서는 Supabase 환경변수를 설정하세요.'
      }
    }

    console.log('실제 Supabase 회원가입 시도...')
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`
      }
    })

    if (error) {
      // Supabase 에러를 사용자 친화적 메시지로 매핑
      let message = '회원가입 중 오류가 발생했습니다.'
      
      switch (error.message) {
        case 'User already registered':
          message = '이미 등록된 이메일입니다.'
          break
        case 'Password should be at least 6 characters':
          message = '비밀번호는 최소 6자 이상이어야 합니다.'
          break
        case 'Signup requires a valid password':
          message = '유효한 비밀번호를 입력해주세요.'
          break
        case 'Unable to validate email address: invalid format':
          message = '올바른 이메일 형식을 입력해주세요.'
          break
      }

      return {
        success: false,
        message
      }
    }

    if (authData.user && !authData.session) {
      // 이메일 인증이 필요한 경우
      return {
        success: true,
        message: '회원가입이 완료되었습니다. 이메일을 확인하여 계정을 활성화해주세요.'
      }
    }

    // 성공적인 회원가입
    redirect('/onboarding')
  } catch (error) {
    console.error('Signup error:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      data: data
    })
    return {
      success: false,
      message: `서버 오류가 발생했습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`
    }
  }
}
