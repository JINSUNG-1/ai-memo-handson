// __tests__/components/signup-form.test.tsx
// 회원가입 폼 컴포넌트의 통합 테스트
// 사용자 상호작용과 폼 검증 플로우 테스트
// 관련 파일: components/auth/signup-form.tsx, lib/auth/actions.ts

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SignUpForm } from '../../components/auth/signup-form'

// Mock the auth actions
jest.mock('../../lib/auth/actions', () => ({
  signUpAction: jest.fn(),
}))

const mockSignUpAction = require('../../lib/auth/actions').signUpAction as jest.MockedFunction<any>

describe('SignUpForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders signup form with all required fields', () => {
    render(<SignUpForm />)

    expect(screen.getByRole('heading', { name: '회원가입' })).toBeInTheDocument()
    expect(screen.getByLabelText('이메일')).toBeInTheDocument()
    expect(screen.getByLabelText('비밀번호')).toBeInTheDocument()
    expect(screen.getByLabelText('비밀번호 확인')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '회원가입' })).toBeInTheDocument()
    expect(screen.getByText('로그인')).toBeInTheDocument()
  })

  test('shows validation errors for invalid inputs', async () => {
    const user = userEvent.setup()
    render(<SignUpForm />)

    const submitButton = screen.getByRole('button', { name: '회원가입' })
    
    // Submit empty form
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('이메일을 입력해주세요.')).toBeInTheDocument()
      expect(screen.getByText('비밀번호는 최소 8자 이상이어야 합니다.')).toBeInTheDocument()
      expect(screen.getByText('비밀번호 확인을 입력해주세요.')).toBeInTheDocument()
    })
  })

  test('shows password mismatch error', async () => {
    const user = userEvent.setup()
    render(<SignUpForm />)

    await user.type(screen.getByLabelText('이메일'), 'test@example.com')
    await user.type(screen.getByLabelText('비밀번호'), 'Password123')
    await user.type(screen.getByLabelText('비밀번호 확인'), 'Password456')
    
    await user.click(screen.getByRole('button', { name: '회원가입' }))

    await waitFor(() => {
      expect(screen.getByText('비밀번호가 일치하지 않습니다.')).toBeInTheDocument()
    })
  })

  test('calls signUpAction with valid form data', async () => {
    const user = userEvent.setup()
    mockSignUpAction.mockResolvedValue({
      success: true,
      message: '회원가입이 완료되었습니다.',
    })

    render(<SignUpForm />)

    await user.type(screen.getByLabelText('이메일'), 'test@example.com')
    await user.type(screen.getByLabelText('비밀번호'), 'Password123')
    await user.type(screen.getByLabelText('비밀번호 확인'), 'Password123')
    
    await user.click(screen.getByRole('button', { name: '회원가입' }))

    await waitFor(() => {
      expect(mockSignUpAction).toHaveBeenCalledWith(expect.any(FormData))
    })
  })

  test('displays success message on successful signup', async () => {
    const user = userEvent.setup()
    mockSignUpAction.mockResolvedValue({
      success: true,
      message: '회원가입이 완료되었습니다.',
    })

    render(<SignUpForm />)

    await user.type(screen.getByLabelText('이메일'), 'test@example.com')
    await user.type(screen.getByLabelText('비밀번호'), 'Password123')
    await user.type(screen.getByLabelText('비밀번호 확인'), 'Password123')
    
    await user.click(screen.getByRole('button', { name: '회원가입' }))

    await waitFor(() => {
      expect(screen.getByText('회원가입이 완료되었습니다.')).toBeInTheDocument()
    })
  })

  test('displays error message on failed signup', async () => {
    const user = userEvent.setup()
    mockSignUpAction.mockResolvedValue({
      success: false,
      message: '이미 등록된 이메일입니다.',
    })

    render(<SignUpForm />)

    await user.type(screen.getByLabelText('이메일'), 'existing@example.com')
    await user.type(screen.getByLabelText('비밀번호'), 'Password123')
    await user.type(screen.getByLabelText('비밀번호 확인'), 'Password123')
    
    await user.click(screen.getByRole('button', { name: '회원가입' }))

    await waitFor(() => {
      expect(screen.getByText('이미 등록된 이메일입니다.')).toBeInTheDocument()
    })
  })

  test('disables form during submission', async () => {
    const user = userEvent.setup()
    mockSignUpAction.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)))

    render(<SignUpForm />)

    await user.type(screen.getByLabelText('이메일'), 'test@example.com')
    await user.type(screen.getByLabelText('비밀번호'), 'Password123')
    await user.type(screen.getByLabelText('비밀번호 확인'), 'Password123')
    
    await user.click(screen.getByRole('button', { name: '회원가입' }))

    expect(screen.getByRole('button', { name: '처리 중...' })).toBeDisabled()
    expect(screen.getByLabelText('이메일')).toBeDisabled()
    expect(screen.getByLabelText('비밀번호')).toBeDisabled()
    expect(screen.getByLabelText('비밀번호 확인')).toBeDisabled()
  })
})
