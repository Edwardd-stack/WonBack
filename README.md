# WonBack

외국인 근로자를 위한 근로시간 기록·급여 계산 확인 서비스

Clear work-hour records and transparent pay calculation for foreign workers in Korea.

근로시간을 기록하고, 급여 계산 근거를 여러 언어로 확인할 수 있도록 돕는 개인 프로젝트입니다. 근로자와 사업주가 같은 기록과 같은 기준을 보고 오해를 줄이는 것을 목표로 합니다.

**데모:** https://wonback-web.vercel.app

> 화면의 데이터는 모두 만들어 낸 예시입니다. 계산 결과는 참고용이며 법률 자문이 아닙니다.

## 빠른 체험

[데모](https://wonback-web.vercel.app)의 로그인 화면에서 샘플 계정(근로자, 전문가)을 버튼으로 바로 열 수 있습니다. 누구나 볼 수 있는 공개 데모이므로 실제 개인정보는 입력하지 마세요. 파일 업로드, 관리자 화면, AI 기능은 꺼 두었습니다.

모든 기능은 내 컴퓨터에서 데이터베이스나 환경 변수 없이 샘플 데이터로 볼 수 있습니다. (Node.js 22)

```bash
npm --prefix server install && npm --prefix server run demo   # 임시 DB + API (3003)
npm --prefix web install && npm --prefix web run demo         # http://localhost:3000
```

로그인 화면에서 샘플 계정(근로자, 전문가, 관리자)을 버튼으로 바로 열 수 있습니다. 종료하면 데이터는 모두 사라집니다.

## 주요 기능

| 역할 | 할 수 있는 일 |
| --- | --- |
| 근로자 | 버튼 출퇴근과 수동 입력, 월별 근무 시간, 급여 계산과 금액별 근거, 자료 보관, 한국어 서류(PDF), 전문가 상담 |
| 전문가 | 자격 확인 후 익명 상담 신청 조회, 근로자가 공유한 범위 안에서 기록 확인, 메시지, 한국어 서류 검토 |
| 관리자 | 전문가 자격 확인, 시행일별 급여 규칙, 공지, 게시글 관리, 운영 현황 |
| 모두 | 계산 기준과 공식 출처, 커뮤니티, 5명 미만을 표시하지 않는 통계 |

- 화면은 한국어, 영어, 우즈베크어와 밝은/어두운 테마를 지원합니다.
- AI(Gemini)는 자료에서 값을 읽어 제안하고 글을 번역할 때만 사용합니다. 급여 계산에는 사용하지 않으며, 키가 없거나 동의하지 않아도 직접 입력으로 모든 기능을 쓸 수 있습니다.

## 구조

```
server/                  NestJS 모노레포
├── apps/wonback-api     GraphQL API
├── apps/wonback-batch   배치 (기한·퇴근 알림, 상담 요청 만료, 전문가 순위)
└── libs/wage-engine     급여 계산 엔진 (순수 TypeScript)
web/                     Next.js (App Router)
├── app                  화면과 API 프록시
├── apollo, gql          GraphQL 쿼리와 server/schema.gql에서 생성한 타입
├── libs, messages       공통 컴포넌트, 번역
└── e2e                  브라우저 테스트
```

```mermaid
flowchart LR
  Browser[브라우저] -->|httpOnly 쿠키| Web[Next.js 서버]
  Web -->|Bearer 토큰| API[wonback-api]
  API --> Engine[wage-engine]
  API --> DB[(MongoDB)]
  Batch[wonback-batch] --> DB
  API -.->|동의한 경우만| Gemini[Gemini API]
```

**사용 기술:** TypeScript · NestJS 12 · GraphQL(Apollo) · MongoDB(Mongoose) · Next.js 16 · React 19 · Apollo Client · MUI · next-intl · Vitest · Playwright · GitHub Actions · Vercel · MongoDB Atlas

## 기술적 의사결정

**1. 급여 계산을 프레임워크와 분리했습니다.**
`wage-engine`은 DB와 NestJS를 모르는 순수 함수입니다. 자정, 주 경계, 5인 기준, 월말 같은 경계 조건을 빠른 단위 테스트로 확인할 수 있습니다. 요율은 코드가 아니라 시행일별 데이터(`wageRules`)로 두어, 기준이 바뀌어도 이전 기간은 당시 기준으로 계산합니다.

**2. 계산 결과는 덮어쓰지 않습니다.**
다시 계산하면 새 버전이 추가되고, 사용한 규칙과 입력 해시를 함께 저장합니다. 입력이 같으면 기존 버전을 돌려줍니다. 사업장 규모를 모르면 추측하지 않고 두 경우를 모두 보여 줍니다.

**3. 동시 요청은 DB 인덱스로 막습니다.**
"조회 후 저장"만으로는 버튼을 두 번 누른 요청이 함께 통과할 수 있습니다. 회원당 열린 근무 1개, 케이스당 수락된 상담 1개, 서류 초안 1개를 partial unique index로 보장하고, 동시 요청 테스트로 확인합니다.

**4. 전문가의 접근 권한은 한 곳에서 판단합니다.**
`CaseAccessService`가 수락된 상담, 유효한 동의, 공유 범위, 전문가 자격을 매 요청마다 확인합니다. 근로자가 공유를 철회하면 바로 접근이 끝나고, 이미 발급된 파일 링크도 열 때 다시 확인합니다. 권한이 없는 데이터는 없는 데이터와 같은 응답을 줍니다.

**5. 로그인 토큰을 브라우저 코드에 노출하지 않습니다.**
Next.js 서버가 토큰을 httpOnly 쿠키로 보관하고 API 요청에만 붙입니다. 화면의 역할별 메뉴는 편의일 뿐이고, 권한은 항상 API가 결정합니다.

**6. AI는 제안만 하고, 확정은 사용자가 합니다.**
AI가 읽은 값은 제안으로만 표시하고, 사용자가 확인하거나 고친 값만 사용합니다. 국외 이전 동의를 요청마다 확인하고, 주민등록번호·외국인등록번호 형식이 있는 글은 번역에 보내지 않습니다.

**7. 실시간 채팅 대신 polling을 선택했습니다.**
상담 메시지는 초 단위 응답이 필요하지 않습니다. 연결 상태를 관리하는 서버를 추가하지 않고 10초 간격으로 조회합니다.

## 트러블슈팅

**새 API에 권한 설정을 빠뜨릴 위험**
API가 늘면서 Guard를 빠뜨려도 알아채기 어려웠습니다. 테스트가 GraphQL 스키마를 읽어 모든 operation을 비회원·근로자·전문가·관리자로 호출하고, 허용 목록과 비교하도록 만들었습니다. 목록에 없는 API가 생기면 테스트가 실패합니다. 다른 회원의 id로 호출하는 경우도 같은 방식으로 확인합니다.

**같은 알림이 두 번 가는 문제**
배치가 다시 실행되거나 서버가 두 대이면 같은 알림이 중복될 수 있습니다. 알림마다 `종류:대상:날짜` 형태의 키를 만들고 (회원, 키) unique index에 upsert해서, 몇 번을 실행해도 한 번만 저장됩니다.

**오래된 화면이 전문가의 수정을 덮어쓰는 문제**
근로자가 서류 화면을 열어 둔 사이 전문가가 한국어 글을 고치면, 근로자의 저장이 수정을 지울 수 있었습니다. 저장과 확정 요청에 화면이 읽은 버전을 함께 보내고, 버전이 다르면 저장하지 않고 다시 확인하도록 안내합니다.

**통합 테스트가 가끔 시간 초과로 실패하는 문제**
테스트 파일마다 DB와 인덱스를 새로 만드는데, macOS에서는 인덱스를 만들 때마다 디스크 쓰기를 기다렸습니다. 병렬 수를 늘리면 서로 기다려 오히려 느려졌습니다. 병렬 수를 4로 제한하고, 버려도 되는 테스트 DB는 디스크 동기화를 기다리지 않게 했습니다.

**배포 환경에서만 PDF가 열리지 않는 문제**
로컬에서는 정상이던 서류 PDF가 Vercel에서는 500 오류를 냈습니다. 글꼴을 실행 폴더 기준의 상대 경로로 찾았는데, Vercel은 `server`가 아니라 저장소 폴더에서 함수를 시작했습니다. 같은 폴더 구조로 빌드해 오류를 재현한 뒤, 함수가 시작할 때 기준 폴더를 맞추도록 고쳤습니다.

## 테스트

| 종류 | 확인하는 것 | 명령 |
| --- | --- | --- |
| 단위 | 급여 계산 규칙과 경계 조건, 화면에서 쓰는 날짜·금액 처리 | `npm --prefix server test`, `npm --prefix web test` |
| API | 임시 MongoDB에서 실제 앱의 권한, 동시 요청, 상태 변경 | `npm --prefix server run test:e2e` |
| 브라우저 | 가입부터 서류까지, 상담과 공유 철회, 커뮤니티 (휴대폰·데스크톱 크기) | `npm --prefix web run test:e2e` |

브라우저 테스트에는 설치된 Chrome이 필요합니다. AI 기능은 외부 호출 없이 가짜 응답으로 테스트합니다. 실제 Gemini가 문서를 얼마나 정확하게 읽는지는 `npm --prefix server run ai:accuracy`로 따로 측정합니다(`GEMINI_API_KEY` 필요).

## 직접 실행

Node.js 22와 MongoDB 연결 주소가 필요합니다.

```bash
cd server
npm install
cp .env.example .env      # MONGO_URI, SECRET_TOKEN 입력
npm run start:dev         # http://localhost:3003/graphql
npm run start:dev:batch   # http://localhost:3004/health
```

```bash
cd web
npm install
cp .env.example .env      # API 주소가 다르면 수정
npm run dev               # http://localhost:3000
```

## 현재 한계

- AI 추출은 가상으로 만든 문서 20건으로만 측정했습니다(90개 값 중 88개 일치, [결과](server/test/ai-accuracy/RESULT.md)). 다른 2개는 문서에 없는 합계와 주 근로시간을 계산해서 채운 값입니다. 손글씨와 실제 촬영 사진은 확인하지 않았고, 번역 품질은 측정하지 않았습니다.
- 개인정보 동의 문구와 계산 기준은 공개 자료를 바탕으로 작성했으며, 실제 서비스 전에 전문가 검토가 필요합니다.
- 상태 변경과 이력 저장은 별도 쓰기입니다. MongoDB replica set에서 트랜잭션으로 묶는 것이 다음 개선 과제입니다.
- 공개 데모에서는 API와 웹만 실행합니다. 배치(알림, 요청 만료, 전문가 순위)는 실행하지 않습니다.
- 로그인 시도 횟수 제한과 회원 직접 탈퇴는 아직 없습니다.
