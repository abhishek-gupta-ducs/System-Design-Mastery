import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation, useParams } from "react-router-dom";
import { getAllModules } from "../lib/content";
import { useProgress } from "../hooks/useProgress";
import { useTheme } from "../hooks/useTheme";
import { getLessonProgress } from "../lib/progress";
import { AccountControl, GuestReset } from "./AccountControl";

type SidebarProps = {
  onNavigate?: () => void;
};

function moduleSlugFromPath(pathname: string): string | null {
  const m = pathname.match(/^\/module\/([^/]+)/);
  return m?.[1] ?? null;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const modules = getAllModules();
  const { progress } = useProgress();
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const { moduleSlug: routeModuleSlug } = useParams<{ moduleSlug?: string }>();

  const activeModuleSlug =
    routeModuleSlug ?? moduleSlugFromPath(pathname);

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!activeModuleSlug) {
      setExpanded({});
      return;
    }
    setExpanded(() => {
      const next: Record<string, boolean> = {};
      for (const mod of getAllModules()) {
        next[mod.slug] = mod.slug === activeModuleSlug;
      }
      return next;
    });
  }, [activeModuleSlug]);

  useEffect(() => {
    const timer = requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>(".sidebar .nav-lesson.active")
        ?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(timer);
  }, [pathname, expanded]);

  const moduleStats = useMemo(() => {
    const stats: Record<string, { done: number; total: number }> = {};
    for (const mod of modules) {
      let done = 0;
      for (const lesson of mod.lessons) {
        if (getLessonProgress(progress, lesson.id).completed) done += 1;
      }
      stats[mod.slug] = { done, total: mod.lessons.length };
    }
    return stats;
  }, [modules, progress]);

  const toggleModule = (slug: string) => {
    setExpanded((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const handleNav = () => {
    onNavigate?.();
  };

  return (
    <nav className="sidebar sidebar-drawer" aria-label="Course navigation">
      <NavLink to="/" className="sidebar-brand" end onClick={handleNav}>
        <span className="brand-mark" aria-hidden="true">SD</span>
        <span>System Design Mastery</span>
      </NavLink>
      <NavLink to="/" className="nav-item" end onClick={handleNav}>
        Dashboard
      </NavLink>
      <NavLink to="/final-exam" className="nav-item" onClick={handleNav}>
        Final exam
      </NavLink>
      <p className="sidebar-section-label">Modules</p>
      {modules.map((mod, i) => {
        const isOpen = expanded[mod.slug] ?? false;
        const { done, total } = moduleStats[mod.slug] ?? { done: 0, total: 0 };
        const complete = total > 0 && done === total;

        return (
          <div
            key={mod.id}
            className={`sidebar-module${isOpen ? " expanded" : ""}${
              mod.slug === activeModuleSlug ? " current" : ""
            }`}
          >
            <button
              type="button"
              className="module-toggle"
              onClick={() => toggleModule(mod.slug)}
              aria-expanded={isOpen}
            >
              <span className="module-chevron" aria-hidden="true" />
              <span className="module-number" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="module-toggle-label">{mod.title}</span>
              <span
                className={complete ? "module-progress complete" : "module-progress"}
                aria-label={`${done} of ${total} lessons complete`}
              >
                {done}/{total}
              </span>
            </button>
            {isOpen ? (
              <ul>
                {mod.lessons.map((lesson) => {
                  const lp = getLessonProgress(progress, lesson.id);
                  return (
                    <li key={lesson.id}>
                      <NavLink
                        to={`/module/${mod.slug}/lesson/${lesson.slug}`}
                        className={({ isActive }) =>
                          isActive ? "nav-lesson active" : "nav-lesson"
                        }
                        onClick={handleNav}
                      >
                        <span
                          className={
                            lp.completed
                              ? "status done"
                              : lp.watched
                                ? "status mid"
                                : "status"
                          }
                          title={
                            lp.completed
                              ? "Complete"
                              : lp.watched
                                ? "In progress"
                                : "Not started"
                          }
                        />
                        {lesson.title}
                      </NavLink>
                    </li>
                  );
                })}
                <li>
                  <NavLink
                    to={`/module/${mod.slug}/exam`}
                    className="nav-lesson exam-link"
                    onClick={handleNav}
                  >
                    Module exam
                  </NavLink>
                </li>
              </ul>
            ) : null}
          </div>
        );
      })}
      <div className="sidebar-footer">
        <AccountControl placement="sidebar" />
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
        >
          <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
          {theme === "dark" ? "Light theme" : "Dark theme"}
        </button>
        <GuestReset />
      </div>
    </nav>
  );
}