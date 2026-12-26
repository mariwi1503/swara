"use client";

import { useEffect, useState } from "react";
import { memberShareData, type Member } from "../_data/members";
import { Check, Copy, Share } from "./icons";
import { copyLink, shareLink } from "./share-link";

const button =
  "inline-flex cursor-pointer items-center gap-2 py-2 font-semibold text-white/75 transition-colors hover:text-white";

/** Bagikan lewat menu perangkat, atau salin tautan bila tidak ada aplikasi yang cocok di menu itu. */
export default function ShareProfile({ member }: { member: Pick<Member, "slug" | "name" | "credential" | "specialty"> }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const data = () => memberShareData(member, window.location.origin);

  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-1">
      <button type="button" onClick={async () => setCopied((await shareLink(data())) === "copied")} className={button}>
        <Share className="h-5 w-5" />
        Bagikan Profil
      </button>
      <button type="button" onClick={async () => setCopied(await copyLink(data().url))} className={button}>
        {copied ? <Check className="h-5 w-5 text-swara-gold" /> : <Copy className="h-5 w-5" />}
        <span aria-live="polite">{copied ? "Tautan disalin" : "Salin Tautan Profil"}</span>
      </button>
    </div>
  );
}
