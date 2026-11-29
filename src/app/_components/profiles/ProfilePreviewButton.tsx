"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { FiArrowRight, FiX } from "react-icons/fi";
import { getProfilePreview } from "@/app/_actions/profiles";
import {
  type PublicProfile,
  profilePath,
  toPublicProfile,
} from "@/lib/profiles";
import { mutedText, secondaryButton, sectionTitle } from "../ui";
import {
  HiddenProfileNotice,
  ProfileEmail,
  ProfileIdentity,
  ProfileInterests,
  ProfileStatsRow,
} from "./ProfilePanels";

type State =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "ready"; profile: PublicProfile }
  | { phase: "failed" };

// Opens a quick profile dialog when the wrapped avatar or name is clicked, like
// the preview of social apps. The profile is fetched lazily on the first open.
export default function ProfilePreviewButton({
  userId,
  children,
  className,
  label,
}: {
  userId: string;
  children: ReactNode;
  className?: string;
  label: string;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<State>({ phase: "idle" });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Keyed on the open transition only: depending on the loading state here
  // would re-run the effect when the fetch starts, and the cleanup would cancel
  // the very request it belongs to, leaving the dialog loading forever.
  useEffect(() => {
    if (!open) {
      return;
    }
    let cancelled = false;
    setState({ phase: "loading" });
    getProfilePreview(userId)
      .then((result) => {
        if (cancelled) {
          return;
        }
        setState(
          result.ok
            ? { phase: "ready", profile: toPublicProfile(result.profile) }
            : { phase: "failed" },
        );
      })
      .catch(() => {
        if (!cancelled) {
          setState({ phase: "failed" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, userId]);

  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={() => setOpen(true)}
        className={className}
      >
        {children}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-slate-200 bg-white p-0 text-slate-900 shadow-sm backdrop:bg-slate-900/50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
      >
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id={titleId} className={sectionTitle}>
              Hồ sơ tình nguyện viên
            </h2>
            <button
              type="button"
              aria-label="Đóng"
              onClick={() => setOpen(false)}
              className="text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              <FiX aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
          {state.phase === "loading" || state.phase === "idle" ? (
            <p className={mutedText}>Đang tải…</p>
          ) : state.phase === "failed" ? (
            <p className={mutedText}>Không tải được hồ sơ. Hãy thử lại sau.</p>
          ) : (
            <>
              <ProfileIdentity profile={state.profile} />
              {state.profile.detailsVisible ? (
                <>
                  <ProfileStatsRow profile={state.profile} />
                  <ProfileEmail profile={state.profile} />
                  {state.profile.bio ? (
                    <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-300">
                      {state.profile.bio}
                    </p>
                  ) : null}
                  <ProfileInterests profile={state.profile} />
                </>
              ) : (
                <HiddenProfileNotice />
              )}
              <div className="flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
                <Link
                  href={profilePath(state.profile.id)}
                  className={secondaryButton}
                  onClick={() => setOpen(false)}
                >
                  Xem trang đầy đủ
                  <FiArrowRight aria-hidden="true" />
                </Link>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
