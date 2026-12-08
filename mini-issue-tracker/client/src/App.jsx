import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
function NotFound() { return <div className="screen-center"><div><h1>404</h1><p>This page wandered off.</p><a href="/dashboard">Back to your workspace</a></div></div>; }
export default function App() {
  return <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
    <Route path="/login" element={<Auth mode="login"/>}/>
    <Route path="/register" element={<Auth mode="register"/>}/>
    <Route element={<ProtectedRoute/>}><Route path="/dashboard" element={<Dashboard/>}/></Route>
    <Route path="*" element={<NotFound/>}/>
  </Routes>;
}
