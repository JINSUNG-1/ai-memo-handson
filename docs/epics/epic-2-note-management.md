# Epic 2: 노트 관리 시스템

## Epic 목표
사용자별로 격리된 안전한 메모 CRUD 시스템을 구축하여 AI 메모장의 핵심 기능을 제공하고, 모든 고급 기능(음성인식, AI 처리)의 기반이 되는 데이터 모델을 확립한다.

## Epic 설명

### 기존 시스템 컨텍스트
- **현재 상태:** 인증 시스템 구축 완료 (Epic 1 의존)
- **기술 스택:** Next.js Server Actions, Drizzle ORM, Supabase Postgres
- **통합 지점:** 사용자 인증, 향후 음성인식 및 AI 처리 시스템

### 구현 세부사항
- **추가/변경사항:** 완전한 노트 CRUD 시스템 구현
- **통합 방식:** 
  - 사용자 ID 기반 데이터 격리
  - Server Actions을 통한 안전한 데이터 조작
  - Drizzle 스키마 기반 타입 안전성
- **성공 기준:**
  - 노트 생성/수정/삭제 성공률 99% 이상
  - 사용자 간 데이터 누수 0건
  - 페이지 로드 시간 2초 이내

## 포함 스토리

### 1. 노트 데이터 모델 및 스키마 설계
**목표:** 확장 가능하고 안전한 노트 데이터 구조 설계
- Drizzle 스키마 정의 (notes, note_tags, summaries 테이블)
- 사용자 ID 기반 권한 스코프 설계
- 인덱스 최적화 (검색 성능 고려)
- 마이그레이션 스크립트 작성

### 2. 노트 목록 조회 시스템
**목표:** 사용자의 노트를 효율적으로 표시하는 리스트 UI
- 페이지네이션 또는 무한 스크롤
- 노트 미리보기 (제목, 날짜, 태그, 요약 일부)
- 정렬 옵션 (최신순, 제목순, 수정일순)
- 빈 상태 및 로딩 상태 처리

### 3. 노트 작성 및 편집 시스템
**목표:** 직관적이고 반응형인 노트 에디터 구현
- 제목과 본문 입력 인터페이스
- 실시간 자동 저장 (draft 상태)
- 마크다운 지원 (선택적)
- 편집 중 충돌 방지

### 4. 노트 상세 조회 시스템  
**목표:** 개별 노트의 완전한 내용과 메타데이터 표시
- 노트 내용 렌더링
- 생성/수정 날짜 표시
- 태그 및 요약 정보 (AI 처리 결과)
- 편집/삭제 액션 버튼

### 5. 노트 삭제 및 복구 시스템
**목표:** 안전한 노트 삭제와 실수 방지 메커니즘
- 삭제 확인 다이얼로그
- 소프트 삭제 (30일 보관)
- 휴지통 기능
- 영구 삭제 및 복구 기능

## 호환성 요구사항
- ✅ Epic 1 (사용자 인증) 완료 필수
- ✅ Drizzle ORM 마이그레이션 시스템 호환
- ✅ Next.js App Router 라우팅 패턴 준수
- ✅ 향후 Epic 3, 4의 데이터 요구사항 고려

## 위험 완화

### 주요 위험
1. 사용자 간 데이터 누수로 인한 프라이버시 침해
2. 대용량 노트 처리 시 성능 저하

### 완화 방안
1. **데이터 격리:**
   - 모든 쿼리에 user_id WHERE 조건 강제
   - Row Level Security (RLS) 정책 적용
   - 서버 액션에서 사용자 검증 이중화
2. **성능 최적화:**
   - 페이지네이션으로 대용량 데이터 처리
   - 적절한 인덱스 설계
   - 클라이언트 캐싱 전략

### 롤백 계획
- 데이터베이스 마이그레이션 롤백 스크립트 준비
- 이전 노트 데이터 백업 및 복구 절차
- 긴급 읽기 전용 모드 전환 기능

## 완료 정의
- ✅ 모든 스토리의 승인 기준 충족
- ✅ 노트 CRUD 기능 정상 동작
- ✅ 사용자 권한 스코프 정상 동작 확인
- ✅ 성능 테스트 통과 (1000개 노트 기준)
- ✅ 보안 테스트 통과 (권한 누수 없음)
- ✅ 접근성 기준 준수 확인

## 기술적 고려사항

### 데이터베이스 스키마
```sql
-- notes 테이블
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- note_tags 테이블  
CREATE TABLE note_tags (
  note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  PRIMARY KEY (note_id, tag)
);

-- summaries 테이블
CREATE TABLE summaries (
  note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
  model TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (note_id, model)
);
```

### 성능 최적화
- `notes.user_id`에 인덱스 생성
- `notes.created_at`에 내림차순 인덱스
- `note_tags.tag`에 GIN 인덱스 (검색용)
- 적절한 LIMIT/OFFSET 활용

### 보안 고려사항
- 모든 Server Action에서 사용자 인증 확인
- SQL 인젝션 방지 (Drizzle ORM 활용)
- XSS 방지 (입력 데이터 검증 및 이스케이프)
- CSRF 보호 (Next.js 기본 제공)

### 사용자 경험
- 반응형 디자인 (모바일 우선)
- 적절한 로딩 상태 표시
- 에러 상태 사용자 친화적 처리
- 키보드 단축키 지원 (Ctrl+S 저장 등)

