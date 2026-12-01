"use server";

import { authedFetch, getCurrentUser } from "@/lib/auth";
import { CHAT_SLUG, type ChatResult, chatFail } from "@/lib/chat";
import type { MemberPage, OrganizationDetail } from "@/lib/organizations";
import { PAGE_SIZE } from "@/lib/pagination";
import type { RoleList } from "@/lib/roles";

export type OrgMembersData = {
  organization: OrganizationDetail;
  page: MemberPage;
  roles: RoleList | null;
  currentUserId: string;
};

// The member list of one organization for the messenger member panel, with the
// viewer's access and the roles, so the rows can gate their actions exactly like
// the members page. Everyone in the organization may read it; the actions inside
// are checked again per member.
export async function loadOrgMembers(
  slug: string,
  offset: number,
): Promise<ChatResult<OrgMembersData>> {
  if (!CHAT_SLUG.test(slug) || !Number.isInteger(offset) || offset < 0) {
    return chatFail("organization_not_found", "Không tìm thấy tổ chức.");
  }
  const user = await getCurrentUser();
  if (!user) {
    return chatFail("login_required", "Hãy đăng nhập để xem thành viên.");
  }
  const path = `/organizations/${encodeURIComponent(slug)}`;
  const [organization, page, roles] = await Promise.all([
    authedFetch<OrganizationDetail>(path, { method: "GET" }),
    authedFetch<MemberPage>(
      `${path}/members?limit=${PAGE_SIZE}&offset=${offset}`,
      { method: "GET" },
    ),
    authedFetch<RoleList>(`${path}/roles`, { method: "GET" }),
  ]);
  if (!organization.ok) {
    return chatFail("organization_not_found", "Không tìm thấy tổ chức.");
  }
  if (!page.ok) {
    return chatFail(
      "members_hidden",
      "Chỉ thành viên mới xem được danh sách này.",
    );
  }
  return {
    ok: true,
    data: {
      organization: organization.data,
      page: page.data,
      roles: roles.ok ? roles.data : null,
      currentUserId: user.id,
    },
  };
}
