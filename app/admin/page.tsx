import { redirect } from "next/navigation";
import AdminApp from "@/components/admin-app";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function Admin() {
  if (!await isAdmin()) redirect("/admin/login");
  return <AdminApp />;
}
