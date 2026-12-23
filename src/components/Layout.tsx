import { Fragment, useEffect, useState } from "react";
import { Link, Outlet, useLocation, useParams } from "react-router-dom";
import { useDataVersion } from "../hooks/useAuth";
import { getModuleBySlug } from "../lib/content";
import { AccountControl } from "./AccountControl";
import { DocumentTitle } from "./DocumentTitle";
import { ScrollToTop } from "./ScrollToTop";
import { Sidebar } from "./Sidebar";

function useTopbarContext(): string {
  const { pathname } = useLocation();
  const { moduleSlug, lessonSlug } = useParams<{
    moduleSlug?: string;
    lessonSlug?: string;
  }>();

  if (pathname === "/") return "Dashboard";
  if (pathname === "/final-exam") return "Final exam";
  if (pathname === "/privacy") return "Privacy policy";

  if (moduleSlug) {
    const mod = getModuleBySlug(moduleSlug);
    const modTitle = mod?.title ?? moduleSlug;

    if (pathname.endsWith("/exam")) return `Exam · ${modTitle}`;
    if (lessonSlug && pathname.includes("/quiz")) {
      const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
      return `Quiz · ${lesson?.title ?? lessonSlug}`;
    }
    if (lessonSlug) {
      const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
      return lesson?.title ?? lessonSlug;
    }
    return modTitle;
  }

  return "System Design Mastery";
}

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const context = useTopbarContext();
  const dataVersion = useDataVersion();

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  const shellClass = sidebarOpen ? "app-shell sidebar-open" : "app-shell";

  return (
    <div className={shellClass}>
      <ScrollToTop />
      <DocumentTitle />

      <header className="topbar">
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={sidebarOpen}
          aria-label={sidebarOpen ? "Close menu" : "Open menu"}
          onClick={() => setSidebarOpen((open) => !open)}
        >
          <span aria-hidden="true">{sidebarOpen ? "✕" : "☰"}</span>
        </button>
        <Link to="/" className="topbar-brand" onClick={() => setSidebarOpen(false)}>
          SD Mastery
        </Link>
        <span className="topbar-context">{context}</span>
        <div className="topbar-account">
          <AccountControl placement="topbar" />
        </div>
      </header>

      <button
        type="button"
        className="sidebar-backdrop"
        aria-label="Close menu"
        tabIndex={sidebarOpen ? 0 : -1}
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar onNavigate={() => setSidebarOpen(false)} />

      <main className="main-content">
        <Fragment key={dataVersion}>
          <Outlet />
        </Fragment>
      </main>
    </div>
  );
}