export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Status: Running
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
          LivFit Web
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Next.js application is initialised with JavaScript, App Router,
          Tailwind CSS, Axios, Zod, and React Context.
        </p>
      </section>
    </main>
  );
}
