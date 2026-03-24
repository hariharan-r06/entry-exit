import { LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ setIsAuthenticated }: { setIsAuthenticated: (val: boolean) => void }) {
  const navigate = useNavigate();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 h-16 flex items-center justify-between px-6 shrink-0">
      <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
      <div className="flex items-center space-x-4">
        <div className="flex items-center text-gray-600">
          <User className="w-5 h-5 mr-2" />
          <span className="font-medium">Admin</span>
        </div>
        <button 
          onClick={() => { setIsAuthenticated(false); navigate('/login'); }} 
          className="text-gray-500 hover:text-red-500 transition"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
