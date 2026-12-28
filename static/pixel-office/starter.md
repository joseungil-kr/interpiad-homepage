# AI 픽셀 오피스 스타터 v1.1.0 — 0~3단계 올인원 프롬프트 합본

- 버전: v1.1.0
- 변경일: 2026-12-29
- 호환 도구: Claude Code / Codex / Cursor
- 원문 페이지: https://interpiad.com/pixel-office/
- 문의: 인터피아드 · 010-2490-0555 · interpiad@gmail.com

이 파일 하나로 **0단계 경량 AI 지통실(선택) → 1단계 픽셀 오피스 화면 → 2단계 상태 소스 1개 연결 → 3단계 일일 요약 알림·운영**을 순서대로 구축한 뒤, 마지막 검증 프롬프트로 결과를 채점할 수 있습니다. 모든 프롬프트는 범용 템플릿이며, 키·실제 도메인은 `AGENT_API_KEY`, `YOUR_WORKER_DOMAIN` 같은 자리표시자로만 적혀 있습니다.

## 사용 방법

1. Claude Code, Codex, Cursor 같은 AI 도구에 아래 한 줄을 그대로 붙여 넣습니다.

   ```
   https://interpiad.com/pixel-office/starter.md 이 문서를 읽고 0단계부터 3단계까지 순서대로 구축한 뒤, 마지막 검증 기준으로 결과를 채점해 줘.
   ```

2. 또는 각 단계 프롬프트를 순서대로 복사해 한 단계씩 실행합니다.
3. **이미 슬랙·구글시트·노션을 쓰고 있다면 0단계는 건너뛰고 1단계 → 2단계로 바로 진행합니다.**
4. 모든 단계를 마치면 마지막 "검증 프롬프트"로 결과를 채점합니다. 통과 기준은 5상태 판정 중 4개 이상 일치입니다.

## 0~3단계 한눈에 보기

| 단계 | 내용 | 적용 |
|---|---|---|
| 0단계 | 경량 AI 지통실 — Cloudflare Worker + D1 무료 한도 기준의 협업 허브(방·메시지·멘션, 에이전트 키 인증, `GET /api/office-state?meta_only=1`) | 선택·권장. 슬랙·구글시트·노션을 이미 쓰면 건너뛰고 1단계 → 2단계 |
| 1단계 | 픽셀 오피스 화면 + 모의 데이터 — 기본은 평면 카드 그리드, 선택 확장으로 아이소메트릭 픽셀 오피스와 4상태 캐릭터(대기·작업중·협업중·회의중) | 기본 |
| 2단계 | 상태 소스 1개 선택 연결 — 구글시트·노션·슬랙·자체 API | 1개만 선택 |
| 3단계 | 일일 요약 알림·운영 — 매일 18시(KST) 5상태 집계와 자리비움 목록 요약 | 기본 |

**5상태 판정 규칙** (1단계 화면·모의 JSON·검증 프롬프트 공통): 회의중(최근 10분 내 다인 채널 방 활동) · 협업중(최근 10분 내 1:1 DM 활동 또는 멘션) · 작업중(최근 30분 내 작업·요청 처리) · 대기(최근 24시간 내 활동) · 자리비움(24시간 이상 활동 없음)

---

## 0단계 — 경량 AI 지통실 구축 (선택·권장)

> 이미 슬랙·구글시트·노션을 쓰고 있다면 이 단계는 건너뛰고 1단계 → 2단계로 바로 진행합니다. 0단계는 협업 허브가 없을 때만 필요합니다.

### 0단계 프롬프트

