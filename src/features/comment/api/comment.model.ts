/**
 * 댓글 타입 정의
 */

// 댓글 기본 구조 (API 응답)
export interface Comment {
  commentUID: number;
  postUID: number;
  parentCommentUID: number | null;
  memberId: string | null;
  comment: string;
  attachments: any;
  commenterName: string | null;
  password: string | null;
  isMyComment?: boolean; // 본인이 작성한 댓글인지 여부
  isAdmin?: boolean; // 관리자가 작성한 댓글인지 여부
  children: Reply[];
  createdAt: string;
  updatedAt: string;
}

// 대댓글 구조 (API 응답)
export interface Reply {
  commentUID: number;
  postUID: number;
  parentCommentUID: number | null;
  memberId: string | null;
  comment: string;
  attachments: any;
  commenterName: string | null;
  password: string | null;
  isMyComment?: boolean; // 본인이 작성한 댓글인지 여부
  isAdmin?: boolean; // 관리자가 작성한 댓글인지 여부
  children?: Reply[];
  createdAt: string;
  updatedAt: string;
}

// 댓글 작성/수정 폼
export interface CommentForm {
  comment: string;
  memberId?: string;
  parentCommentUID?: string; // 대댓글인 경우 부모 댓글 UID
  isSecret?: boolean; // 비밀글 여부
  // 비회원 필드
  commenterName?: string; // 비회원 작성자 이름
  password?: string; // 비회원 비밀번호
}

// 댓글 목록 응답
export interface CommentListResponse {
  items: Comment[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

