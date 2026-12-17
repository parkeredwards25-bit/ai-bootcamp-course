import { Route, Routes } from "react-router-dom";
import { AccountPage, AuthPage } from "./pages/Auth.tsx";
import { CheckoutSuccess, DemoCheckout, UnlockPage } from "./pages/Commerce.tsx";
import { CapstonePage, CertificatePage, VerifyPage } from "./pages/Finish.tsx";
import { Landing } from "./pages/Landing.tsx";
import { ArtifactPage, ArtifactsPage, Curriculum, Dashboard, LessonPage, ModulePage, QuizPage } from "./pages/Learn.tsx";
import { Layout, NotFound } from "./ui.tsx";
import { WorkshopScreen } from "./workshops.tsx";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="curriculum" element={<Curriculum />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="modules/:moduleId" element={<ModulePage />} />
        <Route path="lessons/:slug" element={<LessonPage />} />
        <Route path="workshops/:slug" element={<WorkshopScreen />} />
        <Route path="quizzes/:moduleId" element={<QuizPage />} />
        <Route path="unlock" element={<UnlockPage />} />
        <Route path="checkout/demo" element={<DemoCheckout />} />
        <Route path="checkout/success" element={<CheckoutSuccess />} />
        <Route path="capstone" element={<CapstonePage />} />
        <Route path="certificate" element={<CertificatePage />} />
        <Route path="verify/:certificateId" element={<VerifyPage />} />
        <Route path="artifacts" element={<ArtifactsPage />} />
        <Route path="artifacts/:slug" element={<ArtifactPage />} />
        <Route path="signin" element={<AuthPage mode="signin" />} />
        <Route path="signup" element={<AuthPage mode="signup" />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
