import { FiCheck, FiMinus } from "react-icons/fi";
import { panel } from "@/app/_components/ui";
import { PLATFORM_PERMISSIONS, roleCan } from "@/lib/platformInsights";
import { PLATFORM_ROLE_LABELS } from "@/lib/platformView";

const ROLES = ["platform_moderator", "platform_admin"];

// Who can do what, beside the grant form, so a grant is never a guess.
export default function RoleMatrix() {
  return (
    <section className={`${panel} overflow-x-auto p-4`}>
      <h2 className="mb-3 font-bold text-slate-900 dark:text-slate-100">
        Quyền theo vai trò
      </h2>
      <table className="w-full text-sm">
        <thead className="text-slate-500 dark:text-slate-400">
          <tr>
            <th scope="col" className="py-1.5 text-left font-semibold">
              Quyền
            </th>
            {ROLES.map((role) => (
              <th
                key={role}
                scope="col"
                className="px-2 py-1.5 text-center font-semibold"
              >
                {PLATFORM_ROLE_LABELS[role]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {PLATFORM_PERMISSIONS.map(([code, label]) => (
            <tr key={code}>
              <th
                scope="row"
                className="py-1.5 text-left font-normal text-slate-700 dark:text-slate-300"
              >
                {label}
              </th>
              {ROLES.map((role) => (
                <td key={role} className="px-2 py-1.5 text-center">
                  {roleCan(role, code) ? (
                    <FiCheck
                      aria-label="Có"
                      className="inline text-green-700 dark:text-green-400"
                    />
                  ) : (
                    <FiMinus
                      aria-label="Không"
                      className="inline text-slate-400 dark:text-slate-500"
                    />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
