import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CarFront, FileText, ArrowRightLeft } from 'lucide-react';

export default function Sidebar() {
  const getNavClass = ({ isActive }: { isActive: boolean }) => 
    `flex items-center px-4 py-3 mb-2 rounded-lg transition-colors font-medium ${isActive ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'}`;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col shrink-0 min-h-screen">
      <div className="h-16 flex items-center px-6 border-b border-gray-200 shrink-0">
        <span className="text-xl font-bold text-blue-600 flex items-center">
          <CarFront className="w-6 h-6 mr-2" />
          AccessGuard
        </span>
      </div>
      <nav className="p-4 flex-1 flex flex-col mt-4">
        <NavLink to="/dashboard" className={getNavClass}>
          <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
        </NavLink>
        <NavLink to="/entry" className={getNavClass}>
          <ArrowRightLeft className="w-5 h-5 mr-3" /> Vehicle Entry
        </NavLink>
        <NavLink to="/exit" className={getNavClass}>
          <ArrowRightLeft className="w-5 h-5 mr-3 transform rotate-180" /> Vehicle Exit
        </NavLink>
        <NavLink to="/logs" className={getNavClass}>
          <FileText className="w-5 h-5 mr-3" /> Access Logs
        </NavLink>
      </nav>
    </aside>
  );
}
