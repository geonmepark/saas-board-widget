/**
 * Widget Query Key Factory
 */
export const widgetQK = {
  widget: {
    all: ["widget"] as const,
    list: (boardUID: string) => ["widget", "list", boardUID] as const,
    detail: (widgetUID: string) => ["widget", "detail", widgetUID] as const,
    webConfig: (widgetUID: string) =>
      ["widget", "webConfig", widgetUID] as const,
  },
} as const;
