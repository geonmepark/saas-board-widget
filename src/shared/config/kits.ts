import { NavItem } from "@/shared/components/layout/Nav";
import { multiKitMenu } from "@/shared/utils/Navmenu";
// import ShippingKit from "@/assets/icons/shippingKitIcon.svg?react";
import ShippingKit from "@/assets/icons/ShippingKitV2.svg?react";

export interface KitConfig {
  key: string;
  label: string;
  icons?: any;
  menu: NavItem[];
  rootPath: string;
}

//! 추후 아이콘 추가
export const kits: KitConfig[] = [
  {
    key: "SHIPPING_KIT",
    label: "게시판",
    icons: ShippingKit,
    rootPath: "/shipping",
    menu: multiKitMenu as NavItem[],
  },
];
