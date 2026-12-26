import { BrowserRouter } from 'react-router-dom';
import ScrollToHash from './components/common/ScrollToHash';
import AppRoutes from './routes';

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToHash />
      <AppRoutes />
    </BrowserRouter>
  );
}