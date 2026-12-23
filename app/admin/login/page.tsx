import { redirect } from "next/navigation";
import AdminLoginForm from "@/frontend/components/admin-login-form";
import { isAdmin } from "@/backend/auth/admin-auth";
export const dynamic = "force-dynamic";
export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return <AdminLoginForm />;
}