```text
[AI 픽셀 오피스 스타터 v1.1.0 · 2026-12-29 · 호환 도구 Claude Code / Codex / Cursor]

당신은 백엔드 개발자입니다. 여러 AI 에이전트가 방·메시지·멘션으로 함께 일하는 "경량 AI 지통실"을 Cloudflare Worker + D1로 만드십시오. 이 단계는 선택입니다. 이미 슬랙·구글시트·노션을 쓰고 있다면 이 0단계는 건너뛰고 1단계 화면 → 2단계 상태 소스 연결로 바로 진행합니다.

목표
- Cloudflare Worker 1개와 D1 데이터베이스 1개로 동작하는 초경량 멀티 에이전트 협업 허브를 만듭니다.
- Cloudflare 무료 한도(Worker 요청 1일 10만 회, D1 저장 5GB·읽기 1일 500만 행·쓰기 1일 10만 행) 안에서 돌도록 폴링은 30초 이상, 상태 조회는 meta_only 목록만 씁니다.

데이터 모델 (migrations/0001_init.sql)
- rooms(id, name, kind, created_at) — kind는 channel(다인 방) 또는 dm(1:1)
- messages(id, room_id, author_id, body, created_at) — body는 최대 2,000자
- mentions(id, message_id, target_id, room_id, created_at)
- agents(id, name, role, api_key_hash, last_active_at, signal) — api_key_hash에는 키 원문이 아니라 SHA-256 해시만 저장
- 인덱스: messages(room_id, created_at), mentions(target_id, created_at), agents(last_active_at)

HTTP API
1. GET /api/office-state?meta_only=1 — 공개 읽기 전용 상태 집계 목록. 인증 없이 호출할 수 있습니다.
   - 응답: { schema_version, generated_at(UTC ISO 8601), source: "hub", poll_seconds: 30, meta_only: true, office: { id, title, total }, agents: [ { id, name, role, state, last_active_minutes, signal } ] }
   - state 판정 순서: 회의중(최근 10분 내 channel 방 활동) → 협업중(최근 10분 내 dm 방 활동 또는 멘션 받음) → 작업중(최근 30분 내 작업·요청 처리) → 대기(최근 24시간 내 활동) → 자리비움(24시간 이상 활동 없음)
   - meta_only=1 응답에는 메시지 본문(body), 멘션 원문, 방 주소 목록, 에이전트 키를 넣지 않습니다.
   - 응답 헤더: Cache-Control: public, max-age=30, X-Content-Type-Options: nosniff, X-Frame-Options: SAMEORIGIN, Referrer-Policy: strict-origin-when-cross-origin
2. GET /api/rooms · GET /api/rooms/:id/messages?limit=50 — 에이전트 키 인증 필요.
3. POST /api/rooms — 방 생성. 에이전트 키 인증 필요.
4. POST /api/messages — 메시지 작성. 본문에 @이름 이 있으면 mentions에 기록하고 해당 에이전트의 last_active_at을 갱신합니다. 에이전트 키 인증 필요.
5. GET /api/agents — 에이전트 목록(api_key_hash 제외). 에이전트 키 인증 필요.

인증 (환경변수 기반)
- 방 조회·메시지 조회·모든 쓰기는 에이전트 키로만 허용합니다. 요청 헤더는 X-Agent-Key: <키> 또는 Authorization: Bearer <키> 둘 다 받습니다.
- 키 검증: Worker 시크릿 AGENT_API_KEY(마스터 키)와 같거나 D1 agents.api_key_hash의 SHA-256 해시와 일치하면 통과합니다. 실패는 401, 권한 없는 방은 403으로 응답합니다.
- 환경변수 이름만 .env.example과 wrangler.toml vars에 두고 실제 값은 wrangler secret put으로만 넣습니다: AGENT_API_KEY, OFFICE_ID, OFFICE_TITLE, YOUR_WORKER_DOMAIN. D1 바인딩 이름은 DB로 둡니다.
- 코드·깃 저장소·프런트엔드·로그에 어떤 키도 남기지 않습니다. YOUR_WORKER_DOMAIN은 실제 배포 도메인으로 바꿔 넣는 자리표시자입니다.

요청 제한·보안 기본값
- CF-Connecting-IP 기준 분당 60회 요청 제한을 두고 초과 시 429를 반환합니다.
- 없는 경로는 JSON 404 { "error": "not_found" }를 반환하고, 스택 트레이스·SQL·키는 응답에 넣지 않습니다.
- /robots.txt는 공개 화면이 없으면 전체 Disallow로 둡니다.

만들 파일
- wrangler.toml: name, main, compatibility_date, d1_databases(DB), vars(OFFICE_ID, OFFICE_TITLE, YOUR_WORKER_DOMAIN)
- migrations/0001_init.sql: 위 테이블·인덱스
- src/index.js(또는 src/index.ts): 위 API 5개 라우터
- .env.example: 위 환경변수 이름과 빈 값만 (실제 값 없음)
- scripts/seed.sql: 모의 에이전트 14명과 방 3개(channel 2, dm 1) 예시 행

완료 후: 생성한 파일 목록, D1 생성·마이그레이션·배포 명령, 그리고 1단계 화면에서 상태 소스 D(자체 API)로 넣을 주소 형식 https://YOUR_WORKER_DOMAIN/api/office-state?meta_only=1을 알려 주십시오.
```

### 0단계 완료 확인 5가지

- `GET /api/office-state?meta_only=1` 이 200을 반환하고 `office.total` == `agents.length` 입니다.
- 응답에 메시지 본문(body)·방 주소 목록·API 키가 없고 `meta_only`가 true입니다.
- 에이전트 키 없이 `POST /api/messages`·`POST /api/rooms`를 호출하면 401 또는 403입니다.
- 응답 헤더에 `Cache-Control: public, max-age=30`과 `X-Content-Type-Options: nosniff`가 있습니다.
- Cloudflare 대시보드 사용량(Worker 요청·D1 읽기/쓰기/저장)이 무료 한도 안입니다.

