import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import AdminTopBar from "@/components/admin/AdminTopBar";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="space-y-2">
      <AdminTopBar email={session.email} />
      {children}
    </div>
  );
}
