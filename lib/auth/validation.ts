// lib/auth/validation.ts
// 클라이언트 사이드 폼 유효성 검사 로직
// 이메일 형식과 비밀번호 강도 검증 함수들 제공
// 관련 파일: components/auth/signup-form.tsx, lib/auth/types.ts, lib/auth/actions.ts

import { SignUpFormData } from './types'

export function validateEmail(email: string): string | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  
  if (!email) {
    return '이메일을 입력해주세요.'
  }
  
  if (!emailRegex.test(email)) {
    return '올바른 이메일 형식을 입력해주세요.'
  }
  
  return null
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return '비밀번호를 입력해주세요.'
  }
  
  if (password.length < 8) {
    return '비밀번호는 최소 8자 이상이어야 합니다.'
  }
  
  if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
    return '비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다.'
  }
  
  return null
}

export function validateConfirmPassword(password: string, confirmPassword: string): string | null {
  if (!confirmPassword) {
    return '비밀번호 확인을 입력해주세요.'
  }
  
  if (password !== confirmPassword) {
    return '비밀번호가 일치하지 않습니다.'
  }
  
  return null
}

export function validateSignUpForm(data: SignUpFormData) {
  const errors = {
    email: validateEmail(data.email),
    password: validatePassword(data.password),
    confirmPassword: validateConfirmPassword(data.password, data.confirmPassword)
  }
  
  const hasErrors = Object.values(errors).some(error => error !== null)
  
  return {
    isValid: !hasErrors,
    errors
  }
}