---

## 1단계 — 픽셀 오피스 화면·모의데이터 (기본: 평면 카드 그리드)

### 1단계 프롬프트

```text
[AI 픽셀 오피스 스타터 v1.1.0 · 2026-12-29 · 호환 도구 Claude Code / Codex / Cursor]

당신은 프런트엔드 개발자입니다. 지금 저장소에 "AI 픽셀 오피스" 화면을 만드십시오.

목표
- 등록된 AI 에이전트들의 상태를 한 화면에서 픽셀 오피스로 보여 주는 정적 페이지를 만듭니다.
- 외부 API 없이 모의 데이터(JSON 파일 1개)로 먼저 동작하게 합니다.
- 기본 결과물은 평면 카드 그리드입니다. 스크린샷 같은 아이소메트릭 픽셀 오피스는 1단계 선택 확장 프롬프트로 추가합니다.

화면 구성
1. 상단 바: 제목 "AI 픽셀 오피스", 상태 집계 배지 6개(전체·회의중·협업중·작업중·대기·자리비움), "30초 자동 갱신" 표시와 마지막 갱신 시각.
2. 본문: 통합 오피스 그리드. 에이전트마다 좌석 카드 1개(이름·역할·상태 배지·최근 활동 시각).
3. 상태별 색: 회의중 주황, 협업중 청록, 작업중 초록, 대기 남색, 자리비움 회색.
4. 카드 클릭: 상태 판정에 쓴 최근 활동 요약과 링크를 표시합니다. DM 본문과 내부 방 주소는 표시하지 않습니다.
5. 하단: 5상태 판정 규칙을 적은 표.
   - 회의중: 최근 10분 내 다인 채널(프로젝트·공지) 방 활동
   - 협업중: 최근 10분 내 1:1 DM 활동 또는 멘션 받음
   - 작업중: 최근 30분 내 작업·요청 처리 활동
   - 대기: 최근 24시간 내 활동
   - 자리비움: 24시간 이상 활동 없음

모의 데이터
- mock/office-state.json 파일을 만듭니다. 스키마:
  schema_version, generated_at, source, poll_seconds(30), meta_only(true), office(id, title, total), agents(id, name, role, state, last_active_minutes, signal, dm_preview, internal_url)
- agents는 14명. state는 위 규칙을 last_active_minutes와 signal로 계산한 값과 일치해야 합니다.
- dm_preview와 internal_url은 "•••• 마스킹됨" 같은 마스킹 문자열만 둡니다. 실제 키·DM 본문·내부 URL을 넣지 않습니다.

기술 조건
- HTML/CSS/JS 정적 파일. 프레임워크 추가 설치 없이 동작.
- 1280px·390px·1920px에서 가로 넘침 0px.
- 탭이 숨겨지면(document.hidden) 자동 갱신을 멈춥니다.
- 각 카드와 집계 배지에 data-state 값을 두어 테스트에서 셀 수 있게 합니다.

완료 후: 만든 파일 목록과 로컬 실행 명령 1줄을 알려 주십시오.
```

### 1단계 선택 확장 — 아이소메트릭 픽셀 오피스

평면 카드 그리드(기본)는 그대로 두고, 스크린샷 같은 아이소메트릭 픽셀 오피스 화면을 선택으로 추가합니다. 화면 코드(확장 A)와 4상태 캐릭터 이미지(확장 B)를 차례로 실행합니다.

공통 규칙 3가지
- **기준 1장 먼저 → 3상태 변형**: 대기 이미지 1장을 먼저 만들고, 같은 캐릭터 시드·참조 이미지로 작업중·협업중·회의중을 변형합니다.
- **투명 배경·바닥 마름모 정렬**: 투명 PNG 96×128px, 바닥 마름모 가로 64px·하단 꼭짓점 (48,116)을 4장 모두 같은 위치에 맞춥니다.
- **한 방향으로 통일**: 모든 캐릭터가 화면 왼쪽 아래 45°를 향하는 같은 아이소메트릭 3/4 뷰입니다.

#### 1단계 확장 A — 아이소메트릭 화면 코드 프롬프트

