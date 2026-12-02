import type { IconType } from "react-icons";
import {
  FiActivity,
  FiBriefcase,
  FiFileText,
  FiFlag,
  FiServer,
  FiShield,
  FiUsers,
} from "react-icons/fi";

// Work waiting in a section, shown as a number beside its name.
export type PlatformCounts = { pending: number; reports: number };

export type PlatformNavItem = {
  label: string;
  href: string;
  icon: IconType;
  description: string;
  permission: string;
  count?: keyof PlatformCounts;
};

export const PLATFORM_NAV_ITEMS: PlatformNavItem[] = [
  {
    label: "Tổng quan",
    href: "/platform",
    icon: FiActivity,
    description: "Việc cần làm, xu hướng",
    permission: "platform.organizations.read",
  },
  {
    label: "Tổ chức",
    href: "/platform/organizations",
    icon: FiBriefcase,
    description: "Kiểm duyệt, pháp lý",
    permission: "platform.organizations.read",
    count: "pending",
  },
  {
    label: "Báo cáo vi phạm",
    href: "/platform/reports",
    icon: FiFlag,
    description: "Hàng đợi xử lý",
    permission: "platform.reports.read",
    count: "reports",
  },
  {
    label: "Người dùng",
    href: "/platform/users",
    icon: FiUsers,
    description: "Tài khoản, khóa",
    permission: "platform.users.read",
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
  {
    label: "Hệ thống",
    href: "/platform/system",
    icon: FiServer,
    description: "Tình trạng máy chủ",
    permission: "platform.system.read",
  },
];

export function visiblePlatformNavItems(
  permissions: string[],
): PlatformNavItem[] {
  const granted = new Set(permissions);
  return PLATFORM_NAV_ITEMS.filter((item) => granted.has(item.permission));
}
