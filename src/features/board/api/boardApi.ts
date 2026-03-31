import { protectedClient } from "@/shared/api/client";
import { ApiResponse } from "@/shared/api/https";
import { BOARD_ENDPOINTS } from "../board.endpoints";
import {
  Board,
  BoardForm,
  BoardPaginationResponse,
} from "./board.model";

/**
 * Board API
 */
export const boardApi = {
  /**
   * 게시판 목록 조회
   */
  list: async (
    params?: Record<string, any>
  ): Promise<ApiResponse<BoardPaginationResponse>> => {
    const { data } = await protectedClient.get<
      ApiResponse<BoardPaginationResponse>
    >(BOARD_ENDPOINTS.LIST, { params });
    return data;
  },

  /**
   * 게시판 상세 조회
   */
  detail: async (boardUID: string): Promise<ApiResponse<Board>> => {
    const { data } = await protectedClient.get<ApiResponse<Board>>(
      BOARD_ENDPOINTS.DETAIL(boardUID)
    );
    return data;
  },

  /**
   * 게시판 생성
   */
  create: async (boardData: BoardForm): Promise<ApiResponse<Board>> => {
    const { data } = await protectedClient.post<ApiResponse<Board>>(
      BOARD_ENDPOINTS.CREATE,
      boardData
    );
    return data;
  },

  /**
   * 게시판 수정
   */
  update: async (
    boardUID: string,
    boardData: BoardForm
  ): Promise<ApiResponse<Board>> => {
    const { data } = await protectedClient.put<ApiResponse<Board>>(
      BOARD_ENDPOINTS.UPDATE(boardUID),
      boardData
    );
    return data;
  },

  /**
   * 게시판 삭제
   */
  delete: async (boardUID: string): Promise<ApiResponse<void>> => {
    const { data } = await protectedClient.delete<ApiResponse<void>>(
      BOARD_ENDPOINTS.DELETE(boardUID)
    );
    return data;
  },
};

