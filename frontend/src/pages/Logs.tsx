import { useEffect, useState } from 'react';
import api from '../services/api';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Logs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [page, search]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      if (search.trim()) {
        const res = await api.get(`/logs/${search.toUpperCase()}`);
        setLogs(res.data);
        setTotalPages(1);
      } else {
        const res = await api.get(`/logs?page=${page}&size=10`);
        setLogs(res.data.content);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[80vh] flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Access Logs</h2>
        
        <div className="relative">
          <input 
            type="text" 
            placeholder="Search Vehicle No..." 
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none w-64 uppercase"
            value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          />
          <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
        </div>
      </div>

      <div className="overflow-x-auto flex-1 border border-gray-200 rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="p-4 font-semibold text-gray-600">Vehicle No</th>
              <th className="p-4 font-semibold text-gray-600">Type</th>
              <th className="p-4 font-semibold text-gray-600">Entry Time</th>
              <th className="p-4 font-semibold text-gray-600">Exit Time</th>
              <th className="p-4 font-semibold text-gray-600">Duration</th>
              <th className="p-4 font-semibold text-gray-600">Amount</th>
              <th className="p-4 font-semibold text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="p-8 text-center text-gray-500">Loading...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={7} className="p-8 text-center text-gray-500">No logs found.</td></tr>
            ) : (
              logs.map((log: any) => (
                <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-4 font-medium text-gray-800">{log.vehicleNumber}</td>
                  <td className="p-4 text-gray-600">{log.vehicleType}</td>
                  <td className="p-4 text-gray-600">{new Date(log.entryTime).toLocaleString()}</td>
                  <td className="p-4 text-gray-600">{log.exitTime ? new Date(log.exitTime).toLocaleString() : '-'}</td>
                  <td className="p-4 text-gray-600">{log.durationMinutes ? `${log.durationMinutes} m` : '-'}</td>
                  <td className="p-4 font-medium text-gray-800">{log.amountCharged ? `₹${parseFloat(log.amountCharged).toFixed(2)}` : '-'}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${log.status === 'PARKED' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!search && totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 shrink-0">
          <span className="text-sm text-gray-500">Page {page + 1} of {totalPages}</span>
          <div className="flex space-x-2">
            <button 
              onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
              className="p-2 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1}
              className="p-2 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
