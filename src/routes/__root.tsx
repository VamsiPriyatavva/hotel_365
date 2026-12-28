import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
} from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootLayout() {
  return (
    <>
      <HeadContent />
      <div className="flex min-h-screen flex-col bg-[#fbf6ee] text-[#261912]">
        <SiteHeader />
        <main className="flex-1">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </>
  );
}

function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center px-4 pt-28 pb-20 text-center">
      <div className="max-w-md">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b83a22]">
          Page Not Found
        </p>
        <h1 className="font-display mt-3 text-4xl font-semibold text-[#231710]">
          This table isn&apos;t set yet
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#665143]">
          The page you are looking for doesn&apos;t exist. Head back home or
          explore our full Andhra menu.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#231710] px-5 py-2.5 text-sm font-semibold text-[#fbf6ee] transition hover:bg-[#b83a22]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back Home
          </Link>
          <Link
            to="/menu"
            className="inline-flex items-center justify-center rounded-full border border-[#231710]/20 px-5 py-2.5 text-sm font-semibold text-[#231710] transition hover:bg-[#f3eadc]"
          >
            Explore Menu
          </Link>
        </div>
      </div>
    </section>
  );
}
