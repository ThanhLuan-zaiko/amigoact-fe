import Link from "next/link";
import {
  mutedText,
  neutralButton,
  panel,
  sectionTitle,
} from "@/app/_components/ui";

// An organization, account, or page the platform center does not know.
export default function PlatformNotFound() {
  return (
    <section className={`${panel} flex flex-col items-start gap-3 p-4 sm:p-6`}>
      <h2 className={sectionTitle}>Không tìm thấy</h2>
      <p className={mutedText}>
        Mục này không tồn tại hoặc đã bị xóa vĩnh viễn.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href="/platform/organizations" className={neutralButton}>
          Danh sách tổ chức
        </Link>
        <Link href="/platform/users" className={neutralButton}>
          Danh sách người dùng
        </Link>
      </div>
    </section>
  );
}
