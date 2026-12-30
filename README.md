# 운화 약관·정책

운화: 나만의 AI사주 에이전트의 약관과 정책 문서를 게시하는 저장소입니다.

- [운화 홈](https://unhwa.pages.dev/) · [오늘의 운세](https://unhwa.pages.dev/today/) · [신년운세](https://unhwa.pages.dev/2027/) · [반려동물 궁합](https://unhwa.pages.dev/pet/)
- [공개 약관과 정책](https://unhwa.pages.dev/policies)

문서 원본은 따로 관리하고, 여기에는 완성된 페이지만 올립니다.

## 웹 페이지

약관 외에 앱 소개·맛보기 페이지가 있습니다. 모두 정적 파일이고, 분석 도구를 쓰지 않으며 입력값을 서버로 보내지 않습니다(CSP `connect-src 'none'`).

- `get/` 오늘의 운세 및 설치 안내, `newyear/` 신년운세·토정비결, `pet/` 반려동물 궁합, `p/` 궁합 공유 받는 화면
- 루트 `index.html`은 약관 게시(`publish-legal`)가 덮어쓰므로 손으로 고치지 않습니다.
- 이전 앱과 QR용 경로는 그대로 유지한다. `move.js`가 정해진 새 웹 주소로 안내한다. 이동할 때 검색 매개변수는 넘기지 않고, 궁합 결과의 정해진 번호 또는 설치 안내 위치만 유지한다.
- `publish-legal`은 정해진 약관 문서만 게시한다. 공개 커밋에는 GitHub 이메일 보호 주소를 사용한다. 두 사이트를 변경할 때는 Cloudflare에 먼저 배포한 뒤 기존 주소가 열리는지 확인한다.

### get/daily.js 다시 만들기

앱 저장소의 `web/daily.ts`가 만세력 및 오늘의 운세 모듈을 가져옵니다. 앱 저장소에서 `npm run web:today`와 `npm run web:site` 후 `node store/web-today-smoke.mjs`로 합성 생년월일을 검사합니다. Python의 fontTools 및 Brotli로 글꼴을 줄이고, `store/web-today-cover.mjs`로 링크 미리보기를 만듭니다. 입력값·결과·기기 식별자는 저장하거나 전송하지 않습니다.

### 신년운세와 반려동물 궁합

`newyear/`와 `pet/`은 공통 `preview/pages.js`와 `preview/style.css`를 쓴다. 운화 앱 저장소의 `web/preview.ts`가 앱 만세력, 양력과 음력의 만 14세 검사, 신년운세와 토정비결, 반려동물 궁합을 직접 가져온다. 앱 저장소에서 아래 순서로 확인한다.

1. `npm run web:previews`로 스크립트, 글꼴, 그림과 라이선스를 준비한다.
2. `node store/preview-covers.mjs`로 공유할 때 보이는 미리보기 두 장을 만든다.
3. `npm run web:site` 후 `node store/preview-smoke.mjs`로 기존 풀이와 일치하는지, 점수 선택과 공유에 입력 정보가 포함되지 않는지 확인한다. 게시 뒤에는 `--live`를 붙인다.

`pet/unhwa-pet.js`와 `newyear/unhwa-newyear.js`는 이전 버전에서 쓰던 비교용 계산 파일이다. 이전 `page.js`와 함께 새 페이지에서는 불러오지 않는다. `tools/build-pet.sh`는 이전 계산 파일을 만들던 도구로 남겨 둔다.

새해 인사 카드는 생일을 적기 전에도 만들 수 있다. 두 페이지 모두 그림에 점수를 넣는 선택은 매번 꺼진 상태로 시작한다. 점수 공유는 방문자가 별도로 눌렀을 때 점수와 공개 주소만 사용한다. 공통 QR에는 개인별 매개변수가 없다.

- `google847f23d740f04464.html`은 구글 서치콘솔 소유 확인 파일입니다. 지우면 확인이 풀립니다.

### 오늘의 포토카드

`get/`에서 공유할 이미지는 방문자가 버튼을 누를 때 `web/postcard.ts`가 화면에 불러온 그림과 글꼴로 만듭니다. 파일에는 날짜, 점수, 공개 문구와 모든 이용자에게 동일한 `https://unhwa.pages.dev/today/` QR만 들어갑니다. 기기에 저장하는 일과 공유 앱을 여는 일은 사용자가 직접 누를 때만 이뤄집니다. `toqr` 라이선스는 `get/toqr-LICENSE.txt`에 있습니다. 새 버전을 올린 뒤 앱 저장소에서 `node store/web-today-smoke.mjs --live`로 실제 페이지의 저장과 초기화를 확인합니다.
