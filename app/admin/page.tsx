import { redirect } from "next/navigation";
import AdminApp from "@/frontend/components/admin-app";
import { isAdmin } from "@/backend/auth/admin-auth";

export const dynamic = "force-dynamic";

export default async function Admin() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <AdminApp />;
}
