# Frontend Test Suite

프론트엔드 테스트 코드 문서입니다.

## 📋 테스트 구조

```
test/
├── lib/
│   └── api.test.js           # API 클라이언트 테스트
├── components/
│   ├── Header.test.js        # Header 컴포넌트 테스트
│   └── Sidebar.test.js       # Sidebar 컴포넌트 테스트
├── pages/
│   └── logs.test.js          # 로그 페이지 테스트
└── README.md                 # 이 문서
```

## 🛠️ 테스트 도구

- **Jest**: 테스트 프레임워크
- **React Testing Library**: React 컴포넌트 테스트
- **@testing-library/user-event**: 사용자 인터랙션 시뮬레이션
- **axios-mock-adapter**: API 모킹

## 🚀 테스트 실행

### 모든 테스트 실행
```bash
npm test
```

### Watch 모드로 실행 (개발 중 유용)
```bash
npm run test:watch
```

### 커버리지 리포트 생성
```bash
npm run test:coverage
```

## 📝 테스트 케이스

### 1. API 클라이언트 테스트 (lib/api.test.js)

**테스트 내용**:
- ✅ API 클라이언트 기본 설정 검증 (baseURL, timeout, headers)
- ✅ HTTP 메서드 테스트 (GET, POST, PUT, DELETE)
- ✅ 요청 인터셉터 동작 확인
- ✅ 응답 인터셉터 에러 처리 (401, 403, 404, 500)
- ✅ 네트워크 에러 처리

**주요 시나리오**:
```javascript
// API 설정 확인
expect(api.defaults.baseURL).toBe('/api');

// 성공적인 GET 요청
const response = await api.get('/test');
expect(response.data).toEqual(mockData);

// 에러 응답 처리
await api.get('/unauthorized'); // 401 에러
```

### 2. Header 컴포넌트 테스트 (components/Header.test.js)

**테스트 내용**:
- ✅ 헤더 타이틀 렌더링
- ✅ 사용자 이름 표시
- ✅ 사용자 아바타 (첫 글자) 표시
- ✅ 알림 버튼 렌더링
- ✅ 스타일링 클래스 확인

**주요 시나리오**:
```javascript
// 타이틀 확인
expect(screen.getByText('방화벽 로그 모니터링')).toBeInTheDocument();

// 사용자 아바타 확인
const avatar = screen.getByText('관');
expect(avatar).toHaveClass('bg-primary-600');
```

### 3. Sidebar 컴포넌트 테스트 (components/Sidebar.test.js)

**테스트 내용**:
- ✅ 모든 네비게이션 아이템 렌더링
- ✅ 링크 href 속성 확인
- ✅ 활성 메뉴 하이라이트
- ✅ 애플리케이션 타이틀 표시
- ✅ 버전 정보 표시
- ✅ 아이콘 렌더링

**주요 시나리오**:
```javascript
// 모든 메뉴 확인
expect(screen.getByText('대시보드')).toBeInTheDocument();
expect(screen.getByText('로그 조회')).toBeInTheDocument();

// 활성 메뉴 하이라이트
const activeLink = screen.getByRole('link', { name: /로그 조회/i });
expect(activeLink).toHaveClass('bg-primary-600');
```

### 4. 로그 페이지 테스트 (pages/logs.test.js)

**테스트 내용**:
- ✅ 페이지 타이틀 렌더링
- ✅ 로딩 상태 표시
- ✅ 필터 입력 폼 렌더링
- ✅ 로그 테이블 헤더 표시
- ✅ 로그 데이터 렌더링
- ✅ ALLOW/BLOCK 액션 스타일링
- ✅ 필터 상태 업데이트
- ✅ 검색 기능
- ✅ 페이지네이션 버튼
- ✅ 총 로그 개수 표시

**주요 시나리오**:
```javascript
// 로딩 상태
expect(screen.getByText('로딩 중...')).toBeInTheDocument();

// 로그 데이터 표시
await waitFor(() => {
  expect(screen.getByText('192.168.1.100')).toBeInTheDocument();
});

// 필터 업데이트
await user.type(searchInput, '192.168');
expect(searchInput).toHaveValue('192.168');

// 액션 배지 스타일링
const allowBadge = screen.getByText('ALLOW');
expect(allowBadge).toHaveClass('bg-green-100');
```

## 📊 커버리지 목표