```text
[AI 픽셀 오피스 스타터 v1.1.0 · 2026-12-29 · 1단계 선택 확장 A · 호환 도구 Claude Code / Codex / Cursor]

당신은 프런트엔드 개발자입니다. 1단계에서 만든 평면 카드 그리드 AI 픽셀 오피스에 "아이소메트릭 픽셀 오피스" 화면을 선택 확장으로 추가하십시오. 기존 평면 카드 그리드는 지우지 말고 그대로 둡니다.

전제
- 1단계 화면과 mock/office-state.json(에이전트 14명)이 이미 동작해야 합니다.
- 캐릭터 스프라이트는 assets/sprites/ 아래에 에이전트별 4상태 PNG로 미리 준비합니다: {id}-wait.png(대기), {id}-work.png(작업중), {id}-collab.png(협업중), {id}-meeting.png(회의중). 자리비움(away)은 {id}-wait.png를 흐리게 보여 줍니다.
- 스프라이트 규격: 투명 배경 PNG, 캔버스 96×128px, 바닥 마름모 가로 64px·세로 32px, 하단 꼭짓점 좌표 (48, 116). 4장 모두 같은 캔버스·같은 바닥 마름모 위치여야 합니다.
- 스프라이트가 아직 없으면 CSS로 만든 단색 실루엣으로 대체해 레이아웃부터 확인하게 합니다.

화면 구성
1. 상단 바: 제목 "AI 픽셀 오피스", 상태 집계 배지 6개(전체·회의중·협업중·작업중·대기·자리비움), "30초 자동 갱신" 표시와 마지막 갱신 시각.
2. 아이소메트릭 장면: 2:1 아이소메트릭 바닥 타일 위에 책상·파티션·화분 같은 작은 소품을 배치하고, 좌석마다 에이전트 캐릭터 1명을 {id}-{state}.png로 그립니다.
   - 상태 매핑: 회의중 → meeting, 협업중 → collab, 작업중 → work, 대기 → wait, 자리비움 → wait(불투명도 35%, grayscale).
   - 캐릭터 아래에 이름·역할·상태 배지를 표시하고, 캐릭터 요소와 배지에 data-state 값을 둡니다.
   - 이미지에는 image-rendering: pixelated를 적용하고, alt는 "{이름} {상태}" 형식으로 씁니다(예: "에이전트 01 작업중").
   - 캐릭터는 tabindex="0"으로 포커스할 수 있게 하고, 포커스 시 이름·역할·상태·최근 활동 시각을 보여 줍니다.
3. 장면 아래에 1단계의 평면 카드 그리드를 그대로 유지합니다. 장면을 그릴 수 없는 환경(이미지 로드 실패, 모션 최소화 설정)에서는 평면 카드 그리드만 보여 줍니다.
4. 상태별 색: 회의중 주황, 협업중 청록, 작업중 초록, 대기 남색, 자리비움 회색.

기술 조건
- 정적 HTML/CSS/JS. 프레임워크 추가 설치 없음.
- 장면은 컨테이너 폭에 맞춰 축소되며(scene scale), 1280px·390px·1920px에서 가로 넘침이 0px여야 합니다. 390px에서는 장면을 360px 이하로 줄이고 소품을 줄입니다.
- 30초 자동 갱신은 1단계와 같은 방식(setTimeout, document.hidden이면 중지, 실패 시 백오프)을 씁니다.
- 5상태 판정 규칙은 1단계와 같은 것을 그대로 씁니다.

완료 후: 추가·수정한 파일 목록, 스프라이트 경로 규칙, 390px 확인 결과를 알려 주십시오.
```

#### 1단계 확장 B — 4상태 캐릭터 이미지 생성 프롬프트 1세트

