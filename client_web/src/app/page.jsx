"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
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
      <p className="text-sm font-medium text-[#475569]">
        Loading LIVfit Care...
      </p>
    </div>
  );
}
