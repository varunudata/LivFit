"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LoadingLink, Spinner } from "@/components/LoadingButton";
import { useAppContext } from "@/context/AppContext";

export function DashboardShell({ title, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    isHydrated,
    isAuthenticated,
    unreadMessageCount,
    openHelpCount,
    helpRequests,
    threads,
  } = useAppContext();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [navState, setNavState] = useState({ href: null, fromPath: null });
  const notifRef = useRef(null);
  const navTimerRef = useRef(null);

  const navigatingHref =
    navState.href && navState.fromPath === pathname ? navState.href : null;

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isHydrated, isAuthenticated, router]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) {
        window.clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [notifOpen]);

  function startNav(href, onNavigate) {
    if (typeof onNavigate === "function") {
      onNavigate();
    }
    if (href !== pathname) {
      setNavState({ href, fromPath: pathname });
      if (navTimerRef.current) {
        window.clearTimeout(navTimerRef.current);
      }
      navTimerRef.current = window.setTimeout(() => {
        setNavState({ href: null, fromPath: null });
      }, 1500);
    }
  }

  const navItems = [
    { href: "/overview", label: "Overview" },
    { href: "/users", label: "Users", matchPrefix: "/users" },
    {
      href: "/messages",
      label:
        unreadMessageCount > 0 ? `Messages (${unreadMessageCount})` : "Messages",
    },
    {
      href: "/help-requests",
      label:
        openHelpCount > 0 ? `Help requests (${openHelpCount})` : "Help requests",
    },
    { href: "/food-library", label: "Food library" },
    { href: "/workout-videos", label: "Workout videos" },
    { href: "/settings", label: "Settings" },
  ];

  const openRequestsList = helpRequests.filter((r) => r.statusLower === "open");
  const unreadThreadsList = threads.filter((t) => t.unread);

  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F2F5FB]">
        <div className="flex items-center gap-2.5 text-sm font-medium text-[#475569]">
          <Spinner size="md" className="text-[#0B3575]" />
          <span>Loading LIVfit Care...</span>
        </div>
      </div>
    );
  }

  function renderNavLinks(onNavigate) {
    return (
      <nav className="mt-6 flex flex-col gap-1.5" aria-label="Main navigation">
        {navItems.map((item) => {
          const isActive = item.matchPrefix
            ? pathname.startsWith(item.matchPrefix)
            : pathname === item.href;
          const isLoadingItem = navigatingHref === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => startNav(item.href, onNavigate)}
              aria-busy={isLoadingItem || undefined}
              className={`flex items-center justify-between gap-2 rounded-xl px-4 py-3 text-[14.5px] transition-colors ${
                isActive
                  ? "bg-white font-semibold text-[#0B3575] shadow-sm"
                  : "font-medium text-white/95 hover:bg-white/10"
              }`}
            >
              <span>{item.label}</span>
              {isLoadingItem ? <Spinner size="xs" /> : null}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F2F5FB]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-[244px] shrink-0 flex-col bg-[#0B3575] px-4 py-6 lg:flex">
        <Link
          href="/overview"
          onClick={() => startNav("/overview")}
          className="px-3 text-[20px] font-bold tracking-tight text-white"
        >
          LIVfit Care
        </Link>
        {renderNavLinks()}
      </aside>

      {/* Mobile / Tablet Slide-over Sidebar */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#05070F]/45"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-[256px] max-w-[82vw] flex-col bg-[#0B3575] px-4 py-6 shadow-xl">
            <div className="flex items-center justify-between px-2">
              <Link
                href="/overview"
                onClick={() => startNav("/overview", () => setMobileMenuOpen(false))}
                className="text-[20px] font-bold tracking-tight text-white"
              >
                LIVfit Care
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-white/90 hover:bg-white/10"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            {renderNavLinks(() => setMobileMenuOpen(false))}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 px-5 pt-6 pb-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-[#DCE4F2] bg-white p-2 text-[#0B3575] shadow-sm hover:bg-slate-50 lg:hidden"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <h1 className="truncate text-[24px] font-bold tracking-tight text-[#0B0F19] sm:text-[28px]">
              {title}
            </h1>
          </div>

          <div className="relative shrink-0" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="cursor-pointer rounded-lg px-2 py-1 text-sm font-semibold text-[#0B3575] transition-colors hover:bg-[#E4EBF7]"
            >
              Notifications ({openHelpCount})
            </button>

            {notifOpen ? (
              <div className="absolute right-0 z-40 mt-2 w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E6ECF5] bg-white p-4 shadow-lg">
                <div className="flex items-center justify-between border-b border-[#EDF1F7] pb-2.5">
                  <span className="text-sm font-bold text-[#0B0F19]">
                    Notifications
                  </span>
                  <LoadingLink
                    href="/help-requests"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    View all
                  </LoadingLink>
                </div>

                {openRequestsList.length === 0 && unreadThreadsList.length === 0 ? (
                  <p className="py-5 text-center text-xs text-[#6B7280]">
                    You&apos;re all caught up.
                  </p>
                ) : (
                  <div className="mt-2.5 max-h-64 space-y-2 overflow-y-auto">
                    {openRequestsList.map((req) => (
                      <LoadingLink
                        key={req.id}
                        href={`/messages?user=${req.userId}`}
                        onClick={() => setNotifOpen(false)}
                        showSpinnerOnRight
                        className="flex w-full flex-col items-stretch gap-0 rounded-xl bg-[#F2F5FB] px-3 py-2.5 transition-colors hover:bg-[#E4EBF7]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0B0F19]">
                            {req.userName} · Help request
                          </span>
                          <span className="text-[11px] text-[#6B7280]">
                            {req.received}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#374151]">
                          {req.request}
                        </p>
                      </LoadingLink>
                    ))}
                    {unreadThreadsList.map((t) => (
                      <LoadingLink
                        key={t.id}
                        href={`/messages?user=${t.userId}`}
                        onClick={() => setNotifOpen(false)}
                        showSpinnerOnRight
                        className="flex w-full flex-col items-stretch gap-0 rounded-xl border border-[#EDF1F7] px-3 py-2.5 transition-colors hover:bg-[#F2F5FB]"
                      >
                        <span className="text-xs font-semibold text-[#0B3575]">
                          {t.userName} · New message
                        </span>
                        <p className="mt-0.5 truncate text-xs text-[#374151]">
                          {t.preview}
                        </p>
                      </LoadingLink>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </header>

        <main className="min-w-0 flex-1 px-5 pb-10 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
