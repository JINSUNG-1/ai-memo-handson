// __tests__/auth/validation.test.ts
// 인증 관련 유효성 검사 함수들의 단위 테스트
// 이메일, 비밀번호 검증 로직의 정확성 확인
// 관련 파일: lib/auth/validation.ts, lib/auth/types.ts

import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  validateSignUpForm,
} from '../../lib/auth/validation'

describe('Email Validation', () => {
  test('should validate correct email format', () => {
    expect(validateEmail('test@example.com')).toBeNull()
    expect(validateEmail('user.name+tag@domain.co.kr')).toBeNull()
  })

  test('should reject invalid email formats', () => {
    expect(validateEmail('')).toBe('이메일을 입력해주세요.')
    expect(validateEmail('invalid-email')).toBe('올바른 이메일 형식을 입력해주세요.')
    expect(validateEmail('test@')).toBe('올바른 이메일 형식을 입력해주세요.')
    expect(validateEmail('@example.com')).toBe('올바른 이메일 형식을 입력해주세요.')
  })
})

describe('Password Validation', () => {
  test('should validate strong passwords', () => {
    expect(validatePassword('Password123')).toBeNull()
    expect(validatePassword('MySecret1')).toBeNull()
  })

  test('should reject weak passwords', () => {
    expect(validatePassword('')).toBe('비밀번호를 입력해주세요.')
    expect(validatePassword('short')).toBe('비밀번호는 최소 8자 이상이어야 합니다.')
    expect(validatePassword('onlylowercase')).toBe('비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다.')
    expect(validatePassword('ONLYUPPERCASE')).toBe('비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다.')
    expect(validatePassword('NoNumbers')).toBe('비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다.')
  })
})

describe('Confirm Password Validation', () => {
  test('should validate matching passwords', () => {
    expect(validateConfirmPassword('Password123', 'Password123')).toBeNull()
  })

  test('should reject non-matching passwords', () => {
    expect(validateConfirmPassword('Password123', '')).toBe('비밀번호 확인을 입력해주세요.')
    expect(validateConfirmPassword('Password123', 'Password456')).toBe('비밀번호가 일치하지 않습니다.')
  })
})

describe('Sign Up Form Validation', () => {
  test('should validate correct form data', () => {
    const result = validateSignUpForm({
      email: 'test@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    })

    expect(result.isValid).toBe(true)
    expect(result.errors.email).toBeNull()
    expect(result.errors.password).toBeNull()
    expect(result.errors.confirmPassword).toBeNull()
  })

  test('should catch multiple validation errors', () => {
    const result = validateSignUpForm({
      email: 'invalid-email',
      password: 'weak',
      confirmPassword: 'different',
    })

    expect(result.isValid).toBe(false)
    expect(result.errors.email).toBe('올바른 이메일 형식을 입력해주세요.')
    expect(result.errors.password).toBe('비밀번호는 최소 8자 이상이어야 합니다.')
    expect(result.errors.confirmPassword).toBe('비밀번호가 일치하지 않습니다.')
  })
})
