import { Suspense } from "react";
import { UserDetailClient } from "@/components/UserDetailClient";

export default function UserDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F2F5FB] text-sm font-medium text-[#475569]">
          Loading user profile...
        </div>
      }
    >
      <UserDetailClient />
    </Suspense>
  );
}
