import { FiX } from "react-icons/fi";

type DialogCloseButtonProps = {
  onClick: () => void;
  label?: string;
};

// The close mark every dialog carries at its top right: a quiet X without a border,
// so it never competes with the dialog's own actions.
export default function DialogCloseButton({
  onClick,
  label = "Đóng",
}: DialogCloseButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:outline-teal-400"
    >
      <FiX aria-hidden="true" />
    </button>
  );
}
