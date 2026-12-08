# TodoFlow | 창업가 7기 프론트엔드 최종과제

Node.js 20.9 이상이 필요합니다. 압축을 풀고 package.json이 있는 폴더에서 실행하세요.

```sh
npm install
npm run dev
```

http://localhost:3000 에서 진행 중 1개, 완료 1개가 보이면 준비 완료입니다. Firebase 계정과 .env.local은 필요 없습니다. TODO 구현 전에는 추가·완료 전환·필터 버튼이 아직 동작하지 않는 것이 정상입니다.

1. `src/components/TodoBoard.tsx` TODO 1: 할 일 추가
2. 같은 파일 TODO 2: 체크박스로 완료/미완료 전환
3. `src/store/filterSlice.ts` TODO 3-1과 `TodoBoard.tsx` TODO 3-2: Redux 필터를 저장하고 목록에 적용

빈 입력은 무시되며, 새 할 일은 진행 중으로 시작합니다. 새로고침하면 기본 샘플로 돌아옵니다. Firebase, 삭제, 다크모드, 페이지 추가는 선택입니다.

스스로 확인: 할 일 추가 → 진행 중 필터 → 체크박스 → 완료 필터 → 전체 필터. 완료 필터에서 체크를 다시 풀면 진행 중으로 돌아와야 합니다.

제출: 구현 코드를 확인할 수 있는 GitHub 저장소 링크 1개. 스크린샷과 Codex 대화 기록은 필수가 아닙니다.

`npm run check`는 타입 검사입니다. 에러가 나면 첫 메시지의 파일명과 줄을 확인하세요.
