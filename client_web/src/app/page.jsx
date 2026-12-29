"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Spinner } from "@/components/LoadingButton";
import { useAppContext } from "@/context/AppContext";

export default function HomePage() {
  const router = useRouter();
  const { isHydrated, isAuthenticated } = useAppContext();

  useEffect(() => {
    if (!isHydrated) return;
    router.replace(isAuthenticated ? "/overview" : "/login");
  }, [isHydrated, isAuthenticated, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F2F5FB]">
      <div className="flex items-center gap-2.5 text-sm font-medium text-[#475569]">
        <Spinner size="md" className="text-[#0B3575]" />
        <span>Loading LIVfit Care...</span>
      </div>
    </div>
  );
}
