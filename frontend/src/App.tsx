import { useEffect } from 'react';
import DashboardPage from './pages/DashboardPage';

function App() {
  useEffect(() => {
    document.title = 'PetCareFlow';
  }, []);

  return <DashboardPage />;
}

export default App;
