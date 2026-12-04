import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import RequireAuth from './components/auth/RequireAuth';
import { AssessmentProvider } from './context/AssessmentContext';
import BottomNav from './components/layout/BottomNav';
const Learning = lazy(() => import('./pages/Learning'));
const LearningPathPage = lazy(() => import('./pages/Learning').then(m => ({ default: m.LearningPathPage })));
const PracticalPage = lazy(() => import('./pages/Learning').then(m => ({ default: m.PracticalPage })));
const EvolutionPage = lazy(() => import('./pages/Learning').then(m => ({ default: m.EvolutionPage })));
const LearningSupport = lazy(() => import('./pages/LearningSupport'));
import Home from './pages/Home';
import Assessment from './pages/Assessment';
const Results = lazy(() => import('./pages/Results'));
import Recommendations from './pages/Recommendations';
import Challenge from './pages/Challenge';
const Progress = lazy(() => import('./pages/Progress'));
import Profile from './pages/Profile';
import HowItWorks from './pages/HowItWorks';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

function Application() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); }, [pathname]);
  return (
    <AssessmentProvider key={user?.id || 'guest'}>
      <Suspense fallback={<p role="status" className="p-8">Carregando página…</p>}><Routes>
        <Route path="/trilhas" element={<RequireAuth><Learning /></RequireAuth>} />
        <Route path="/trilhas/:pathId" element={<RequireAuth><LearningPathPage /></RequireAuth>} />
        <Route path="/trilhas/:pathId/avaliacao/:phase" element={<RequireAuth><PracticalPage /></RequireAuth>} />
        <Route path="/progresso/evolucao/:pathId" element={<RequireAuth><EvolutionPage /></RequireAuth>} />
        <Route path="/aprendizagem/preferencias" element={<RequireAuth><LearningSupport /></RequireAuth>} />
        <Route path="/" element={<Home />} />
        <Route path="/avaliacao" element={<RequireAuth><Assessment /></RequireAuth>} />
        <Route path="/resultado" element={<RequireAuth><Results /></RequireAuth>} />
        <Route path="/recomendacoes" element={<RequireAuth><Recommendations /></RequireAuth>} />
        <Route path="/desafio/:attemptId" element={<RequireAuth><Challenge /></RequireAuth>} />
        <Route path="/progresso" element={<RequireAuth><Progress /></RequireAuth>} />
        <Route path="/perfil" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="/como-funciona" element={<HowItWorks />} />
        <Route path="/entrar" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Routes></Suspense>
      <BottomNav />
    </AssessmentProvider>
  );
}

export default function App() {
  return <AuthProvider><Application /></AuthProvider>;
}
