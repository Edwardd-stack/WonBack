# WonBack

외국인 근로자를 위한 근로시간 기록·급여 계산 확인 서비스

Clear work-hour records and transparent pay calculation for foreign workers in Korea.

근로시간을 기록하고, 급여 계산 근거를 여러 언어로 확인할 수 있도록 돕는 개인 프로젝트입니다. 근로자와 사업주가 같은 기록과 같은 기준을 보고 오해를 줄이는 것을 목표로 합니다.

> 현재 개발 중입니다. 계산 결과는 참고용이며 법률 자문이 아닙니다.

## 구조

```
server/                  NestJS 모노레포
├── apps/wonback-api     GraphQL API (회원·동의·근무지·근무 기록·증빙 자료·케이스·급여 규칙·계산 저장 완료, 나머지 준비 중)
├── apps/wonback-batch   알림 배치 (준비 중)
└── libs/wage-engine     급여 계산 엔진 (순수 TypeScript)
```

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
