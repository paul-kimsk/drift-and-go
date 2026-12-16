# SUPER DRIFT 3D (3D 오픈월드 레이싱 & 샌드박스 게임)

Three.js + Vite + Web Audio API로 제작된 브라우저 기반 3D 오픈월드 드라이빙·레이싱·샌드박스 게임입니다.

## 주요 콘텐츠
- **23개 오픈월드 & 서킷 맵**: 서울 한강도로, 바다, 이집트 사막, 건설현장, 정크야드 폐차장, 100층 우리집(엘리베이터·회전초밥·디저트바·게이밍 PC), 우리집·강다리·마을, 무한 초대형 마을(공항·세차장·드라이브스루), 산악/눈산 오프로드, 알파인 스키장, 몬스터 스타디움 & 페스티벌, 드리프트 공원, 일반/초광폭 고속도로, 텍사스 GP, **F1 그랑프리 서킷 & 피트스톱**, **6차선 타원형 드래그 서킷**, 리얼/산악 전쟁터, 블루버스 미니게임, 무중력 달 우주
- **46종 차량 & 7종 항공기/전투기**: 사이버몬스터, 5배 블랙불꽃 몬스터, **2m×2m×2m 골드 히든 1륜 큐브(300m 점프·좌우 제트엔진 비행)**, **초대형 마을 전용 철도 레일카**, F1 포뮬러카, 4x4 핑크·블루 V12 드래그 레이서(낙하산 포함), 8륜 파란버스 몬스터, 람보르기니 경찰차·슈퍼카, 포크레인·타워크레인, 탱크·장갑차, 캠핑카 RV, 오토바이 등 + F-22, F-35, SR-71, B-2, B-52, 전용기, 경찰 비행기
- **샌즈 도보 모드 (`F`)**: 차량 승하차, 무기/카타나, 의자 앉기(`2` — 컴퓨터 작업/무한 회전초밥 먹기/디저트바 피자·케이크 먹기), 간식 먹기(`3`), 도둑 추격 시스템, 자동 저장(Auto-Save)
- **실시간 Web Audio 사운드 & 이펙트**: 엔진음, 터보, 드리프트 타이어 연기·스키드마크, 충돌 차체 변형 및 부품 파손

## 로컬 실행 방법

```bash
npm install
npm run dev
```

실행 후 브라우저에서 `http://127.0.0.1:5173/` 으로 접속합니다.

## GitHub 업로드 & GitHub Pages 자동 배포 방법

프로젝트에 `.gitignore`, `vite.config.js`(`base: './'`), `.github/workflows/deploy.yml`이 이미 준비되어 있으며 초기 커밋까지 완료되어 있습니다.

### 1. GitHub에서 새 저장소(Repository) 만들기
1. [GitHub New Repository](https://github.com/new)로 이동합니다.
2. Repository name 입력 (예: `super-drift-3d`), **Public** 선택 후 **Create repository** 클릭 (**Add a README / .gitignore 체크 해제**).

### 2. 터미널에서 GitHub로 푸시하기
```bash
cd /Users/paulkim/Project/VellyAI/seoul-drift-3d
git remote add origin https://github.com/<본인_깃허브_아이디>/<저장소_이름>.git
git push -u origin main
```

### 3. GitHub Pages 켜기 (1분 뒤 웹 주소 자동 생성!)
1. 방금 올린 GitHub 저장소의 **Settings → Pages**로 이동합니다.
2. **Build and deployment → Source**를 **`GitHub Actions`**로 변경합니다.
3. 잠시 후 **Actions** 탭에서 `Deploy SUPER DRIFT 3D to GitHub Pages`가 완료되면 아래 주소에서 누구나 브라우저로 바로 플레이할 수 있습니다:
   `https://<본인_깃허브_아이디>.github.io/<저장소_이름>/`

> **Vercel / Netlify 배포도 가능**: GitHub 저장소 연결 후 Build Command `npm run build`, Output Directory `dist`만 지정하면 바로 배포됩니다.

## 기본 조작법
- `W` `A` `S` `D` / 방향키: 가속, 조향, 브레이크/후진
- `SPACE`: 브레이크 / 사이드브레이크(드리프트) / 점프(도보)
- `SHIFT`: 니트로 부스터 / 달리기(도보)
- `F`: 차량 승하차 (샌즈 도보 모드 전환)
- `H`: 다음 맵으로 이동 / `C`: 카메라 전환 / `R`: 수리·복구 / `M`: 음소거
- `2` / `3` (도보): 의자 앉기(컴퓨터·회전초밥·디저트바 상호작용) / 음식 먹기
