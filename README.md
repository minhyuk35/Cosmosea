<div align="center">

# Cosmosea

**React Three Fiber 기반 3D 비주얼 실험 사이트**

절차적 지오메트리, 파티클 시스템, 후처리 효과를 탐구하는 인터랙티브 3D 웹 샌드박스입니다.

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![React Three Fiber](https://img.shields.io/badge/React_Three_Fiber-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://docs.pmnd.rs/react-three-fiber/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black)](https://greensock.com/gsap/)

</div>

---

## 개요

새로운 3D 비주얼 아이디어와 셰이더 기법, 모션 디자인을 자유롭게 실험하는 개인 샌드박스 사이트입니다. 각 씬은 독립적인 아이디어를 구현한 단위로, 완성도보다 기술 탐구에 초점을 맞춥니다. 이 저장소에서 검증된 기법들은 [ASTRA](https://github.com/minhyuk35/ASTRA) 프로덕션 사이트에 적용됩니다.

---

## 구현된 씬

### 🐋 Cosmic Whale

우주 공간을 유영하는 고래 씬. 고래의 형태를 외부 3D 파일 없이 `whaleGeometry.ts`에서 수학적으로 직접 생성하고, 스플라인 경로(`whalePath.ts`)를 따라 부드럽게 이동합니다. 배경은 성운(Nebula), 별 필드(StarField), 부유 파티클(DriftParticles)을 레이어링해 우주 분위기를 구현했습니다.

### 🦋 Butterflies

절차적으로 생성된 나비 군집 씬. `butterflyGeometry.ts`로 나비 날개 형태를 코드로 정의하고, 각 개체가 독립적인 플래핑 애니메이션을 수행합니다. `FinaleButterfly`는 클라이맥스에 등장하는 주인공 나비로 별도 셰이더 효과가 적용됩니다.

### 🌊 Ocean

절차적 노이즈 함수(`noise.ts`)로 파도 형태를 실시간 변형하는 오션 메시 씬. Bloom·Depth of Field 후처리 효과(`Effects.tsx`)와 결합해 몽환적인 분위기를 연출합니다.

### ✍️ ScrollText3D

3D 공간에 텍스트를 렌더링하고 스크롤에 따라 변형되는 씬. `scrollTextTexture.ts`로 Canvas 텍스처를 동적으로 생성해 Three.js 지오메트리에 매핑합니다.

---

## 프로젝트 구조

```
src/
├── app/
│   └── page.tsx                    # 진입점 · ExperienceCanvas 동적 임포트 (SSR 비활성화)
└── components/
    ├── canvas/
    │   ├── ExperienceCanvas.tsx    # R3F Canvas · CameraRig · 씬 전환 오케스트레이터
    │   ├── Scene.tsx               # 씬 조합 및 렌더 순서 관리
    │   └── Effects.tsx             # Post-processing (Bloom, Depth of Field)
    ├── CosmicWhale.tsx             # 고래 씬
    ├── whaleGeometry.ts            # 절차적 고래 지오메트리
    ├── whalePath.ts                # 고래 이동 경로 (스플라인)
    ├── Butterflies.tsx             # 나비 군집 씬
    ├── butterflyGeometry.ts        # 절차적 나비 날개 지오메트리
    ├── FinaleButterfly.tsx         # 주인공 나비 (특수 효과)
    ├── Ocean.tsx                   # 오션 메시 씬
    ├── Nebula.tsx                  # 성운 파티클
    ├── StarField.tsx               # 별 배경
    ├── DriftParticles.tsx          # 부유 파티클
    ├── ScrollText3D.tsx            # 3D 스크롤 텍스트
    ├── noise.ts                    # 절차적 노이즈 함수
    ├── galaxyTexture.ts            # 은하 텍스처 생성
    └── ContactSection.tsx          # 연락처 UI
```

---

## 기술 스택

| 분류 | 기술 |
|------|------|
| 프레임워크 | Next.js (App Router) |
| 언어 | TypeScript |
| 3D 렌더링 | Three.js · React Three Fiber · @react-three/drei |
| 후처리 | @react-three/postprocessing (Bloom, Depth of Field) |
| 애니메이션 | Framer Motion · GSAP |
| 수학 유틸 | maath |
| 스타일 | Tailwind CSS |

---

## 설계 원칙

- **절차적 지오메트리** — `.glb` 외부 파일 대신 코드로 형태를 직접 생성해 번들 크기를 최소화합니다.
- **SSR 비활성화** — WebGL은 브라우저 전용이므로 Three.js 컴포넌트는 전부 `dynamic import + ssr: false`로 처리합니다.
- **씬 독립성** — 각 씬은 다른 씬의 상태에 의존하지 않아 독립적으로 개발·교체할 수 있습니다.
