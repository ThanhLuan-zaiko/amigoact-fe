import type { IconType } from "react-icons";
import { FiActivity, FiFileText, FiShield, FiUsers } from "react-icons/fi";

export type PlatformNavItem = {
  label: string;
  href: string;
  icon: IconType;
  description: string;
  permission: string;
};

export const PLATFORM_NAV_ITEMS: PlatformNavItem[] = [
  {
    label: "Tổng quan",
    href: "/platform",
    icon: FiActivity,
    description: "Số liệu hệ thống",
    permission: "platform.organizations.read",
  },
  {
    label: "Tổ chức",
    href: "/platform/organizations",
    icon: FiUsers,
    description: "Kiểm duyệt, pháp lý",
    permission: "platform.organizations.read",
  },
  {
    label: "Quản trị viên",
    href: "/platform/admins",
    icon: FiShield,
    description: "Vai trò hệ thống",
    permission: "platform.admins.read",
  },
  {
    label: "Nhật ký",
    href: "/platform/audit-logs",
    icon: FiFileText,
    description: "Thao tác quản trị",
    permission: "platform.audit.read",
  },
];

export function visiblePlatformNavItems(
  permissions: string[],
): PlatformNavItem[] {
  const granted = new Set(permissions);
  return PLATFORM_NAV_ITEMS.filter((item) => granted.has(item.permission));
}
