/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

// SVG import as React component
declare module "*.svg?react" {
  import { FC, SVGProps } from "react";

  const content: FC<SVGProps<SVGSVGElement>>;
  export default content;
}
