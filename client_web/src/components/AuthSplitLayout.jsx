"use client";

export function AuthSplitLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Left Brand Panel (WEB01-WEB03) */}
      <aside className="flex flex-col justify-center bg-[#0B3575] px-8 py-12 text-white md:w-[40%] md:px-14 lg:w-[40.5%] lg:px-16">
        <div className="max-w-sm">
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
            LIVfit Care
          </h1>
          <p className="mt-3 text-sm leading-6 text-white/90 md:text-[15px]">
            Transplant Pro dashboard for doctors and admins
          </p>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex flex-1 items-center justify-center bg-[#F2F5FB] px-6 py-12 md:px-12">
        <div className="w-full max-w-[420px]">{children}</div>
      </main>
    </div>
  );
}
