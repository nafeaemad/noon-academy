"use client";

import { useRef, useState } from "react";
import { ImageUp, RotateCcw } from "lucide-react";
import { SITE_IMAGES, type SiteImageKey } from "@/lib/site-images";

// Shrink big phone photos in the browser so the upload stays small and the site stays fast.
function toDataUrl(file: File, maxSide = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.86));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("bad image"));
    };
    img.src = url;
  });
}

function Row({ k }: { k: SiteImageKey }) {
  const input = useRef<HTMLInputElement>(null);
  const [ver, setVer] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function pick(file?: File) {
    if (!file) return;
    setBusy(true);
    setMsg(null);
    try {
      const dataUrl = await toDataUrl(file);
      const res = await fetch("/api/admin/site-image", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: k, dataUrl }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "تعذّر رفع الصورة");
      setVer(Date.now());
      setMsg({ ok: true, text: "تم تغيير الصورة — ظاهرة الآن لكل زوار الموقع وحساباتهم ✓" });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "تعذّر رفع الصورة" });
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function reset() {
    if (!confirm("الرجوع للصورة الأصلية للموقع؟")) return;
    setBusy(true);
    const res = await fetch(`/api/admin/site-image?key=${k}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) {
      setVer(Date.now());
      setMsg({ ok: true, text: "رجعت الصورة الأصلية ✓" });
    } else setMsg({ ok: false, text: "حدث خطأ، حاول مرة أخرى" });
  }

  return (
    <div className="site-image-row">
      <div className="site-image-preview">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/site-image/${k}?v=${ver}`} alt="" />
      </div>
      <div className="site-image-actions">
        <strong>{SITE_IMAGES[k].label}</strong>
        <small>الأفضل صورة رأسية (طولها أكبر من عرضها) بجودة واضحة. بتتصغّر تلقائيًا قبل الرفع.</small>
        <div className="admin-actions" style={{ marginTop: 10 }}>
          <button type="button" className="button button-primary" disabled={busy} onClick={() => input.current?.click()}>
            <ImageUp size={16} /> {busy ? "جاري الرفع..." : "تغيير الصورة"}
          </button>
          <button type="button" className="button button-outline" disabled={busy} onClick={reset}>
            <RotateCcw size={16} /> الصورة الأصلية
          </button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files?.[0])} />
        </div>
        {msg && <div className={`status-message ${msg.ok ? "success" : "error"}`}>{msg.text}</div>}
      </div>
    </div>
  );
}

export function SiteImagesManager() {
  return (
    <section className="admin-panel" style={{ marginTop: 28 }}>
      <h2 style={{ marginTop: 0, fontSize: 18 }}>صور الموقع</h2>
      {(Object.keys(SITE_IMAGES) as SiteImageKey[]).map((k) => (
        <Row key={k} k={k} />
      ))}
    </section>
  );
}
