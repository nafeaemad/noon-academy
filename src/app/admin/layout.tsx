import { cookies } from "next/headers";
import { validToken } from "@/lib/admin-auth";
import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { InstallButton } from "@/components/install-button";

// The admin panel installs as its own app (own name, own start page).
export const metadata: Metadata = {
  title: { default: "Noon Admin", template: "%s | Noon Admin" },
  manifest: "/admin.webmanifest",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Noon Admin" },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  // Logged-out visitors get the login form from the page itself, with no menu.
  if (!validToken(store.get("noon_admin")?.value)) return <><div className="admin-install-float"><InstallButton ar variant="admin" app="admin" /></div>{children}</>;
  return (
    <div className="admin-shell">
      <AdminSidebar />
      <div className="admin-main">{children}</div>
    </div>
  );
}
