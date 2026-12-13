import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GraspvoxProvider } from './context/GraspvoxContext.jsx';
import { AppShell } from './components/layout/AppShell.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { PathsPage } from './pages/PathsPage.jsx';
import { PathRoadmapPage } from './pages/PathRoadmapPage.jsx';
import { SkillStudyPage } from './pages/SkillStudyPage.jsx';
import { CustomPrepPage } from './pages/CustomPrepPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { SimulatorPage } from './pages/SimulatorPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';

export function App() {
  return (
    <BrowserRouter>
      <GraspvoxProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/paths" element={<PathsPage />} />
            <Route path="/paths/:pathId" element={<PathRoadmapPage />} />
            <Route path="/skills/:skillSlug" element={<SkillStudyPage />} />
            <Route path="/custom-prep" element={<CustomPrepPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </GraspvoxProvider>
    </BrowserRouter>
  );
}

export default App;
