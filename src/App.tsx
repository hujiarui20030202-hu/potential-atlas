import { Layout } from './components/Layout';
import { useAppRouter } from './hooks/useAppRouter';
import { useTheme } from './hooks/useTheme';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { MethodsPage } from './pages/MethodsPage';
import { ModelsPage } from './pages/ModelsPage';
import { NewsPage } from './pages/NewsPage';

export function App() {
  const { route, navigate } = useAppRouter();
  const { theme, toggleTheme } = useTheme();

  return (
    <Layout
      route={route}
      onNavigate={navigate}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      {route === '/' && <HomePage onNavigate={navigate} />}
      {route === '/learn' && <LearnPage onNavigate={navigate} />}
      {route === '/methods' && <MethodsPage />}
      {route === '/news' && <NewsPage />}
      {route === '/models' && <ModelsPage />}
    </Layout>
  );
}

export default App;
