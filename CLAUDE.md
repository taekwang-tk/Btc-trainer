# 코인 차트 복기 연습 앱 — 작업 안내

아이패드용 PWA(홈 화면 앱)입니다. GitHub Pages(main 브랜치)로 배포되어
https://taekwang-tk.github.io/Btc-trainer/ 에서 실행됩니다.

## 사용자와 대화
- 설명과 답변은 항상 **한국어**로, 개발 용어는 쉽게 풀어서 씁니다.
- 사용자는 주로 아이폰·아이패드에서 요청합니다. 결과는 짧고 분명하게 요약합니다.

## 구조 (암호화된 앱)
- 앱 전체가 **AES-256-GCM으로 암호화**되어 있습니다. 공개되는 `index.html`은 암호 화면 + 암호문뿐입니다.
- 원본은 `src/app.html`(화면·스타일·코드 전부, 하나의 `<script>`) — **`.gitignore`에 들어 있어 절대 올라가지 않습니다.**
- `tools/decrypt.mjs` — `index.html`의 암호문을 풀어 `src/app.html`로 복원
- `tools/build.mjs` — `src/app.html`을 암호화해 `index.html`을 만듦 (암호 화면 틀: `tools/loader.html`)
- 암호는 **저장소·커밋·파일 어디에도 기록하지 않습니다.** 고칠 때마다 사용자에게 받아 `BTC_PASSWORD` 환경변수로만 넘깁니다.
- `sw.js` — 오프라인 실행용 서비스 워커
- `lib/lightweight-charts.standalone.production.js` — 차트 라이브러리(v4.1.3, 수정 금지)
- `manifest.webmanifest`, `icons/` — 홈 화면 앱 설정
- `README.md` — 사용 설명서(기능을 바꾸면 함께 고칩니다)

## 고치는 순서
1. `BTC_PASSWORD=암호 node tools/decrypt.mjs` → `src/app.html` 복원
2. `src/app.html` 수정 (`sw.js`의 `VERSION`과 `src/app.html`의 `appVer`를 같이 올림)
3. `BTC_PASSWORD=암호 node tools/build.mjs` → `index.html` 다시 암호화
4. `git status`로 `src/`가 올라가지 않는지 확인하고 커밋

## 고칠 때 지킬 것
- 배포되는 파일을 바꾸면 **`sw.js`의 `VERSION`을 하나 올립니다**(예: 'v25' → 'v26').
  올리지 않으면 아이패드에 새 버전이 반영되지 않습니다.
- 새 파일을 추가하면 `sw.js`의 `SHELL_FILES`에도 넣습니다.
- 외부 CDN을 새로 쓰지 않습니다(오프라인 실행 유지). 필요한 라이브러리는 `lib/`에 넣습니다.
- 사용자 기록은 localStorage에 있습니다. 저장 키·형식을 바꿀 때는 예전 기록이 깨지지 않게 합니다.
- 줄바꿈은 LF입니다.

## 반영(배포)
- main에 올라가면 1~2분 뒤 바로 실제 앱에 반영됩니다.
- **사용자가 올려 달라고 하기 전에는 main에 합치지 않습니다.** 작업은 브랜치에 커밋하고,
  무엇이 바뀌었는지 한국어로 요약해 확인을 받습니다.
- 커밋 메시지는 한국어로, 바뀐 내용을 사용자 입장에서 씁니다.
