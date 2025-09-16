// lib/supabase.ts
// Supabase 클라이언트 설정 및 인스턴스 생성
// 클라이언트와 서버 사이드에서 모두 사용되는 Supabase 연결 관리
// 관련 파일: app/signup/page.tsx, lib/auth/actions.ts, lib/auth/types.ts

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// 환경변수가 설정되지 않았을 때 경고 출력
if (!supabaseUrl) {
  console.warn('⚠️  Supabase URL이 설정되지 않았습니다. .env.local 파일에 NEXT_PUBLIC_SUPABASE_URL을 설정하세요.')
}

if (!supabaseAnonKey) {
  console.warn('⚠️  Supabase Anon Key가 설정되지 않았습니다. .env.local 파일에 NEXT_PUBLIC_SUPABASE_ANON_KEY를 설정하세요.')
}

// 환경변수가 있을 때만 실제 클라이언트 생성, 없으면 더미 클라이언트
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createClient('https://placeholder.supabase.co', 'placeholder-key')
