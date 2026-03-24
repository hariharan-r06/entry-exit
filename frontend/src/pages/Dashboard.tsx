import { useEffect, useState } from 'react';
import api from '../services/api';
import { Car, IndianRupee, Hash } from 'lucide-react';

export default function Dashboard() {
  const [summary, setSummary] = useState({ totalVehiclesToday: 0, currentlyParked: 0, totalRevenue: 0 });

  useEffect(() => {
    api.get('/dashboard/summary').then(res => setSummary(res.data)).catch(console.error);
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center hover:shadow-md transition">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-lg mr-4 bg-opacity-70"><Hash size={24} /></div>
          <div><p className="text-sm text-gray-500 font-medium">Total Vehicles Today</p>
          <p className="text-2xl font-bold text-gray-800">{summary.totalVehiclesToday}</p></div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center hover:shadow-md transition">
          <div className="p-4 bg-orange-50 text-orange-600 rounded-lg mr-4 bg-opacity-70"><Car size={24} /></div>
          <div><p className="text-sm text-gray-500 font-medium">Currently Parked</p>
          <p className="text-2xl font-bold text-gray-800">{summary.currentlyParked}</p></div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center hover:shadow-md transition">
          <div className="p-4 bg-green-50 text-green-600 rounded-lg mr-4 bg-opacity-70"><IndianRupee size={24} /></div>
          <div><p className="text-sm text-gray-500 font-medium">Total Revenue Today</p>
          <p className="text-2xl font-bold text-gray-800">₹{summary.totalRevenue.toFixed(2)}</p></div>
        </div>
      </div>
    </div>
  );
}
