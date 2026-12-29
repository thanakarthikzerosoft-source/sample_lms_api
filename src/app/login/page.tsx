import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin sign in — Learnly",
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
