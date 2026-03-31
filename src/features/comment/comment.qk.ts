/**
 * Comment Query Key Factory
 */
export const commentQK = {
  webComment: {
    all: () => ["webComment"] as const,
    lists: () => ["webComment", "list"] as const,
    list: (boardUID: string, postUID: string, page?: number) =>
      ["webComment", "list", boardUID, postUID, page] as const,
    detail: (commentUID: string) => ["webComment", "detail", commentUID] as const,
  },
  adminComment: {
    all: () => ["adminComment"] as const,
    lists: () => ["adminComment", "list"] as const,
    list: (boardUID: string, postUID: string, page?: number) =>
      ["adminComment", "list", boardUID, postUID, page] as const,
    detail: (commentUID: string) =>
      ["adminComment", "detail", commentUID] as const,
  },
} as const;

