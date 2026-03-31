export const boardQK = {
  board: {
    all: ["board"] as const,
    list: ["board", "list"] as const,
    detail: (boardUID: string) => ["board", "detail", boardUID] as const,
  },
} as const;

