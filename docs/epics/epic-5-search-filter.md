# Epic 5: 검색 및 필터링

## Epic 목표
Postgres Full Text Search와 태그 기반 필터링을 활용하여 사용자가 방대한 메모 컬렉션에서 원하는 정보를 빠르고 정확하게 찾을 수 있는 강력한 검색 시스템을 제공한다.

## Epic 설명

### 기존 시스템 컨텍스트
- **현재 상태:** 노트 관리 (Epic 2) 및 AI 처리 (Epic 4) 완료
- **기술 스택:** Postgres Full Text Search, GIN 인덱스, Next.js, 기존 노트/태그 데이터
- **통합 지점:** 노트 목록 UI, 태그 시스템, AI 생성 요약

### 구현 세부사항
- **추가/변경사항:** 전문 검색 및 고급 필터링 기능 추가
- **통합 방식:**
  - 기존 노트 목록 컴포넌트에 검색/필터 UI 통합
  - Postgres Full Text Search로 검색 성능 최적화
  - 태그 기반 다중 필터링 지원
  - 검색 결과 하이라이팅 및 관련도 순 정렬
- **성공 기준:**
  - 검색 정확도 90% 이상
  - 검색 응답 시간 500ms 이하
  - 고급 필터 사용률 30% 이상
  - 검색 결과 없음 비율 15% 이하

## 포함 스토리

### 1. 전문 검색 엔진 구축
**목표:** Postgres Full Text Search 기반 빠르고 정확한 검색 시스템
- 한국어 텍스트 검색 최적화
- 제목, 본문, 요약에 대한 가중치 기반 검색
- 검색어 하이라이팅 및 스니펫 생성
- 검색 결과 관련도 순 정렬

### 2. 태그 기반 필터링 시스템
**목표:** 다중 태그 선택을 통한 유연한 메모 필터링
- 태그 클라우드 또는 체크박스 기반 UI
- 다중 태그 AND/OR 조건 필터링
- 인기 태그 및 최근 사용 태그 우선 표시
- 태그별 메모 개수 표시

### 3. 고급 검색 및 정렬 옵션
**목표:** 다양한 검색 조건과 정렬 옵션 제공
- 날짜 범위 필터 (생성일, 수정일)
- 검색 범위 선택 (제목만, 본문만, 전체)
- 정렬 옵션 (관련도, 최신순, 오래된순, 제목순)
- 검색 기록 및 자동완성 기능

## 호환성 요구사항
- ✅ Epic 2 (노트 관리) 및 Epic 4 (AI 처리) 완료 필수
- ✅ 기존 notes, note_tags, summaries 테이블 활용
- ✅ Postgres Full Text Search 기능 활용
- ✅ 기존 노트 목록 UI 패턴 유지
- ✅ 모바일 반응형 검색 UI 지원

## 위험 완화

### 주요 위험
1. **검색 성능 저하:** 대용량 데이터에서 검색 속도 저하
2. **검색 정확도 부족:** 한국어 특성상 검색 결과 부정확
3. **복잡한 UI:** 고급 필터로 인한 사용성 저하

### 완화 방안
1. **성능 최적화:**
   - 적절한 GIN 인덱스 설계
   - 검색어 캐싱 및 결과 페이지네이션
   - 검색 쿼리 최적화 및 성능 모니터링
   - 필요시 ElasticSearch 등 전문 검색 엔진 고려
2. **정확도 향상:**
   - 한국어 형태소 분석 고려
   - 동의어 및 유사어 처리
   - 사용자 검색 패턴 분석 및 개선
   - 검색 결과 피드백 수집
3. **사용성 개선:**
   - 단계적 필터 공개 (기본/고급)
   - 직관적인 필터 UI 설계
   - 검색 도움말 및 팁 제공
   - 사용자 테스트 기반 UI 개선

### 롤백 계획
- 단순 SQL LIKE 검색으로 폴백
- 필터 기능 비활성화 옵션
- 기본 날짜순 정렬로 복귀

## 완료 정의
- ✅ 모든 스토리의 승인 기준 충족
- ✅ 전문 검색 정확도 및 성능 기준 달성
- ✅ 태그 필터링 정상 동작
- ✅ 고급 검색 옵션 모든 기능 검증
- ✅ 모바일/데스크톱 반응형 UI 확인
- ✅ 대용량 데이터 성능 테스트 통과

## 기술적 고려사항

### Postgres Full Text Search 설정
```sql
-- 검색용 인덱스 생성
CREATE INDEX idx_notes_search ON notes 
USING GIN (to_tsvector('korean', title || ' ' || content));

-- 요약 검색 인덱스
CREATE INDEX idx_summaries_search ON summaries 
USING GIN (to_tsvector('korean', content));

-- 태그 검색 인덱스  
CREATE INDEX idx_note_tags_tag ON note_tags USING GIN (tag);

-- 복합 검색 쿼리 예시
SELECT n.*, 
       ts_rank(to_tsvector('korean', n.title || ' ' || n.content), 
               plainto_tsquery('korean', $1)) as rank
FROM notes n
WHERE to_tsvector('korean', n.title || ' ' || n.content) 
      @@ plainto_tsquery('korean', $1)
  AND n.user_id = $2
ORDER BY rank DESC, n.updated_at DESC;
```

### 검색 성능 최적화
- 검색어별 결과 캐싱 (Redis 활용 고려)
- 검색 결과 페이지네이션 (20개씩)
- 인기 검색어 사전 인덱싱
- 검색 쿼리 실행 계획 모니터링

### 사용자 인터페이스
```typescript
// 검색 상태 관리
interface SearchState {
  query: string;
  tags: string[];
  dateRange: { from: Date; to: Date } | null;
  sortBy: 'relevance' | 'created' | 'updated' | 'title';
  scope: 'all' | 'title' | 'content';
}

// 검색 결과 타입
interface SearchResult {
  note: Note;
  rank: number;
  snippet: string;
  highlightedTitle: string;
  matchedTags: string[];
}
```

### 검색 기능 구현
- 검색어 디바운싱 (300ms)으로 성능 최적화
- 검색 히스토리 로컬 스토리지 저장
- 검색 결과 무한 스크롤 또는 페이지네이션
- 검색어 하이라이팅 (mark.js 또는 커스텀)

### 필터링 로직
```sql
-- 다중 태그 AND 조건 필터링
SELECT DISTINCT n.*
FROM notes n
JOIN note_tags nt ON n.id = nt.note_id
WHERE nt.tag = ANY($1::text[])
  AND n.user_id = $2
GROUP BY n.id
HAVING COUNT(DISTINCT nt.tag) = $3; -- 선택된 태그 수와 일치

-- 다중 태그 OR 조건 필터링  
SELECT DISTINCT n.*
FROM notes n
JOIN note_tags nt ON n.id = nt.note_id
WHERE nt.tag = ANY($1::text[])
  AND n.user_id = $2;
```

### 접근성 및 사용성
- 키보드 단축키 (Ctrl+F 검색 포커스)
- 스크린 리더를 위한 검색 결과 개수 안내
- 검색 중 로딩 상태 표시
- 검색 결과 없을 때 대안 제시

### 분석 및 개선
- 검색어 빈도 및 패턴 분석
- 검색 결과 클릭률 추적
- 무결과 검색어 모니터링
- 검색 성능 지표 대시보드