| 항목 | 목표 | 현재 |
|------|------|------|
| Statements | 80% | - |
| Branches | 75% | - |
| Functions | 80% | - |
| Lines | 80% | - |

## 🔍 테스트 작성 가이드

### 컴포넌트 테스트 작성
```javascript
import { render, screen } from '@testing-library/react';
import MyComponent from '@/components/MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });
});
```

### 사용자 인터랙션 테스트
```javascript
import userEvent from '@testing-library/user-event';

it('should handle button click', async () => {
  const user = userEvent.setup();
  render(<MyComponent />);

  const button = screen.getByRole('button', { name: /click me/i });
  await user.click(button);

  expect(screen.getByText('Clicked!')).toBeInTheDocument();
});
```

### API 모킹
```javascript
import api from '@/lib/api';

jest.mock('@/lib/api');

it('should fetch data', async () => {
  api.get.mockResolvedValue({ data: mockData });

  render(<MyComponent />);

  await waitFor(() => {
    expect(screen.getByText('Data loaded')).toBeInTheDocument();
  });
});
```

## 🐛 디버깅 팁

### 1. 렌더링된 HTML 확인
```javascript
import { screen } from '@testing-library/react';

// 전체 DOM 출력
screen.debug();

// 특정 요소만 출력
screen.debug(screen.getByRole('button'));
```

### 2. 쿼리 헬퍼 사용
```javascript
// 요소를 찾을 수 없을 때 유용
screen.getByRole('button', { name: /submit/i });

// 사용 가능한 역할(role) 확인
screen.logTestingPlaygroundURL();
```

### 3. 비동기 테스트
```javascript
import { waitFor } from '@testing-library/react';

// 조건이 만족될 때까지 대기
await waitFor(() => {
  expect(screen.getByText('Loaded')).toBeInTheDocument();
});

// 타임아웃 설정
await waitFor(() => {
  expect(someCondition).toBeTruthy();
}, { timeout: 3000 });
```

## 📌 주요 매처(Matchers)

### DOM 관련
```javascript
expect(element).toBeInTheDocument()
expect(element).toBeVisible()
expect(element).toHaveClass('className')
expect(element).toHaveAttribute('attr', 'value')
```

### 텍스트 관련
```javascript
expect(element).toHaveTextContent('text')
expect(element).toContainHTML('<span>text</span>')
```

### 폼 관련
```javascript
expect(input).toHaveValue('value')
expect(checkbox).toBeChecked()
expect(button).toBeDisabled()
```

## 🚨 일반적인 이슈

### 1. "act" 경고
```javascript
// 잘못된 코드
fireEvent.click(button);
expect(screen.getByText('Updated')).toBeInTheDocument();

// 올바른 코드
await user.click(button);
await waitFor(() => {
  expect(screen.getByText('Updated')).toBeInTheDocument();
});
```

### 2. Next.js 모듈 모킹
```javascript
// next/navigation 모킹
jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => '/'),
  useRouter: jest.fn(),
}));
```

### 3. 스타일 테스트
```javascript
// Tailwind 클래스는 직접 확인
expect(element).toHaveClass('bg-blue-500');

// 또는 컴퓨티드 스타일 확인
expect(element).toHaveStyle('color: rgb(255, 0, 0)');
```

## ✅ 체크리스트

테스트 작성 전 확인사항:
- [ ] 컴포넌트가 예상대로 렌더링되는가?
- [ ] 모든 props가 올바르게 처리되는가?
- [ ] 사용자 인터랙션이 작동하는가?
- [ ] 에러 케이스가 처리되는가?
- [ ] 로딩 상태가 표시되는가?
- [ ] 접근성(a11y)이 고려되었는가?

## 🔗 참고 자료

- [Jest 공식 문서](https://jestjs.io/)
- [React Testing Library 문서](https://testing-library.com/react)
- [Testing Library 쿼리 우선순위](https://testing-library.com/docs/queries/about/#priority)
- [Common mistakes with React Testing Library](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## 📝 추가 예정 테스트

- [ ] Dashboard 페이지 테스트
- [ ] Analytics 페이지 테스트
- [ ] Alerts 페이지 테스트
- [ ] Users 페이지 테스트
- [ ] E2E 테스트 (Playwright)
- [ ] 통합 테스트
- [ ] 성능 테스트

---

**Last Updated**: 2026-02-04
