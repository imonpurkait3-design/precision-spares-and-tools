import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default async function AdminDashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-navy text-white">
      <AdminSidebar adminName={session.name} adminRole={session.role} />
      <main className="flex-1 overflow-y-auto bg-navy p-6 lg:p-10">{children}</main>
    </div>
  );
}
