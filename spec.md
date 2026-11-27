# 배포 스펙 (예시 답) — 11_03

## 1. 목적 (한 문장)

두 서버의 앱 컨테이너가 하나의 MySQL(RDS)을 함께 써서, 어느 서버가 답해도 같은 리뷰가 보이게 한다.

## 2. 범위 밖

- MySQL을 컨테이너로 서버에 띄우기 — DB는 RDS가 맡는다 (서버를 지워도 데이터가 남게)
- 비밀값 관리 서비스(Secrets Manager) — 개념만

## 3. 바꿀 파일

| 파일 | 바꿀 것 |
|---|---|
| `compose.yaml` | **바꾸지 않는다** — 11_02 그대로 |
| 서버의 `~/review/app.env` | DB 주소·계정 다섯 줄 (서버에서만 고친다, 내 PC·git에는 넣지 않는다) |

## 4. 수용 기준

| AC | Given (상황) | When (명령) | Then (보이는 것) |
|---|---|---|---|
| AC1 | app.env에 RDS 값 | `docker compose up -d` 후 `curl localhost/actuator/health` | `{"status":"UP",…}` |
| AC2 | server-a·b 모두 RDS | ALB로 리뷰 하나 쓰고 `rating`을 6번 | 어느 서버가 답해도 `{"count":1,…}` |
| AC3 | AC2 뒤 | `docker compose restart app` | 상품 8개·리뷰 1개 그대로 |
| AC4 | 비밀번호 | `grep -r PASSWORD compose.yaml Dockerfile` | 아무것도 안 나온다 |
| AC5 | DB가 멈춘다(수업에서는 측정값으로) | `/actuator/health/liveness` | 바로 200 — 대상 그룹 상태 검사는 이 경로로 |
