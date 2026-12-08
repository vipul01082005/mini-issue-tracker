import { CircleDot, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext.jsx';
export default function Navbar() {
  const { user, logout } = useAuth(); const navigate = useNavigate(); const { toast } = useToast();
  const handleLogout = async () => { await logout(); toast('You are signed out'); navigate('/login'); };
  return <header className="topbar"><div className="brand"><span className="brand-mark"><CircleDot size={21}/></span> issue<span>flow</span></div>
    <div className="top-user"><span className="avatar"><UserRound size={16}/></span><span className="user-name">{user?.name}</span><button className="btn btn-ghost btn-small" onClick={handleLogout}><LogOut size={15}/> Sign out</button></div>
  </header>;
}
