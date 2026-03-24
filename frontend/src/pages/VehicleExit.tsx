import { useState } from 'react';
import api from '../services/api';

export default function VehicleExit() {
  const [vehicleNo, setVehicleNo] = useState('');
  const [entryLog, setEntryLog] = useState<any>(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [bill, setBill] = useState<any>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setEntryLog(null);
    setBill(null);

    if(!vehicleNo.trim()) return;

    try {
      const res = await api.get(`/logs/${vehicleNo}`);
      // Find the parked one
      const parked = res.data.find((log: any) => log.status === 'PARKED');
      if (parked) {
        setEntryLog(parked);
      } else {
        setMessage({ text: 'No parked record found for this vehicle number.', type: 'error' });
      }
    } catch (err: any) {
      setMessage({ text: 'Failed to fetch records.', type: 'error' });
    }
  };

  const handleConfirmExit = async () => {
    try {
      const res = await api.put(`/vehicles/exit/${vehicleNo}`);
      setBill(res.data);
      setEntryLog(null); // Clear search
      setVehicleNo('');
    } catch (err: any) {
      setMessage({ text: err.response?.data || 'Failed to log exit.', type: 'error' });
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10">
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">Vehicle Exit & Billing</h2>
        
        {message.text && (
          <div className={`p-4 mb-6 rounded-md font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">Vehicle Number <span className="text-red-500">*</span></label>
            <div className="flex gap-2">
              <input 
                type="text" required
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition uppercase"
                placeholder="Find by Vehicle No..."
                value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value.toUpperCase())}
              />
              <button type="submit" className="bg-gray-800 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-900 transition shadow-sm h-full">
                Search
              </button>
            </div>
          </div>
        </form>

        {entryLog && (
          <div className="mt-8 p-6 bg-blue-50 border border-blue-100 rounded-xl">
            <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center">
              Active Session Found
            </h3>
            <div className="space-y-2 mb-6 text-blue-800 text-sm">
              <p><span className="font-semibold">Vehicle Type:</span> {entryLog.vehicleType}</p>
              <p><span className="font-semibold">Entry Time:</span> {new Date(entryLog.entryTime).toLocaleString()}</p>
            </div>
            <button 
              onClick={handleConfirmExit}
              className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition shadow-md hover:shadow-lg"
            >
              Confirm Exit & Generate Bill
            </button>
          </div>
        )}
      </div>

      {bill && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-auto transform transition-all scale-100">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-green-600 text-2xl font-bold">✓</span>
            </div>
            <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">Exit Confirmed</h3>
            
            <div className="space-y-3 mb-8 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex justify-between"><span className="font-medium">Vehicle:</span> <span>{bill.vehicleNumber}</span></div>
              <div className="flex justify-between"><span className="font-medium">Type:</span> <span>{bill.vehicleType}</span></div>
              <div className="flex justify-between"><span className="font-medium">Duration:</span> <span>{bill.durationMinutes} mins</span></div>
              <div className="flex justify-between font-bold text-lg text-gray-800 pt-3 border-t mt-3">
                <span>Total Amount:</span> 
                <span>₹{parseFloat(bill.amountCharged).toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={() => setBill(null)}
              className="w-full bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition"
            >
              Close Print
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
