import { createContext, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
const ToastContext = createContext(null);
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = (message, type = 'success') => {
    const id = crypto.randomUUID();
    setToasts((items) => [...items, { id, message, type }]);
    setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 3200);
  };
  return <ToastContext.Provider value={{ toast }}>{children}
    <div className="toast-stack">{toasts.map((item) => <div className={`toast ${item.type}`} key={item.id}>
      {item.type === 'success' ? <CheckCircle2 size={17}/> : <AlertCircle size={17}/>}<span>{item.message}</span>
      <button className="icon-btn" onClick={() => setToasts((items) => items.filter((x) => x.id !== item.id))}><X size={15}/></button>
    </div>)}</div>
  </ToastContext.Provider>;
}
export const useToast = () => useContext(ToastContext);
