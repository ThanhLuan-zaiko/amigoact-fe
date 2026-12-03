import { listOtherOrganizations } from "@/lib/organizationApi";
import { pageOffset } from "@/lib/organizations";
import { listQuery } from "@/lib/tagLinks";
import { mutedText } from "../ui";
import OrganizationCard from "./OrganizationCard";
import PageLinks from "./PageLinks";

type DirectoryProps = {
  search: string;
  page: string | string[] | undefined;
};

// The home page's "Tổ chức" tab: every organization the viewer does not own.
// The viewer's own organizations live on /organizations.
// The header search finds them, on phones too, and leads here with ?q=.
export default async function OrganizationDirectory({
  search,
  page: pageParam,
}: DirectoryProps) {
  const offset = pageOffset(pageParam);
  const page = await listOtherOrganizations(search, offset);
  const others = page?.items ?? [];
  const path = `/${listQuery({ tab: "orgs", q: search })}`;
  return (
    <section className="flex min-w-0 flex-col gap-3">
      {page === null ? (
        <p className={mutedText}>Không tải được danh sách. Vui lòng thử lại.</p>
      ) : others.length === 0 ? (
        <p className={`${mutedText} py-4`}>
          {search
            ? "Không có tổ chức nào khác khớp với từ khóa này."
            : "Chưa có tổ chức nào khác."}
        </p>
      ) : (
        // One column, like the posts of the "Tất cả" tab beside it.
        <div className="flex flex-col gap-3">
          {others.map((organization) => (
            <OrganizationCard
              key={organization.id}
              organization={organization}
            />
          ))}
        </div>
      )}
      <PageLinks path={path} offset={offset} total={page?.total ?? 0} />
    </section>
  );
}
