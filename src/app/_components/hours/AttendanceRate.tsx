import { FiCheckCircle } from "react-icons/fi";
import type { MyHourStats } from "@/lib/hoursStats";
import GaugeChart from "../charts/GaugeChart";
import { mutedText, sectionTitle } from "../ui";

type AttendanceRateProps = { attendance: MyHourStats["attendance"] };

// Share of registrations of finished activities that came, shown as a semicircle gauge.
export default function AttendanceRate({ attendance }: AttendanceRateProps) {
  const finished = attendance.attended + attendance.absent;
  return (
    <section className="flex flex-col gap-3 p-4 sm:p-6">
      <h2 className={`${sectionTitle} flex items-center gap-2`}>
        <FiCheckCircle
          aria-hidden="true"
          className="text-green-700 dark:text-green-400"
        />
        Tỉ lệ có mặt
      </h2>
      {attendance.rate === null ? (
        <p className={mutedText}>Chưa có hoạt động nào kết thúc.</p>
      ) : (
        <GaugeChart
          value={attendance.attended}
          total={finished}
          centerLabel="lượt có mặt"
          tone="green"
          description="Tỉ lệ có mặt trên tổng lượt hoạt động đã kết thúc"
          details={[
            {
              key: "attended",
              label: "Có mặt",
              value: attendance.attended,
              tone: "green",
            },
            {
              key: "absent",
              label: "Vắng",
              value: attendance.absent,
              tone: "rose",
            },
            {
              key: "finished",
              label: "Tổng lượt",
              value: finished,
              tone: "slate",
            },
          ]}
        />
      )}
    </section>
  );
}
