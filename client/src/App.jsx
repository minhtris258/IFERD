import { BrowserRouter } from 'react-router-dom';
import { ToastContainer, Slide } from 'react-toastify';
import { X } from 'lucide-react';
import 'react-toastify/dist/ReactToastify.css';
import './styles/toastify-iferd.css';
import ScrollToHash from './components/common/ScrollToHash';
import AppRoutes from './routes';
import { useSiteSetting } from './hooks/useSiteSetting';

function IferdCloseButton({ closeToast }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        closeToast();
      }}
      aria-label="Đóng thông báo"
      className="iferd-toast-close"
    >
      <X className="w-4 h-4 stroke-[1.75]" />
    </button>
  );
}

export default function App() {
  useSiteSetting();

  return (
    <BrowserRouter>
      <ScrollToHash />
      <AppRoutes />
      <ToastContainer
        position="top-right"
        autoClose={1800}
        hideProgressBar={false}
        limit={4}
        newestOnTop
        closeOnClick
        pauseOnHover
        pauseOnFocusLoss={false}
        draggable
        theme="dark"
        transition={Slide}
        className="iferd-toast-container"
        closeButton={IferdCloseButton}
      />
    </BrowserRouter>
  );
}