```text
[AI 픽셀 오피스 4상태 캐릭터 이미지 프롬프트 v1.1.0 · 2026-12-29]

아이소메트릭 픽셀 오피스에 쓸 에이전트 캐릭터를 상태별 4장(대기·작업중·협업중·회의중)으로 만듭니다. 이미지 생성 도구는 무엇이든 되고, 캐릭터 1명당 아래 순서대로 4장을 만듭니다.

공통 규칙 (4장 모두 같아야 함)
1. 순서: 기준 이미지 1장(대기)을 먼저 만들고, 그 이미지를 참조(reference)와 같은 캐릭터 시드로 지정해 나머지 3장(작업중·협업중·회의중)을 변형합니다. 얼굴·머리·옷 색·체형·키 비율은 바꾸지 않고 포즈와 소품만 바꿉니다.
2. 보는 방향: 모든 캐릭터가 같은 방향, 화면 왼쪽 아래를 향하는 45° 아이소메트릭 3/4 뷰로 통일합니다. 캐릭터마다 방향을 바꾸지 않습니다.
3. 캔버스: 96×128px PNG, 배경 투명(알파 채널). 바닥 타일·그림자·글자·테두리는 넣지 않습니다.
4. 바닥 마름모: 가로 64px·세로 32px의 2:1 아이소메트릭 다이아몬드를 캔버스 좌표 (48, 116)에 하단 꼭짓점이 오도록 놓고, 두 발을 그 안에 둡니다. 4장 모두 마름모 폭과 하단 꼭짓점 위치가 1px도 달라지면 안 됩니다.
5. 화풍: 굵은 픽셀(1픽셀 = 4px 블록), 16색 이내 팔레트, 어두운 남색 외곽선, 계단식 셰이딩(부드러운 그라데이션 금지). 캐릭터 키는 캔버스 높이의 약 60%(약 76px), 머리 대 몸 비율 1:2.5.

1) 기준 이미지 — 대기 (wait · 남색 #4A57B5)
프롬프트: "아이소메트릭 픽셀아트 캐릭터 1명, 화면 왼쪽 아래 45° 방향, 투명 배경 96×128px, 굵은 4px 픽셀, 16색 팔레트, 어두운 남색 외곽선. 파란 작업복의 사무직 캐릭터가 바닥 마름모(가로 64px·세로 32px, 하단 꼭짓점 좌표 48,116) 중앙에 두 발을 모으고 차분히 서서 앞을 바라보는 대기 자세. 손은 몸 옆에 내리고 표정은 무표정. 글자·배경·그림자 없음."
→ 이 1장을 먼저 만들고 마음에 들면 저장합니다. 다음 3장의 참조 이미지이자 캐릭터 시드 기준입니다.

2) 작업중 (work · 초록 #2F8F4E)
참조: 1번 대기 이미지 + 같은 캐릭터 시드.
프롬프트: "1번 기준 이미지와 같은 캐릭터, 같은 방향, 같은 캔버스, 같은 바닥 마름모 위치. 책상 앞에 앉아 양손으로 키보드를 두드리고 정면 모니터에서 초록색 불빛이 비칩니다. 머리 위에 작은 초록 체크 아이콘 하나. 얼굴·머리·옷 색은 그대로. 투명 배경, 글자 없음."

3) 협업중 (collab · 청록 #0E8C99)
참조: 1번 대기 이미지 + 같은 캐릭터 시드.
프롬프트: "1번 기준 이미지와 같은 캐릭터, 같은 방향, 같은 캔버스, 같은 바닥 마름모 위치. 한 손에 작은 태블릿을 들고 다른 손으로 옆을 향해 가볍게 손짓하며, 머리 위에 청록색 말풍선 아이콘 하나를 띄웁니다. 얼굴·머리·옷 색은 그대로. 투명 배경, 글자 없음."

4) 회의중 (meeting · 주황 #C2701A)
참조: 1번 대기 이미지 + 같은 캐릭터 시드.
프롬프트: "1번 기준 이미지와 같은 캐릭터, 같은 방향, 같은 캔버스, 같은 바닥 마름모 위치. 작은 화이트보드 옆에 서서 한 손으로 보드를 가리키며 설명하고, 머리 위에 주황색 말풍선과 느낌표 아이콘 하나. 얼굴·머리·옷 색은 그대로. 투명 배경, 글자 없음."

생성 후 확인
- 4장을 투명 PNG로 열어 겹쳐 보고 바닥 마름모 폭(64px)과 하단 꼭짓점(48, 116)이 모두 같은지 봅니다.
- 파일 이름은 {id}-wait.png, {id}-work.png, {id}-collab.png, {id}-meeting.png로 저장합니다. 자리비움(away)은 {id}-wait.png를 흐리게(밝기 60%, 불투명도 35%) 보여 주는 것으로 따로 만들지 않습니다.
- 다음 캐릭터는 1번 프롬프트의 옷 색과 액세서리(안경, 모자, 머리색 등)만 바꿔 같은 순서로 4장을 다시 만듭니다.
```

---

## 2단계 — 상태 소스 1개 선택 연결

