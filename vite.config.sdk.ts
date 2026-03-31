import { defineConfig } from "vite";

/**
 * SDK 전용 빌드 설정
 * 사용법: yarn build:sdk
 * 결과물: dist-sdk/sellkit_board_SDK.js
 */
export default defineConfig({
  build: {
    lib: {
      entry: "./src/embed/sdk.ts",
      name: "SellkitWidget",
      fileName: () => "sellkit_board_SDK.js", // .js 확장자로 빌드
      formats: ["umd"], // UMD 포맷으로만 빌드 (브라우저 직접 로드 가능)
    },
    outDir: "dist-sdk", // SDK 전용 빌드 폴더
    emptyOutDir: true,
    rollupOptions: {
      // 모든 의존성을 번들에 포함 (외부 의존성 없음)
      external: [],
    },
    minify: "esbuild", // 프로덕션 최적화
    sourcemap: true, // 디버깅용 소스맵 생성
  },
});
