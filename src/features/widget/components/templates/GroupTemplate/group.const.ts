/**
 * Group 템플릿 Mock 데이터
 * - 카테고리 무관하게 범용적으로 사용되는 더미 게시글
 * - 템플릿 뷰어(미리보기)에서 UI 확인용
 */
export const mockGroupItems = [
  {
    postUID: "mock-1",
    thumbnail: "/sampleImage.jpg",
    mobileThumbnail: undefined,
    dateRange: "2025.01.01 ~ 2025.12.31",
    category: "샘플 카테고리",
    rating: 5,
    content:
      "세상변한 타이어 서비스 올마이티가 왔다! 완벽하게 연결되는 티스테이션",
    subTitle: "타이어 교체부터 점검까지 원스톱 서비스",
    author: "관리자",
    date: "2025.03.15",
    title: "세상변한 타이어 서비스 올마이티가! 완벽하게 연결되는 티스테이션",
    isNew: "Y",
    isAdmin: true,
    hashtags: ["티스테이션", "올마이티", "한국타이어"],
    periodStatus: "ongoing",
  },
  {
    postUID: "mock-2",
    thumbnail: "https://via.placeholder.com/400x300",
    mobileThumbnail: undefined,
    dateRange: "2025.02.01 ~ 2025.02.28",
    category: "샘플 카테고리",
    rating: null,
    content: "타이어 교체가 필요한 순간이라면 언제 어디서나! 티스테이션 타입!",
    subTitle: "전국 어디서나 이용 가능한 타이어 서비스",
    author: "김**",
    date: "2025.03.14",
    title: "타이어 교체가 필요한 순간이라면 언제 어디서나! 티스테이션 타입!",
    isNew: "N",
    isAdmin: false,
    hashtags: ["티스테이션", "타이어교체"],
    periodStatus: "ongoing",
  },
  {
    postUID: "mock-3",
    thumbnail: "https://via.placeholder.com/400x300",
    mobileThumbnail: undefined,
    dateRange: "2025.03.01 ~",
    category: "샘플 카테고리",
    rating: 4,
    content: "내 실수로 타이어 파손해도 무료! 안심 서비스 편",
    subTitle: "걱정 없는 타이어 관리 서비스",
    author: "박**",
    date: "2025.03.13",
    title: "내 실수로 타이어 파손해도 무료! 안심 서비스 편",
    isNew: "Y",
    isAdmin: false,
    hashtags: ["안심서비스", "티스테이션", "무료"],
    periodStatus: "ongoing",
  },
  {
    postUID: "mock-4",
    thumbnail: "https://via.placeholder.com/400x300",
    mobileThumbnail: undefined,
    dateRange: "~ 2025.12.31",
    category: "샘플 카테고리",
    rating: 5,
    content: "프리미엄 세탁을 위한 공극적 슈퍼 컴포트, Ventus air S 출시",
    subTitle: "최고급 타이어 신제품 런칭",
    author: "이**",
    date: "2025.03.12",
    title: "세상에 없던 슈퍼 컴포트, Ventus air S 출시",
    isNew: "N",
    isAdmin: false,
    hashtags: ["Ventus air S", "한국타이어"],
    periodStatus: "ongoing",
  },
];

/**
 * Swiper 설정 상수
 */
export const SWIPER_CONFIG = {
  // 반응형 slidesPerView 설정
  slidesPerView: {
    mobile: 1.5, // 모바일: 1.5개 보이기
    tablet: 2.5, // 태블릿: 2.5개 보이기
    pc: 3, // PC: 3개 보이기
  },
  // 슬라이드 간격
  spaceBetween: {
    mobile: 12,
    tablet: 16,
    pc: 20,
  },
  // breakpoints (styled-components의 container query와 맞춤)
  breakpoints: {
    mobile: 768,
    tablet: 1024,
  },
} as const;