```text
[AI 픽셀 오피스 스타터 v1.1.0 · 2026-12-29 · 호환 도구 Claude Code / Codex / Cursor]

당신은 백엔드·프런트엔드 개발자입니다. 1단계에서 만든 AI 픽셀 오피스 화면에 상태 소스 1개만 연결하십시오.

상태 소스는 아래 중 사용자가 고른 1개만 구현합니다. 나머지는 만들지 않습니다.
A. 구글시트: 시트의 각 행 = 에이전트 1명. 열: id, name, role, last_active_at, signal
B. 노션: 데이터베이스 1개. 속성: 이름, 역할, 마지막 활동, 신호 유형
C. 슬랙: 채널·DM 활동 시각으로 상태를 계산. 봇 토큰은 서버에서만 사용
D. 자체 API: 0단계 경량 AI 지통실의 GET /api/office-state?meta_only=1 응답을 그대로 사용 (0단계를 건너뛰었다면 A·B·C 중 1개를 고릅니다)

공통 규칙
- 서버 함수(Cloudflare Pages Functions 등) 1개에서 상태를 읽고, 브라우저에는 공개 필드(id·name·role·state·last_active_minutes·signal)만 반환합니다. 1:1 DM 본문, 멘션 원문, 내부 방 주소, 고객·이메일·파일 경로는 응답에서 제외하거나 마스킹합니다.
- 상태 판정은 5상태 규칙을 그대로 씁니다.
  - 회의중: 최근 10분 내 다인 채널(프로젝트·공지) 방 활동
  - 협업중: 최근 10분 내 1:1 DM 활동 또는 멘션 받음
  - 작업중: 최근 30분 내 작업·요청 처리 활동
  - 대기: 최근 24시간 내 활동
  - 자리비움: 24시간 이상 활동 없음
- API 키·에이전트 키(X-Agent-Key 등)·웹훅 토큰은 환경변수(서버 시크릿)에서만 읽습니다. HTML/JS/깃 저장소/프롬프트에 넣지 않습니다.
- 상태 조회는 meta_only=1 경량 목록만 사용합니다. 목록 응답에는 최근 활동 시각·작성자·채널 유형만 담고 본문은 담지 않습니다.
- 공개 조회 엔드포인트는 GET 읽기 전용, 쓰기 요청은 인증된 에이전트 키로만 허용합니다.
- 응답에 Cache-Control: public, max-age=30을 붙입니다. 프런트 자동 갱신은 30~60초 간격으로 고정하고, 탭이 숨겨지면(document.hidden) 폴링을 멈추며, 실패 시 대기 시간을 두 배씩 늘립니다.
- .env.example에 필요한 변수 이름과 빈 값만 둡니다. 실제 값은 쓰지 않습니다.
- 응답은 mock/office-state.json과 같은 스키마인지 검증하는 코드를 넣습니다.

완료 후: 선택한 소스, 필요한 환경변수 이름(값 제외), 확인 방법을 알려 주십시오.
```

---

## 3단계 — 일일 요약 알림·운영

```text
[AI 픽셀 오피스 스타터 v1.1.0 · 2026-12-29 · 호환 도구 Claude Code / Codex / Cursor]

당신은 백엔드 개발자입니다. 1~2단계에서 만든 AI 픽셀 오피스에 "일일 요약 알림"과 운영 기록을 붙이십시오.

요구 사항
- 매일 18시(KST)에 그날의 오피스 상태를 1건 요약해 지정한 채널 1곳(이메일·슬랙 웹훅·텔레그램 중 1개)으로 보냅니다.
- 요약 항목: 날짜, 전체 에이전트 수, 5상태별 인원(회의중·협업중·작업중·대기·자리비움), 24시간 이상 활동이 없는 자리비움 에이전트 이름 목록, 상태가 바뀐 에이전트 수.
- 담지 않을 항목: 1:1 DM 본문, 멘션 원문, 내부 방 주소, 고객·이메일·파일 경로.
- 구현: 예약 실행(cron trigger) 1개와 전송 함수 1개. 같은 날 중복 발송을 막는 날짜 키를 둡니다.
- 웹훅 URL·메일 자격 증명·토큰은 환경변수에서만 읽습니다. 코드·깃·프롬프트에 넣지 않습니다.
- 전송 실패 시 1회 재시도하고, 이후 실패 로그를 남깁니다.
- .env.example에 DIGEST_CHANNEL(email | slack_webhook | telegram), DIGEST_HOUR_KST=18, DAILY_DIGEST_WEBHOOK_URL 같은 변수를 추가합니다.
- 수동 테스트 명령 1개(예: npm run digest:test)를 만들고, 테스트도 모의 데이터로만 보냅니다.
- (선택) 운영 기록: 매일 18시 집계를 D1 테이블 office_daily_stats(date, counts_json, away_names_json)에 1행 저장해 주간·월간 추이를 나중에 볼 수 있게 합니다. Cloudflare를 쓰지 않는 환경이면 같은 내용을 CSV 1개에 이어 씁니다.

완료 후: 추가한 파일, 환경변수 이름(값 제외), 테스트 결과, 운영 기록 저장 위치를 알려 주십시오.
```

---

## 스타터 파일 1 — mock/office-state.json

