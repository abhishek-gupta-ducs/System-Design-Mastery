import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { LessonPage } from "./pages/LessonPage";
import { QuizPage } from "./pages/QuizPage";
import { ModuleExamPage } from "./pages/ModuleExamPage";
import { FinalExamPage } from "./pages/FinalExamPage";
import { ModuleOverviewPage } from "./pages/ModuleOverviewPage";
import { PrivacyPage } from "./pages/PrivacyPage";

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="module/:moduleSlug" element={<ModuleOverviewPage />} />
          <Route path="module/:moduleSlug/lesson/:lessonSlug" element={<LessonPage />} />
          <Route
            path="module/:moduleSlug/lesson/:lessonSlug/quiz"
            element={<QuizPage />}
          />
          <Route path="module/:moduleSlug/exam" element={<ModuleExamPage />} />
          <Route path="final-exam" element={<FinalExamPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}