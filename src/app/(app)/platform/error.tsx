"use client";

import Link from "next/link";
import { FiRefreshCw } from "react-icons/fi";
import {
  mutedText,
  neutralButton,
  panel,
  primaryButton,
  sectionTitle,
} from "@/app/_components/ui";

// A platform page failed to load: say so in the admin area and offer a way on.
export default function PlatformError({ retry }: { retry: () => void }) {
  return (
    <section className={`${panel} flex flex-col items-start gap-3 p-4 sm:p-6`}>
      <h2 className={sectionTitle}>Không tải được trang quản trị</h2>
      <p className={mutedText}>
        Backend không phản hồi hoặc dữ liệu bị lỗi. Thao tác vừa rồi (nếu có) có
        thể chưa được lưu; hãy kiểm tra nhật ký trước khi làm lại.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => retry()} className={primaryButton}>
          <FiRefreshCw aria-hidden="true" /> Thử lại
        </button>
        <Link href="/platform" className={neutralButton}>
          Về tổng quan
        </Link>
      </div>
    </section>
  );
}