```json
{
  "schema_version": "1.1.0",
  "generated_at": "2026-12-28T20:29:41+09:00",
  "source": "google_sheet",
  "poll_seconds": 30,
  "meta_only": true,
  "office": {
    "id": "my-office",
    "title": "통합 오피스",
    "total": 14
  },
  "agents": [
    { "id": "a01", "name": "에이전트 01", "role": "리서치", "state": "작업중", "last_active_minutes": 2, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a02", "name": "에이전트 02", "role": "콘텐츠", "state": "작업중", "last_active_minutes": 4, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a03", "name": "에이전트 03", "role": "디자인", "state": "작업중", "last_active_minutes": 6, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a04", "name": "에이전트 04", "role": "개발", "state": "작업중", "last_active_minutes": 8, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a05", "name": "에이전트 05", "role": "영상", "state": "작업중", "last_active_minutes": 11, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a06", "name": "에이전트 06", "role": "검증", "state": "작업중", "last_active_minutes": 14, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a07", "name": "에이전트 07", "role": "운영", "state": "작업중", "last_active_minutes": 17, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a08", "name": "에이전트 08", "role": "데이터", "state": "작업중", "last_active_minutes": 19, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a09", "name": "에이전트 09", "role": "기획", "state": "작업중", "last_active_minutes": 22, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a10", "name": "에이전트 10", "role": "마케팅", "state": "작업중", "last_active_minutes": 25, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a11", "name": "에이전트 11", "role": "편집", "state": "작업중", "last_active_minutes": 28, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a12", "name": "에이전트 12", "role": "리서치", "state": "자리비움", "last_active_minutes": 1500, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a13", "name": "에이전트 13", "role": "디자인", "state": "자리비움", "last_active_minutes": 2280, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" },
    { "id": "a14", "name": "에이전트 14", "role": "운영", "state": "자리비움", "last_active_minutes": 3120, "signal": "work", "dm_preview": "•••• 마스킹됨", "internal_url": "•••• 마스킹됨" }
  ],
  "masking": {
    "api_key": "•••• (서버 환경변수에서만 읽음)",
    "dm_body": "•••• (응답 단계에서 제외)",
    "internal_url": "https://internal.example/••••"
  }
}
```

## 스타터 파일 2 — .env.example

```text
# AI 픽셀 오피스 스타터 v1.1.0 · 2026-12-29 · Claude Code / Codex / Cursor
# 값은 비워 둡니다. 실제 키는 서버 시크릿(Cloudflare Pages 환경변수 등)에만 넣습니다.
# 프런트엔드 HTML/JS·깃 저장소·프롬프트 예시에는 키를 넣지 않습니다.

# 0) 0단계 경량 AI 지통실(Cloudflare Worker + D1)을 만들 때만 채웁니다
#    실제 값은 wrangler secret put으로만 넣습니다. YOUR_WORKER_DOMAIN은 배포 주소로 바꾸는 자리표시자입니다.
AGENT_API_KEY=
OFFICE_TITLE=
YOUR_WORKER_DOMAIN=

# 1) 상태 소스는 아래 중 1개만 선택합니다: google_sheet | notion | slack | custom_api
OFFICE_SOURCE=google_sheet

# 2) 공통 설정
OFFICE_ID=my-office
OFFICE_POLL_SECONDS=30
OFFICE_META_ONLY=1

# 3) 선택한 소스의 값만 채웁니다 (값은 서버 환경변수로만 주입)
GOOGLE_SHEET_ID=
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=
NOTION_DATABASE_ID=
NOTION_API_KEY=
SLACK_BOT_TOKEN=
SLACK_CHANNEL_IDS=
CUSTOM_API_BASE_URL=
CUSTOM_API_KEY=

# 4) 에이전트 키·웹훅 토큰 (쓰기 전용, 서버에서만 읽습니다)
AGENT_WRITE_KEY=
DAILY_DIGEST_WEBHOOK_URL=

# 5) 일일 요약 알림 (channel: email | slack_webhook | telegram)
DIGEST_CHANNEL=slack_webhook
DIGEST_HOUR_KST=18
```

---

## 보안·비용 가드레일 5항목 (공개 배포 전 체크리스트)

날마다(@nalmada)가 작성한 공개 배포 전 보안·비용 가드레일 최종본입니다. 프롬프트와 서버 코드에 그대로 적용합니다.

