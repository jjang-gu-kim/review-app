# 배포 스펙 — 11_01 (s03)

## 1. 목적 (한 문장)

10_09 상품 리뷰 앱을 GitHub 저장소에 올리고 EC2(Ubuntu) 한 대가 `git pull`로 받아 컨테이너로 띄워, 내 PC가 꺼져도 인터넷에서 상품을 조회하고 코드를 고치면 `git pull` 한 번으로 반영되게 한다.

## 2. 범위 밖 (이번에 하지 않는 것)

- 서버 두 대·로드밸런서 (11_02)
- 화면(React), 문지기(Traefik) (11_02)
- MySQL·RDS — 오늘은 H2 그대로 (11_03)
- HTTPS, 도메인 (11_04)
- 이미지 저장소(GHCR), push하면 저절로 배포 (12장 엑스트라 12_03)

## 3. 만들 파일

| 파일 | 하는 일 |
|---|---|
| `Dockerfile` | 1단계 JDK로 JAR를 만들고, 2단계 Java 17 실행 환경에 JAR만 담는다(멀티 스테이지) |
| `compose.yaml` | 앱 컨테이너 하나를 띄우는 설정 (`app.env`를 읽고, 8080을 열고, 죽으면 다시 띄운다) |

`app.env.example`·`.gitignore`·`.dockerignore`·`setup-docker.sh`는 강사가 준다(`backend-final/`). 서버에서는 `cp app.env.example app.env`.

## 4. 수용 기준

| AC | Given (상황) | When (명령) | Then (보이는 것) |
|---|---|---|---|
| AC1 | 서버에서 `git clone` → `cp app.env.example app.env` | `docker compose up -d --build` | 끝에 `Started`, 종료 코드 0 |
| AC2 | AC1 뒤 | `curl localhost:8080/product?number=2` | `{"number":2,"name":"펜","price":1500,"stock":5}` |
| AC3 | 앱이 떠 있다 | `docker compose exec app whoami` | `root`가 아니다 |
| AC4 | 앱이 떠 있다 | `docker compose exec app ls /app` | `app.jar`만 있다 (`app.env`·소스가 없다) |
| AC5 | 앱이 떠 있다 | 서버에서 자바 프로세스를 `kill -9` | 15초 안에 다시 응답, `RestartCount=1` |
| AC6 | 앱이 떠 있다 | EC2 콘솔에서 재부팅 | 아무 명령 없이 다시 응답 |
| AC7 | 내 PC에서 코드를 고쳐 push | 서버에서 `git pull && docker compose up -d --build` | 고친 값이 응답에 보인다. `git status`에 `app.env`가 안 보인다 |

## 5. 만들 순서

1. `Dockerfile` (AC3, AC4) 2. `compose.yaml` (AC1, AC2, AC5, AC6) 3. AC7은 파일 없이 확인

## 6. 이 스펙으로 확인하는 법

- AC 표의 명령을 위에서부터 서버에서 친다. 모두 "보이는 것"과 같으면 끝
