import { redirect } from "next/navigation";
import { isAdmin } from "@/backend/auth/admin-auth";
import AdminManager from "@/frontend/components/admin-manager";

export const dynamic = "force-dynamic";
export default async function AdministratorsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <AdminManager />;
}
