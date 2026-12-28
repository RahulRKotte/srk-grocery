import { redirect } from "next/navigation";
import AdminProductManager from "@/frontend/components/admin-product-manager";
import { isAdmin } from "@/backend/auth/admin-auth";

export const dynamic = "force-dynamic";
export default async function AdminProductsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <AdminProductManager />;
}
