"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { shareInfo, type ShareState } from "./share-actions";

const initialState: ShareState = { status: "idle", message: "" };

const field =
  "mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

/**
 * The Save Contact button. Like Blinq, tapping it also opens a short form so the visitor can send their own
 * details back. (A web page can't tell whether they actually saved the contact, so the form opens on the tap.)
 */
export function SaveAndShare({ vcardHref }: { vcardHref: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(shareInfo, initialState);
  const v = state.values ?? {};
  const panel = useRef<HTMLDivElement>(null);

  // Bring the form into view once it opens, e.g. when they come back from saving the contact.
  useEffect(() => {
    if (open) panel.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [open]);

  return (
    <>
      <div className="mt-10 text-center">
        <a
          href={vcardHref}
          onClick={() => setOpen(true)}
          className="inline-block rounded-full bg-accent px-12 py-4 text-xl font-bold text-accent-foreground shadow-lg ring-4 ring-accent/15 hover:opacity-90"
        >
          Save Contact
        </a>
      </div>

      {open && (
        <div ref={panel} className="mt-10 border-t border-border pt-8">
          {state.status === "success" ? (
            <p aria-live="polite" className="text-center text-lg">
              {state.message}
            </p>
          ) : (
            <form action={formAction} className="space-y-4">
              <div className="text-center">
                <h2 className="text-2xl">Share your info with me</h2>
                <p className="mt-1 text-sm text-muted">So I can save your contact too.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="share-first" className="text-sm font-medium">
                    First Name
                  </label>
                  <input id="share-first" name="firstName" required autoComplete="given-name" defaultValue={v.firstName} className={field} />
                </div>
                <div>
                  <label htmlFor="share-last" className="text-sm font-medium">
                    Last Name
                  </label>
                  <input id="share-last" name="lastName" required autoComplete="family-name" defaultValue={v.lastName} className={field} />
                </div>
              </div>
              <div>
                <label htmlFor="share-email" className="text-sm font-medium">
                  Email
                </label>
                <input id="share-email" name="email" type="email" required autoComplete="email" defaultValue={v.email} className={field} />
              </div>
              <div>
                <label htmlFor="share-phone" className="text-sm font-medium">
                  Phone <span className="font-normal text-muted">(optional)</span>
                </label>
                <input id="share-phone" name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} className={field} />
              </div>
              <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              <p aria-live="polite" className="text-sm text-red-600">
                {state.status === "error" && state.message}
              </p>
              <button
                disabled={pending}
                className="w-full rounded-full bg-accent px-7 py-3 font-bold text-accent-foreground hover:opacity-90 disabled:opacity-60"
              >
                {pending ? "Sending…" : "Send my info"}
              </button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
