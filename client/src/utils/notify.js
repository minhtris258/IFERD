import { toast } from 'react-toastify';

const BASE = {
  position: 'top-right',
  autoClose: 1800,
  hideProgressBar: false,
  newestOnTop: true,
  closeOnClick: true,
  pauseOnHover: true,
  pauseOnFocusLoss: false,
  draggable: true,
  theme: 'dark',
};

export const notify = {
  success(message, toastId) {
    return toast.success(message, {
      ...BASE,
      toastId,
      className: 'iferd-toast iferd-toast--success',
    });
  },
  error(message, toastId) {
    const text = message || 'Đã xảy ra lỗi.';
    return toast.error(text, {
      ...BASE,
      autoClose: 2800,
      toastId: toastId || text,
      className: 'iferd-toast iferd-toast--error',
    });
  },
  warn(message, toastId) {
    return toast.warning(message, {
      ...BASE,
      autoClose: 2200,
      toastId,
      className: 'iferd-toast iferd-toast--warn',
    });
  },
  info(message, toastId) {
    return toast.info(message, {
      ...BASE,
      toastId,
      className: 'iferd-toast iferd-toast--info',
    });
  },
  promise(promise, messages, toastId) {
    return toast.promise(promise, messages, {
      ...BASE,
      toastId,
      className: 'iferd-toast iferd-toast--info',
    });
  },
  dismiss(toastId) {
    toast.dismiss(toastId);
  },
};