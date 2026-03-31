import DashboardIcon from "@/assets/icons/dashboardIcon.svg?react";
import ShippingIcon from "@/assets/icons/shippingIcon.svg?react";

export const multiKitMenu = [
  {
    label: "대시보드",
    icons: DashboardIcon,
    children: [{ label: "대시보드", path: "/multi/dashboard/main" }],
  },
  // {
  //   label: "배송 관리",
  //   icons: ShippingIcon,
  //   children: [{ label: "게시판 관리", path: "/multi/shipping/management" }],
  // },
  {
    label: "게시판 관리",
    icons: ShippingIcon,
    children: [{ label: "게시판 관리", path: "/board" }],
  },
];
