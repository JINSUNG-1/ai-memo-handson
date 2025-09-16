# Epic 6: 데이터 내보내기

## Epic 목표
사용자가 자신의 메모 데이터를 다양한 형식으로 백업하고 다른 시스템으로 이전할 수 있는 데이터 이식성을 보장하여 벤더 락인을 방지하고 사용자 신뢰를 구축한다.

## Epic 설명

### 기존 시스템 컨텍스트
- **현재 상태:** 모든 핵심 기능 (Epic 1-5) 완료
- **기술 스택:** Next.js Server Actions, 기존 노트/태그/요약 데이터
- **통합 지점:** 설정 페이지, 사용자 대시보드, 데이터 관리 UI

### 구현 세부사항
- **추가/변경사항:** 포괄적인 데이터 내보내기 기능 추가
- **통합 방식:**
  - 설정 페이지에 내보내기 섹션 추가
  - Server Actions을 통한 안전한 데이터 수집
  - 클라이언트에서 파일 다운로드 처리
  - 진행 상태 표시 및 에러 처리
- **성공 기준:**
  - 내보내기 성공률 99% 이상
  - 1000개 노트 내보내기 30초 이내
  - 데이터 무결성 100% 보장
  - 사용자 만족도 90% 이상

## 포함 스토리

### 1. JSON 형식 데이터 내보내기
**목표:** 구조화된 JSON 형식으로 모든 사용자 데이터 내보내기
- 노트, 태그, 요약 데이터 완전 추출
- 메타데이터 포함 (생성일, 수정일, AI 모델 정보)
- 표준 JSON 스키마 정의
- 대용량 데이터 스트리밍 처리

### 2. Markdown 형식 내보내기
**목표:** 가독성 높은 Markdown 형식으로 노트 내용 내보내기
- 각 노트를 개별 .md 파일로 생성
- 메타데이터를 Frontmatter로 포함
- 태그 및 요약 정보 포맷팅
- ZIP 아카이브로 일괄 다운로드

## 호환성 요구사항
- ✅ 모든 선행 Epic (1-5) 완료 필수
- ✅ 브라우저 파일 다운로드 API 호환
- ✅ 기존 데이터베이스 스키마 완전 활용
- ✅ 개인정보보호 규정 준수 (GDPR 고려)
- ✅ 모바일 환경에서도 내보내기 지원

## 위험 완화

### 주요 위험
1. **대용량 데이터 처리:** 수천 개 노트 내보내기 시 성능 문제
2. **메모리 부족:** 클라이언트에서 대용량 파일 생성 시 브라우저 크래시
3. **데이터 유실:** 내보내기 과정에서 일부 데이터 누락

### 완화 방안
1. **성능 최적화:**
   - 스트리밍 방식 데이터 처리
   - 청크 단위 처리로 메모리 사용량 제한
   - 백그라운드 작업으로 UI 블로킹 방지
   - 진행률 표시로 사용자 안심 제공
2. **안정성 보장:**
   - 내보내기 전 데이터 무결성 검증
   - 실패 시 자동 재시도 로직
   - 부분 실패 시 완료된 부분만 다운로드
   - 내보내기 로그 및 에러 추적
3. **사용자 경험:**
   - 예상 소요 시간 사전 안내
   - 내보내기 취소 기능 제공
   - 완료 후 결과 검증 안내
   - 문제 발생 시 명확한 해결 방안 제시

### 롤백 계획
- 내보내기 기능 비활성화 토글
- 기본 CSV 내보내기로 폴백
- 수동 데이터 요청 프로세스 안내

## 완료 정의
- ✅ 모든 스토리의 승인 기준 충족
- ✅ JSON 및 Markdown 내보내기 정상 동작
- ✅ 대용량 데이터 성능 테스트 통과
- ✅ 데이터 무결성 검증 완료
- ✅ 모바일/데스크톱 환경 모두 지원
- ✅ 개인정보보호 규정 준수 확인

## 기술적 고려사항

### JSON 내보내기 스키마
```typescript
interface ExportData {
  metadata: {
    exportDate: string;
    version: string;
    totalNotes: number;
    totalTags: number;
  };
  notes: Array<{
    id: string;
    title: string;
    content: string;
    createdAt: string;
    updatedAt: string;
    tags: string[];
    summaries: Array<{
      model: string;
      content: string;
      createdAt: string;
    }>;
  }>;
}
```

### 스트리밍 처리 구현
```javascript
// Server Action에서 스트리밍 응답
export async function exportUserData() {
  const stream = new ReadableStream({
    async start(controller) {
      // 데이터를 청크로 나누어 전송
      const batchSize = 100;
      let offset = 0;
      
      while (true) {
        const notes = await getNotesBatch(userId, offset, batchSize);
        if (notes.length === 0) break;
        
        const chunk = JSON.stringify(notes);
        controller.enqueue(new TextEncoder().encode(chunk));
        offset += batchSize;
      }
      
      controller.close();
    }
  });
  
  return new Response(stream);
}
```

### Markdown 생성 로직
```typescript
function generateMarkdown(note: Note): string {
  const frontmatter = `---
title: "${note.title}"
created: ${note.createdAt}
updated: ${note.updatedAt}
tags: [${note.tags.map(t => `"${t}"`).join(', ')}]
---

`;
  
  let content = frontmatter + note.content;
  
  // 요약 추가
  if (note.summaries.length > 0) {
    content += '\n\n## AI 요약\n\n';
    note.summaries.forEach(summary => {
      content += `### ${summary.model}\n${summary.content}\n\n`;
    });
  }
  
  return content;
}
```

### 진행률 표시 시스템
```typescript
interface ExportProgress {
  status: 'preparing' | 'exporting' | 'complete' | 'error';
  progress: number; // 0-100
  currentStep: string;
  estimatedTimeRemaining?: number;
  error?: string;
}
```

### 파일 다운로드 처리
```javascript
// 클라이언트에서 파일 다운로드
function downloadFile(data: Blob, filename: string) {
  const url = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ZIP 파일 생성 (JSZip 라이브러리 활용)
async function createMarkdownZip(notes: Note[]): Promise<Blob> {
  const zip = new JSZip();
  
  notes.forEach((note, index) => {
    const markdown = generateMarkdown(note);
    const filename = `${index + 1}-${sanitizeFilename(note.title)}.md`;
    zip.file(filename, markdown);
  });
  
  return await zip.generateAsync({ type: 'blob' });
}
```

### 성능 최적화
- 데이터 청크 크기 동적 조정
- 웹 워커를 활용한 백그라운드 처리
- 메모리 사용량 모니터링 및 가비지 컬렉션
- 브라우저별 최적화 (Chrome, Safari, Firefox)

### 에러 처리 및 로깅
- 내보내기 시도 및 결과 로깅
- 실패 원인 분석을 위한 상세 에러 정보
- 사용자 친화적 에러 메시지
- 지원팀을 위한 디버깅 정보 수집

### 보안 및 프라이버시
- 사용자 인증 확인 후 데이터 제공
- 내보내기 로그에 개인정보 포함 금지
- 임시 파일 생성 시 적절한 권한 설정
- 내보내기 완료 후 서버 임시 데이터 정리

### 사용자 경험
- 직관적인 내보내기 옵션 선택 UI
- 예상 파일 크기 및 소요 시간 안내
- 내보내기 중 다른 작업 가능하도록 비블로킹
- 완료 후 성공 메시지 및 후속 안내
