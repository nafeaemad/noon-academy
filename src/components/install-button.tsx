"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Download, X, Share, SquarePlus, MoreVertical } from "lucide-react";
import { detectPlatform, useInstall, type Platform } from "@/lib/use-install";

type Props = { ar: boolean; variant?: "header" | "menu" | "admin"; app?: "site" | "admin" };

function steps(p: Platform, ar: boolean, app: "site" | "admin") {
  if (p === "ios")
    return ar
      ? ["اضغط على زر المشاركة (⬆️) في أسفل المتصفح أو أعلاه.", "مرّر لتحت واختر «إضافة إلى الشاشة الرئيسية».", "اضغط «إضافة» — هتلاقي التطبيق على شاشتك زي أي برنامج."]
      : ["Tap the Share button (⬆️) in the browser toolbar.", "Scroll down and choose “Add to Home Screen”.", "Tap “Add” — the app appears on your home screen."];
  if (p === "mac-safari")
    return ar
      ? ["من قائمة Safari العلوية اختر «ملف» (File).", "اختر «إضافة إلى Dock» (Add to Dock).", "اضغط «إضافة» — هيتفتح التطبيق في نافذة مستقلة."]
      : ["In Safari’s menu bar choose File.", "Choose “Add to Dock”.", "Click “Add” — the app opens in its own window."];
  return ar
    ? ["افتح قائمة المتصفح (⋮ أو ⋯) من أعلى اليمين أو اليسار.", "اختر «تثبيت التطبيق» أو «Install app» (أو «إضافة إلى الشاشة الرئيسية» في أندرويد).", "لو مش ظاهرة، يبقى التطبيق متثبّت عندك بالفعل أو المتصفح (زي Firefox) مش بيدعم التثبيت — جرّب Chrome أو Edge."]
    : ["Open the browser menu (⋮ or ⋯).", "Choose “Install app” (or “Add to Home screen” on Android).", "If you don’t see it, the app may already be installed, or the browser (e.g. Firefox) doesn’t support installing — try Chrome or Edge."];
}

export function InstallButton({ ar, variant = "header", app = "site" }: Props) {
  const { ready, installed, install } = useInstall();
  const [help, setHelp] = useState<Platform | null>(null);
  if (!ready || installed) return null;
  const label = ar ? "تحميل التطبيق" : "Get the app";
  const title = app === "admin" ? (ar ? "تحميل تطبيق الإدارة" : "Install Admin app") : ar ? "تحميل تطبيق نون أكاديمي" : "Install Noon Academy";
  async function click() {
    const r = await install();
    if (r === "manual") setHelp(detectPlatform());
  }
  return (
    <>
      <button type="button" className={`install-btn install-${variant}`} onClick={click} aria-label={label} title={title}>
        <Download size={16} />
        <span>{label}</span>
      </button>
      {help && createPortal(
        <div className="install-overlay" role="dialog" aria-modal="true" aria-label={title} onClick={() => setHelp(null)} dir={ar ? "rtl" : "ltr"}>
          <div className="install-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="install-close" onClick={() => setHelp(null)} aria-label={ar ? "إغلاق" : "Close"}>
              <X size={18} />
            </button>
            <h3>
              {help === "ios" ? <Share size={20} /> : help === "mac-safari" ? <SquarePlus size={20} /> : <MoreVertical size={20} />} {title}
            </h3>
            <ol>
              {steps(help, ar, app).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
