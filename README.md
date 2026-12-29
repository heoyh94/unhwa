# 운화 약관·정책

운화: 나만의 AI사주 에이전트의 약관과 정책 문서를 게시하는 저장소입니다.

- https://heoyh94.github.io/unhwa/

문서 원본은 따로 관리하고, 여기에는 완성된 페이지만 올립니다.

## 웹 페이지

약관 외에 앱 소개·맛보기 페이지가 있습니다. 모두 정적 파일이고, 분석 도구를 쓰지 않으며 입력값을 서버로 보내지 않습니다(CSP `connect-src 'none'`).

- `get/` 오늘의 운세 및 설치 안내, `newyear/` 신년운세·토정비결, `pet/` 반려동물 궁합, `p/` 궁합 공유 받는 화면
- 루트 `index.html`은 약관 게시(`publish-legal`)가 덮어쓰므로 손으로 고치지 않습니다.
- `publish-legal`은 `git add -A`를 하므로, 올리지 않은 변경이 있으면 약관 커밋에 함께 올라갑니다.

### get/daily.js 다시 만들기

앱 저장소의 `web/daily.ts`가 만세력 및 오늘의 운세 모듈을 가져옵니다. 앱 저장소에서 `npm run web:today` 후 `node store/web-today-smoke.mjs`로 합성 생년월일을 검사합니다. Python의 fontTools 및 Brotli로 글꼴을 줄이고, `store/web-today-cover.mjs`로 링크 미리보기를 만듭니다. 입력값·결과·기기 식별자는 저장하거나 전송하지 않습니다.

### pet/unhwa-pet.js 다시 만들기

앱의 `src/core/pets.ts`·`src/content/pets.ts`·만세력 계산을 고치면 다시 묶습니다. 앱 저장소는 읽기만 합니다.

```bash
bash tools/build-pet.sh "../사주 에이전트"
```

- `google847f23d740f04464.html`은 구글 서치콘솔 소유 확인 파일입니다. 지우면 확인이 풀립니다.

### 오늘의 포토카드

`get/`에서 공유할 이미지는 방문자가 버튼을 누를 때 `web/postcard.ts`가 화면에 불러온 그림과 글꼴로 만듭니다. 파일에는 날짜, 점수, 공개 문구와 모든 이용자에게 동일한 `https://heoyh94.github.io/unhwa/get/` QR만 들어갑니다. 기기에 저장하는 일과 공유 앱을 여는 일은 사용자가 직접 누를 때만 이뤄집니다. `toqr` 라이선스는 `get/toqr-LICENSE.txt`에 있습니다. 새 버전을 올린 뒤 앱 저장소에서 `node store/web-today-smoke.mjs --live`로 실제 페이지의 저장과 초기화를 확인합니다.