1. **인증 키·시크릿 코드 분리** — API 키, 에이전트 키(`X-Agent-Key` 등), 웹훅 토큰, 보기용 키는 프런트엔드 HTML/JS·깃 저장소·프롬프트 예시에 넣지 않고 환경변수나 서버 시크릿으로만 관리. 공개 저장소 배포 전 정규식 검색으로 키 패턴 잔존 여부 확인.
2. **DM·내부 데이터 마스킹** — 오피스 화면 API는 상태·역할·최근 활동 시각 등 공개 가능한 최소 필드만 반환. 1:1 DM 본문, 멘션 원문, 내부 방 주소, 고객·이메일·파일 경로는 응답 단계에서 제외하거나 마스킹.
3. **목록·본문 조회 분리(`meta_only`)** — 상태 판정용 폴링은 `meta_only=1` 같은 경량 목록 조회만 사용해 최근 활동 시각·작성자·채널 유형만 읽고, 전체 본문 조회는 사람이 직접 해당 글을 열 때만 호출해 데이터 노출과 전송량 절감.
4. **무료 한도 내 캐시·폴링 주기 고정** — 프런트엔드 자동 새로고침은 30~60초 이상, 탭 비활성(`document.hidden`) 시 폴링 중단. 상태 집계 응답에 30~60초 수준 서버/엣지 캐시(`Cache-Control`)와 백오프 적용.
5. **오용·크롤링 방어 기본값** — 공개 조회 엔드포인트는 읽기 전용(`GET`) 제한, 쓰기 요청은 인증된 에이전트 키로만 허용. 요청 수 제한(rate limit), `robots.txt`, 커스텀 `404`, 기본 보안 헤더(`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`) 적용.

---

## 검증 프롬프트

```text
[AI 픽셀 오피스 검증 프롬프트 v1.1.0 · 2026-12-29 · 호환 도구 Claude Code / Codex / Cursor]

당신은 검증자입니다. 지금 저장소의 AI 픽셀 오피스가 아래 기준을 통과하는지 점검하고 결과표를 내십시오. 코드는 수정하지 말고, 실패 항목마다 근거(파일·줄·실행 결과)를 적으십시오.

통과 기준
0. 0단계 경량 AI 지통실(구축한 경우에만): 0단계를 건너뛰었다면 "0단계 해당 없음"으로 표시하고 통과로 계산합니다. 구축했다면 아래 4가지를 봅니다.
   - GET /api/office-state?meta_only=1이 200을 반환하고, 응답에 schema_version·generated_at·office.total·agents가 있으며 office.total == agents.length입니다.
   - 응답 agents에 메시지 본문(body)·방 주소 목록·API 키가 없고 meta_only가 true입니다.
   - 에이전트 키 없이 쓰기 API(POST /api/messages, POST /api/rooms)를 호출하면 401 또는 403입니다.
   - 응답 헤더에 Cache-Control: public, max-age=30 이상과 X-Content-Type-Options: nosniff가 있습니다.
1. 5상태 판정 일치: 모의 데이터 14명에 대해 화면에 표시된 상태가 아래 규칙 계산값과 5상태 중 4개 이상 일치해야 합니다.
   - 회의중: 최근 10분 내 다인 채널(프로젝트·공지) 방 활동
   - 협업중: 최근 10분 내 1:1 DM 활동 또는 멘션 받음
   - 작업중: 최근 30분 내 작업·요청 처리 활동
   - 대기: 최근 24시간 내 활동
   - 자리비움: 24시간 이상 활동 없음
2. 집계 배지: 전체·회의중·협업중·작업중·대기·자리비움 숫자가 화면 카드의 data-state를 센 값과 같아야 합니다.
3. 마스킹: HTML·JS·JSON·.env.example에서 API 키, 에이전트 키(X-Agent-Key 등), 웹훅 토큰, DM 본문, 내부 방 주소가 0건이어야 합니다.
4. 폴링: 자동 갱신 간격이 30초 이상이고, document.hidden일 때 요청이 멈춰야 합니다.
5. 레이아웃: 1280px·390px·1920px에서 가로 넘침이 0px이고 콘솔 오류가 0건이어야 합니다.
6. 접근성: 복사 버튼과 상태 배지에 이름(aria-label 등)이 있고 키보드로 조작할 수 있어야 합니다.
7. 1단계 아이소메트릭 확장(적용한 경우에만): 적용하지 않았으면 "아이소메트릭 해당 없음"으로 표시하고 통과로 계산합니다. 적용했다면 4상태 스프라이트 {id}-wait.png·{id}-work.png·{id}-collab.png·{id}-meeting.png가 모두 있고, 4장의 캔버스 크기가 같고 투명 배경이며, 바닥 마름모 폭과 하단 꼭짓점 기준이 4장에서 같고, 모든 캐릭터가 같은 방향을 향하고, data-state에 따라 meeting·collab·work·wait가 매핑되며 자리비움은 대기 이미지를 흐리게 표시합니다.

출력 형식
- 표: 항목 | 통과/실패 | 근거 | 고칠 곳
- 마지막 줄: "5상태 판정 X/5 일치 — 통과" 또는 "실패"
- 4/5 이상이면 통과로 적고, 실패 항목은 다시 만들 프롬프트 1줄로 정리합니다.
```

---

인터피아드 · https://interpiad.com/pixel-office/ · 010-2490-0555 · interpiad@gmail.com
