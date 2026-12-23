import { useEffect } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getModuleBySlug } from "../lib/content";

const SITE = "SD Mastery";

export function DocumentTitle() {
  const { pathname } = useLocation();
  const { moduleSlug, lessonSlug } = useParams<{
    moduleSlug?: string;
    lessonSlug?: string;
  }>();

  useEffect(() => {
    let title = SITE;

    if (pathname === "/") {
      title = `Dashboard · ${SITE}`;
    } else if (pathname === "/final-exam") {
      title = `Final exam · ${SITE}`;
    } else if (pathname === "/privacy") {
      title = `Privacy policy · ${SITE}`;
    } else if (moduleSlug) {
      const mod = getModuleBySlug(moduleSlug);
      const modTitle = mod?.title ?? moduleSlug;

      if (pathname.endsWith("/exam")) {
        title = `Exam · ${modTitle} · ${SITE}`;
      } else if (lessonSlug && pathname.includes("/quiz")) {
        const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
        const lessonTitle = lesson?.title ?? lessonSlug;
        title = `Quiz · ${lessonTitle} · ${modTitle} · ${SITE}`;
      } else if (lessonSlug) {
        const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
        const lessonTitle = lesson?.title ?? lessonSlug;
        title = `${lessonTitle} · ${modTitle} · ${SITE}`;
      } else {
        title = `${modTitle} · ${SITE}`;
      }
    }

    document.title = title;
  }, [pathname, moduleSlug, lessonSlug]);

  return null;
}