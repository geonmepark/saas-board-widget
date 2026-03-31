/**
 * Post Query Key Factory
 */
export const postQK = {
  post: {
    all: ["post"] as const,
    list: (boardUID: string) => ["post", "list", boardUID] as const,
    detail: (postUID: string) => ["post", "detail", postUID] as const,
  },
} as const;

