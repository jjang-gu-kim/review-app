# 배포 규칙 (AI가 작업 전에 먼저 읽는다) — 11_02 (11_01에 6~8번을 더했다)

> 이 파일은 도구마다 이름이 다르다(`CLAUDE.md` · `AGENTS.md` · `.github/copilot-instructions.md` 등). 쓰는 도구에 맞춰 **같은 내용**을 둔다. 웹 챗봇이면 대화 맨 앞에 붙여 넣는다.

## 환경

- 서버: AWS EC2, **Ubuntu 24.04**, 사용자 `ubuntu`. Docker Engine 29 + Compose 플러그인(`docker compose`, 하이픈 없음)
- 앱: Spring Boot 3.3, Java 17. 코드는 GitHub 공개 저장소에 있다. 서버는 `git clone`/`git pull`로 받는다
- **빌드는 이미지 안에서 한다(멀티 스테이지).** 서버에는 Docker만 있다. 실행 이미지에는 JRE와 JAR만 남긴다. 테스트는 push 전에 내 PC에서 `./gradlew check`
- 서버의 작업 폴더: `~/review/` = 저장소를 clone한 폴더. `compose.yaml`·`Dockerfile`은 저장소 맨 위, 화면은 `frontend/`
- 화면: Vite React. `frontend/Dockerfile`이 Node로 빌드하고 nginx 이미지에 `dist/`만 담는다

## 규칙

1. 비밀값·서버마다 다른 값은 `app.env`에만 둔다. `compose.yaml`은 `env_file`로 읽는다. **이미지에 `COPY`하지 않고, 저장소에 올리지 않는다**(`.gitignore`에 `app.env`, 저장소에는 값 없는 `app.env.example`만). (11_01)
2. 이미지 태그는 버전을 적는다(`eclipse-temurin:17-jre`). `latest`를 쓰지 않는다. (11_01)
3. 컨테이너 안의 앱은 root가 아닌 사용자로 돌린다. (11_01, 9장 최소 권한)
4. 서버가 켜지면 같이 켜지고, 앱이 죽으면 다시 뜨게 한다(`restart: unless-stopped`). (11_01)
5. 밖으로 여는 포트는 필요한 것만. (11_01) → 11_02부터는 **Traefik의 80 하나만** 연다. app·web에는 `ports:`가 없다.
6. 요청은 Traefik이 주소 앞부분으로 나눈다: `/product`·`/actuator` → app(8080), 나머지 → web. 라벨로 연결하고 `exposedbydefault=false`로 라벨 없는 컨테이너는 연결하지 않는다. (11_02)
7. Traefik 대시보드·API(`--api.insecure`)를 켜지 않는다. `docker.sock`은 Traefik에만, 읽기 전용(`:ro`)으로. (11_02)
8. 화면은 `frontend/Dockerfile` 멀티 스테이지로: `node:22-alpine`에서 `npm ci` → `npm run build`, 실행은 `nginx:1.29-alpine`에 `dist/`만 복사. `compose.yaml`의 web은 `build: ./frontend`. (11_02)

## 작업 방식

- 한 번에 **파일 하나**만 만든다. 요청받지 않은 파일은 고치지 않는다.
- 끝나면 어떤 수용 기준(AC)을 만족하는지와, **서버에서 확인할 명령**을 적는다.
- 스펙에 없는 것(헬스체크, HTTPS, 모니터링, 다른 서비스)을 더하지 않는다. 모호하면 만들지 말고 질문한다.

## 하지 말 것

`latest` 태그 · Traefik 대시보드 · 실행 이미지에 JDK·Node·소스 남기기 · `COPY app.env` · `app.env`를 git에 올리기 · `version:` 줄(Compose v2에서는 쓰지 않는다) · `docker-compose`(하이픈) 명령
