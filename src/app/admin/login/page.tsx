import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import {
  adminPasswordConfigured,
  isAdminAuthenticated,
} from "@/lib/admin-auth";

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) redirect("/admin");

  return (
    <div className="mx-auto max-w-sm px-6 pt-24 pb-16">
      <div className="text-sm font-black uppercase tracking-wide">
        Houston Land Rovers
      </div>
      <div className="mt-2 text-3xl font-black uppercase">Admin</div>
      <LoginForm configured={adminPasswordConfigured()} />
    </div>
  );
}
