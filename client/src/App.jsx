import { BrowserRouter } from 'react-router-dom';
import ScrollToHash from './components/common/ScrollToHash';
import AppRoutes from './routes';
import { useSiteSetting } from './hooks/useSiteSetting';

export default function App() {
  useSiteSetting();

  return (
    <BrowserRouter>
      <ScrollToHash />
      <AppRoutes />
    </BrowserRouter>
  );
}