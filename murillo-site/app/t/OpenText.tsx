"use client";
import { useEffect, useState } from "react";
import { prettyPhone, smsHref } from "@/lib/messages";

/** Buttons in the booking email land here, and this opens the phone's texting app with the message written. */
export default function OpenText() {
  const [msg, setMsg] = useState<{ to: string; body: string } | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.hash.slice(1));
    const m = { to: q.get("to") || "", body: q.get("b") || "" };
    setMsg(m);
    if (m.body && /Android|iPhone|iPad/i.test(navigator.userAgent)) window.location.href = smsHref(m.to, m.body);
  }, []);
  if (!msg) return null;
  return (
    <div className="ad-login">
      <form onSubmit={(e) => e.preventDefault()} style={{ width: "min(440px, 100%)" }}>
        <h1 className="display" style={{ marginTop: 0 }}>{msg.body ? "Ready to send" : "Nothing to send"}</h1>
        {msg.body && (
          <>
            <p className="muted" style={{ marginBottom: 14 }}>{msg.to ? `To ${prettyPhone(msg.to)}` : "Pick who to send it to in your texting app."}</p>
            <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", background: "#12110f", borderRadius: 14, padding: 16, fontSize: 15 }}>{msg.body}</p>
            <a className="btn btn-accent" style={{ width: "100%", marginTop: 16 }} href={smsHref(msg.to, msg.body)}>Open my texts</a>
            <button className="btn btn-line" style={{ width: "100%", marginTop: 8, color: "var(--text)" }} onClick={async () => { await navigator.clipboard.writeText(msg.body); setCopied(true); }}>
              {copied ? "Copied" : "Copy the message"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
