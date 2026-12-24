# WonBack

외국인 근로자를 위한 근로시간 기록·급여 계산 확인 서비스

Clear work-hour records and transparent pay calculation for foreign workers in Korea.

근로시간을 기록하고, 급여 계산 근거를 여러 언어로 확인할 수 있도록 돕는 개인 프로젝트입니다. 근로자와 사업주가 같은 기록과 같은 기준을 보고 오해를 줄이는 것을 목표로 합니다.

> 현재 개발 중입니다. 계산 결과는 참고용이며 법률 자문이 아닙니다.

## 구조

```
server/                  NestJS 모노레포
├── apps/wonback-api     GraphQL API
├── apps/wonback-batch   알림 배치 (청구 기한, 퇴근 미입력)
└── libs/wage-engine     급여 계산 엔진 (순수 TypeScript)
web/                     Next.js (App Router) · 한국어/English/Oʻzbekcha
├── app                  화면과 API 프록시 (로그인 토큰은 httpOnly 쿠키에만 저장)
├── apollo               GraphQL 쿼리 (server/schema.gql에서 타입 생성)
└── libs, messages       공통 컴포넌트, 번역
```

## 빠른 체험

데이터베이스나 환경 변수 없이 샘플 데이터로 바로 실행할 수 있습니다. (Node.js 22 이상)

```bash
npm --prefix server install && npm --prefix server run demo   # 임시 DB + API (3003)
npm --prefix web install && npm --prefix web run dev          # http://localhost:3000
```

샘플 계정은 `demo_worker`, `demo_admin`이고 비밀번호는 `wonback-demo`입니다. 모든 데이터는 만들어 낸 예시이며, 종료하면 사라집니다.

## 실행

Node.js 22 이상과 MongoDB 연결 주소가 필요합니다.

```bash
cd server
npm install
cp .env.example .env      # MONGO_URI, SECRET_TOKEN 입력
npm run start:dev         # http://localhost:3003/graphql
npm run start:dev:batch   # http://localhost:3004/health
npm test                  # 단위 테스트
npm run test:e2e          # 임시 MongoDB를 자동으로 띄워 API까지 확인
```
