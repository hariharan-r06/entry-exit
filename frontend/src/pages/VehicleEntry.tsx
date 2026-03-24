import { useState } from 'react';
import api from '../services/api';

export default function VehicleEntry() {
  const [vehicleNo, setVehicleNo] = useState('');
  const [vehicleType, setVehicleType] = useState('Car');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    
    if(!vehicleNo.trim() || !ownerName.trim()) {
      setMessage({ text: 'Please fill all required fields.', type: 'error' });
      return;
    }

    try {
      await api.post('/vehicles/entry', {
        vehicleNumber: vehicleNo, 
        vehicleType, 
        ownerName,
        ownerPhone,
        ownerEmail
      });
      setMessage({ text: 'Vehicle entry logged successfully!', type: 'success' });
      setVehicleNo(''); 
      setOwnerName(''); 
      setOwnerPhone('');
      setOwnerEmail('');
      setVehicleType('Car');
      
      // Clear success message after 3 seconds
      setTimeout(() => setMessage({text: '', type: ''}), 3000);
    } catch (err: any) {
      setMessage({ text: err.response?.data || 'Failed to log entry or vehicle is already parked.', type: 'error' });
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100 mt-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">New Vehicle Entry</h2>
      
      {message.text && (
        <div className={`p-4 mb-6 rounded-md font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-gray-700 font-medium mb-2">Vehicle Number <span className="text-red-500">*</span></label>
          <input 
            type="text" required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition uppercase"
            placeholder="e.g. MH-12-AB-1234"
            value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value.toUpperCase())}
          />
        </div>
        
        <div>
          <label className="block text-gray-700 font-medium mb-2">Vehicle Type</label>
          <select 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition bg-white"
            value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}
          >
            <option value="Car">Car</option>
            <option value="Bike">Bike</option>
            <option value="Truck">Truck</option>
          </select>
        </div>

        <div>
          <label className="block text-gray-700 font-medium mb-2">Owner Name <span className="text-red-500">*</span></label>
          <input 
            type="text" required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            placeholder="John Doe"
            value={ownerName} onChange={(e) => setOwnerName(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-gray-700 font-medium mb-2">Owner Phone</label>
          <input 
            type="text" 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            placeholder="+1234567890"
            value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-gray-700 font-medium mb-2">Owner Email <span className="text-gray-400 font-normal text-sm">- For e-Receipt</span></label>
          <input 
            type="email" 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            placeholder="john@example.com"
            value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)}
          />
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition duration-300 mt-4 shadow-sm hover:shadow flex justify-center items-center">
          Log Entry
        </button>
      </form>
    </div>
  );
}
