# 1you 과학교실 · 땅속에서 우주까지

우주에서 땅속까지 한 장으로 이어진 세상에서 단원을 골라, 화면 실험을 하고 스스로 알아내는 무료 웹 앱이에요. 초등 3~6학년과 선생님이 써요. 만든 사람 1you (https://www.1you.kr/)

사이트: https://dnjsdb0605.github.io/science/ (2026-12-25에 첫 공개)

초등 3~6학년 32개 단원이 모두 있어요: 3-1 힘과 우리 생활, 동물의 생활, 식물의 생활, 생물의 한살이, 4-1 자석의 이용, 물의 상태 변화, 땅의 변화, 다양한 생물과 우리 생활, 5-1 지층과 화석, 빛의 성질, 용해와 용액, 우리 몸의 구조와 기능, 6-1 산과 염기, 물체의 운동, 식물의 구조와 기능, 지구의 운동, 3-2 물체와 물질, 4-2 밤하늘 관찰, 5-2 혼합물의 분리, 6-2 계절의 변화, 3-2 지구와 바다, 4-2 생물과 환경, 5-2 날씨와 우리 생활, 6-2 물질의 연소, 3-2 소리의 성질, 4-2 여러 가지 기체, 5-2 열과 우리 생활, 6-2 전기의 이용, 3-2 감염병과 건강한 생활, 4-2 기후변화와 우리 생활, 5-2 자원과 에너지, 6-2 과학과 나의 진로. 실험 201개, 문제 448개, 인쇄 카드 64장이 있어요.

## 한 단원의 다섯 걸음
궁금해요(예상) → 실험해요 → 알아냈어요(문장 완성) → 문제 풀어요(10문제, 별 0~3개) → 진짜로 해 봐요(A4 인쇄)

## 파일
| 파일 | 내용 |
|---|---|
| `src/data/curriculum.ts` | 단원 32개의 학기, 이름, 자리. `ready`인 단원만 열려요 |
| `src/data/units/<단원>.ts` | 성취기준, 궁금해요, 실험 설명, 문장, 문제, 인쇄 카드, 선생님 안내. `content.ts`에 이어요 |
| `src/labs/<단원>.tsx` | 그 단원의 화면 실험. `labs/index.tsx`에 이름을 이어요 |
| `src/labs/kit.tsx` | 실험이 함께 쓰는 틀: 단추 고르기, 막대, 기록표, 분류(`Sorter`), 순서(`Sequencer`), 연결(`Matcher`), 설계(`Designer`), 결과를 보고 답하는 물음(`Ask`), 물음표를 눌러 찾는 관찰(`Spotter`), 조건 하나만 다르게 하는 실험(`Fair`) |
| `src/components/World.tsx`, `scenery.tsx`, `things.tsx` | 처음 화면, 자리마다의 풍경, 단원마다 그림 하나 |
| `src/components/UnitScreen.tsx`, `LabScreen.tsx`, `Quiz.tsx` | 다섯 걸음, 실험, 문제 |
| `src/components/SheetScreen.tsx`, `src/data/sheets.ts` | 한 학기 관찰 기록지 묶음(A4 한 장에 실험 두 개). 실험마다 기록표 하나를 `sheets.ts`에 적어요. 답은 적지 않아요 |
| `src/components/BoardScreen.tsx` | 전자칠판용 큰 실험 화면. 그림은 왼쪽, 단추와 글은 오른쪽에 크게 보여 줘요(`index.css`의 `.board`). 시범용이라 별과 수첩에 기록하지 않아요. 새 실험은 `Stage`나 `Spotter`를 쓰면 저절로 맞춰져요 |
| `src/components/Notebook.tsx`, `PrintScreen.tsx` | 관찰 수첩, A4 인쇄 |
| `src/utils/progress.ts` | 별·실험·연속 출석 저장 (localStorage `science_v1`, 로그인한 사람은 `science_v1:계정번호`), 두 진도 합치기 `merge()` |
| `src/utils/account.ts` | 구글 로그인과 서버(Supabase `science_progress` 표)에 읽고 쓰기. 한자교실과 같은 방식이에요 |
| `src/utils/useProgress.ts` | 진도와 로그인을 묶고, 실험이나 한 판을 마칠 때마다 올리기 |
| `src/components/Account.tsx` | 맨 위 로그인 단추와 로그인 창 |
| `tools/og.html` | 링크 미리보기 그림의 원본. 사이트에는 들어가지 않아요 |

주소: `#/` 처음 화면 · `#/force/lab/push` 실험 · `#/notebook` 수첩 · `#/print/force` 인쇄 · `#/sheets/3-1` 관찰 기록지 묶음 · `#/board/force/push` 전자칠판

## 새 단원 열기
1. `science-plan/units.md`에서 성취기준과 넣지 않을 것을 읽어요.
2. `data/units/<단원>.ts`와 `labs/<단원>.tsx`를 만들고 `content.ts`, `labs/index.tsx`에 이어요. 실험마다 기록표를 `data/sheets.ts`에 더해요. `curriculum.ts`에서 그 단원에 `'ready'`를 붙여요.
3. `science-plan/check.mjs`의 `BANNED`에 쓰지 않을 말을 적고 검사기를 돌려요.
4. 실험마다 끝까지 해 보고, 운영자가 과학 내용을 확인한 뒤에 공개해요.

## 디자인 규칙
- 자리마다 색이 하나씩 있어요(`index.css`의 `.in-…`). 노란색(`--mark`)은 다음에 누를 것과 고른 것에만 써요.
- 이름표는 과학 그림의 지시선처럼 물건과 선으로 이어요. 실험은 모눈종이 위에서 해요.
- 제목과 이름표는 IBM Plex Sans KR, 나머지는 Gothic A1이에요.
- 색만으로 알려 주지 않아요. 지시약의 색은 이름을 함께 쓰고, 맞고 틀림은 O와 X도 함께 보여 줘요.
- 단추는 48px 이상, 그림은 이모지 대신 SVG로 그려요. 끌기 대신 눌러서 옮겨요.

## 업그레이드 규칙
1. **채워 나가기.** 있는 단원·실험·별은 지우지 않고 더해요. 저장 키와 형식, 단원 id도 그대로 둬요.
2. 한 번에 조건 하나만 바꾸게 하고, 실험마다 “진짜와 다른 점”을 적어요.
3. 확인하지 않은 숫자를 진짜처럼 쓰지 않아요. 견주려고 정한 값은 ‘칸’으로 나타내거나 정한 값이라고 밝혀요.
4. 불, 약품처럼 위험한 실험은 화면에서만 하거나 선생님과 함께하는 카드로 만들어요.
5. AI API를 쓰지 않아요. 서버는 로그인한 사람의 진도를 저장할 때만 쓰고, 로그인하지 않으면 아무것도 보내지 않아요. 학생이 쓴 글은 저장하지 않아요. 저장하는 내용이 늘어나면 1you.kr 개인정보처리방침도 함께 고쳐요. 새 실험은 로그인한 상태로도 끝까지 해 봐요(저장할 때 화면이 다시 그려져요). 교과서의 문장과 그림을 옮기지 않아요.

## 브랜치
- `main`: 작업용이에요. 여기에 올려도 공개 사이트는 바뀌지 않아요.
- `live`: 공개용이에요. 검수를 통과한 커밋만 올리고, 올라가면 GitHub Actions가 Pages에 배포해요.

## 개발
```
npm install
npm run dev                        # 고치면서 보기
npm run lint                       # 타입 검사
npm run build                      # dist/
node ../science-plan/check.mjs     # 내용 검사 (science-plan은 운영자 컴퓨터에만 있어요)
```
OG 그림 다시 만들기: `tools/og.html`을 크롬에서 1200×630 크기로 찍어 `public/og.png`로 저장해요.
```
chrome --headless=new --hide-scrollbars --window-size=1200,630 --virtual-time-budget=6000 --screenshot=<이 폴더>\public\og.png file:///<이 폴더>/tools/og.html
```
