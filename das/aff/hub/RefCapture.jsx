import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Partner Program: a visit with ?ref=code saves the partner code in a cookie shared by every
// *.davidsapplicationstore.com site for 60 days (newest link wins). The participating sites read it at checkout.
export default function RefCapture() {
  const { search } = useLocation();
  useEffect(() => {
    try {
      const ref = new URLSearchParams(search).get("ref");
      const code = String(ref || "").trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9_-]{2,31}$/.test(code)) return;
      const host = window.location.hostname;
      const dom = host === "davidsapplicationstore.com" || host.endsWith(".davidsapplicationstore.com") ? "; Domain=.davidsapplicationstore.com" : "";
      document.cookie = `das_ref=${code}; Max-Age=${60 * 86400}; Path=/; SameSite=Lax; Secure${dom}`;
    } catch { /* cookies blocked */ }
  }, [search]);
  return null;
}
