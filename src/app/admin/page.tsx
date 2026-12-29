import { Suspense } from "react";
import { requireAdmin } from "@/server/auth/guards";

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<p className="admin-loading">Loading dashboard…</p>}>
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  const admin = await requireAdmin();

  return (
    <main>
      <header className="admin-header">
        <div>
          <span className="eyebrow">ADMIN</span>
          <h1>Dashboard</h1>
        </div>
        <p>Signed in as {admin.email}</p>
      </header>
      <p className="admin-empty">
        Platform statistics, recent registrations, enrollments and revenue will appear here.
      </p>
    </main>
  );
}
