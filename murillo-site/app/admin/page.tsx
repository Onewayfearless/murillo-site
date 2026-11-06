import type { Metadata } from "next";
import { isAdmin, passwordConfigured } from "@/lib/auth";
import { getContentFresh } from "@/lib/store";
import AdminLogin from "./AdminLogin";
import AdminApp from "./AdminApp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin | Murillo Renovation", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <AdminLogin configured={passwordConfigured()} />;
  const content = await getContentFresh();
  return <AdminApp initial={content} />;
}
