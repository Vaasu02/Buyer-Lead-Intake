import { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import ProtectedRoute from "@/components/protected-route";

export const metadata: Metadata = {
  title: "Buyer Lead Intake - Dashboard",
  description: "Manage your buyer leads",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1 container py-6">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
