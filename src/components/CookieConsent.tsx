
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  readCookieConsent,
  saveCookieConsent,
  type CookieConsent as Consent,
} from "@/lib/cookie-consent";

type Choice = { analytics: boolean; marketing: boolean };
const defaults: Choice = { analytics: false, marketing: false };


export default function CookieConsent() {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Choice>(defaults);

 useEffect(() => {
  let active = true;

  const handleOpen = () => {
    const latest = readCookieConsent();

    if (latest) {
      setConsent(latest);
      setChoice({
        analytics: latest.analytics,
        marketing: latest.marketing,
      });
    }

    setOpen(true);
  };

  const timer = window.setTimeout(() => {
    if (!active) return;

    const current = readCookieConsent();

    if (current) {
      setConsent(current);
      setChoice({
        analytics: current.analytics,
        marketing: current.marketing,
      });
    }
  }, 0);

  window.addEventListener("funkful:open-cookie-preferences", handleOpen);

  return () => {
    active = false;
    window.clearTimeout(timer);
    window.removeEventListener(
      "funkful:open-cookie-preferences",
      handleOpen
    );
  };
}, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const save = useCallback((next: Choice) => {
    const value = saveCookieConsent(next);
    setConsent(value);
    setOpen(false);
  }, []);

  const openSettings = () => {
    setChoice(consent ? { analytics: consent.analytics, marketing: consent.marketing } : defaults);
    setOpen(true);
  };

  return (
    <>
      {!consent && !open && (
        <aside className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-3xl rounded-2xl border border-black/10 bg-[#FAF8F4] p-5 shadow-2xl sm:inset-x-6 sm:bottom-6 sm:p-6" aria-label="Cookie notice">
          <p className="text-sm font-extrabold uppercase tracking-wide">Your privacy, your choice.</p>
          <p className="mt-2 text-sm leading-6 text-neutral-700">Funkful uses essential storage to keep the shop working. With your permission, we may also use analytics or marketing technologies. You can accept all, reject optional technologies, or choose your settings.</p>
          <p className="mt-2 text-xs text-neutral-600">Read our <Link className="font-semibold underline underline-offset-2" href="/cookie-policy">Cookie Policy</Link> and <Link className="font-semibold underline underline-offset-2" href="/privacy-policy">Privacy Policy</Link>.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => save({ analytics: true, marketing: true })} className="rounded-full bg-black px-5 py-3 text-xs font-bold uppercase tracking-wide text-white">Accept all</button>
            <button type="button" onClick={() => save(defaults)} className="rounded-full border border-black/25 px-5 py-3 text-xs font-bold uppercase tracking-wide">Reject optional</button>
            <button type="button" onClick={openSettings} className="rounded-full border border-black/25 px-5 py-3 text-xs font-bold uppercase tracking-wide">Preferences</button>
          </div>
        </aside>
      )}

      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/55 p-3 sm:items-center sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="cookie-preferences-title" aria-describedby="cookie-preferences-description" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-[#FAF8F4] p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#B65D19]">Funkful privacy centre</p><h2 id="cookie-preferences-title" className="mt-2 text-2xl font-black">Cookie preferences</h2></div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close preferences" className="rounded-full border border-black/20 px-3 py-2 text-sm">✕</button>
            </div>
            <p id="cookie-preferences-description" className="mt-3 text-sm leading-6 text-neutral-700">Choose which optional technologies Funkful may use. Essential storage is always on because the shop, account and checkout features rely on it. Your choice is saved on this device and can be changed at any time.</p>
            <div className="mt-6 divide-y divide-black/10 rounded-2xl border border-black/10 bg-white px-4">
              <div className="flex items-start justify-between gap-4 py-4"><div><h3 className="text-sm font-bold">Strictly necessary</h3><p className="mt-1 text-xs leading-5 text-neutral-600">Supports security, sign-in, session handling, cart and core website functions. These cannot be switched off in this panel.</p></div><span className="shrink-0 rounded-full bg-neutral-100 px-3 py-1 text-[10px] font-bold uppercase">Always on</span></div>
              <label className="flex cursor-pointer items-start justify-between gap-4 py-4"><span><span className="block text-sm font-bold">Analytics</span><span className="mt-1 block text-xs leading-5 text-neutral-600">Would allow measurement of website use and performance. Currently no analytics provider is configured on this version of the site.</span></span><input aria-label="Allow analytics" type="checkbox" checked={choice.analytics} onChange={(event) => setChoice((value) => ({ ...value, analytics: event.target.checked }))} className="mt-1 h-5 w-5 accent-[#D8741F]" /></label>
              <label className="flex cursor-pointer items-start justify-between gap-4 py-4"><span><span className="block text-sm font-bold">Marketing</span><span className="mt-1 block text-xs leading-5 text-neutral-600">Would allow advertising or social-media tracking technologies. Currently no advertising pixel is configured on this version of the site.</span></span><input aria-label="Allow marketing" type="checkbox" checked={choice.marketing} onChange={(event) => setChoice((value) => ({ ...value, marketing: event.target.checked }))} className="mt-1 h-5 w-5 accent-[#D8741F]" /></label>
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => save(defaults)} className="rounded-full border border-black/25 px-4 py-3 text-xs font-bold uppercase">Reject optional</button>
              <button type="button" onClick={() => save(choice)} className="rounded-full border border-black/25 px-4 py-3 text-xs font-bold uppercase">Save choices</button>
              <button type="button" onClick={() => save({ analytics: true, marketing: true })} className="rounded-full bg-black px-4 py-3 text-xs font-bold uppercase text-white">Accept all</button>
            </div>
            <p className="mt-4 text-xs text-neutral-500">More detail is available in our <Link className="underline" href="/cookie-policy">Cookie Policy</Link>.</p>
          </section>
        </div>
      )}
    </>
  );
}

export function ManageCookiePreferences() {
  return <button type="button" onClick={() => window.dispatchEvent(new Event("funkful:open-cookie-preferences"))} className="text-left underline underline-offset-4">Cookie settings</button>;
}
