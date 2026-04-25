import React, { useState, useEffect } from 'react';
import clsx from 'clsx';
import { 
  MdPerson, MdDirectionsCar, MdHistory, MdEdit, 
  MdLocationOn, MdFingerprint, MdCheckCircle, MdSecurity
} from 'react-icons/md';
import MetricCard from '../components/ui/MetricCard';
import ChartCard from '../components/ui/ChartCard';
import Modal from '../components/ui/Modal';
import userService from '../services/userService';
import Loader from '../components/ui/Loader';

const UserPortal = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    car_make: '',
    car_model: '',
    car_year: '',
    license_plate: '',
    total_distance_km: 0,
    node_id: ''
  });
  const [logs, setLogs] = useState([]);
  const [trust, setTrust] = useState({ trust_score: 0, classification: 'N/A' });

  useEffect(() => {
    fetchProfile();
    fetchLogs();
    fetchTrust();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await userService.getProfile();
      setUser(data);
      setFormData({
        full_name: data.full_name || '',
        car_make: data.car_make || '',
        car_model: data.car_model || '',
        car_year: data.car_year || '',
        license_plate: data.license_plate || '',
        total_distance_km: data.total_distance_km || 0,
        node_id: data.node_id || ''
      });
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const data = await userService.getLogs();
      setLogs(data);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    }
  };

  const fetchTrust = async () => {
    try {
      const data = await userService.getTrust();
      setTrust(data);
    } catch (error) {
      console.error('Failed to fetch trust:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updated = await userService.updateProfile(formData);
      setUser(updated);
      setIsEditModalOpen(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  if (loading) return <div className="h-96 flex items-center justify-center"><Loader /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Portal</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your vehicle and personal information</p>
        </div>
        <button 
          onClick={() => setIsEditModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <MdEdit size={18} />
          Edit Profile
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Profile Card */}
        <div className="lg:col-span-1 border border-gray-100 bg-white rounded-2xl shadow-sm p-6 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -mr-8 -mt-8 opacity-50"></div>
          
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg mb-4">
              <MdPerson size={50} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">{user.full_name || 'Anonymous User'}</h2>
            <p className="text-gray-500 text-sm">{user.email}</p>
            
            <div className="mt-6 w-full space-y-3 pt-6 border-t border-gray-50 font-medium">
              <div className="flex items-center text-gray-600">
                <MdFingerprint className="text-blue-500 mr-3" size={20} />
                <span className="text-sm">User ID: BQ-{user.id.toString().padStart(4, '0')}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <MdDirectionsCar className="text-indigo-500 mr-3" size={20} />
                <span className="text-sm">Node ID: {user.node_id || 'Not Assigned'}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <MdCheckCircle className="text-green-500 mr-3" size={20} />
                <span className="text-sm">Account Status: Verified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Vehicle Information */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <MetricCard 
            title="Current Vehicle" 
            value={`${user.car_make || 'N/A'} ${user.car_model || ''}`} 
            icon={MdDirectionsCar} 
            subtitle={user.car_year ? `Year: ${user.car_year}` : 'No vehicle set'}
          />
          <MetricCard 
            title="License Plate" 
            value={user.license_plate || 'NOT SET'} 
            icon={MdHistory} 
            subtitle="Registered in System"
          />
          <MetricCard 
            title="Traveling Kilometers" 
            value={`${user.total_distance_km?.toLocaleString()} km`} 
            icon={MdLocationOn} 
            subtitle="Total distance logged"
          />
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
             <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-gray-500">Service Threshold</span>
                <span className="text-sm font-bold text-blue-600">75%</span>
             </div>
             <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full w-3/4"></div>
             </div>
             <p className="text-xs text-gray-400 mt-3 text-center">Next maintenance due at 15,000 km</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Recent Access Requests (Blockchain Verified)">
           <div className="overflow-y-auto max-h-64">
             {logs.length > 0 ? (
               <div className="space-y-4">
                 {logs.map((log, index) => (
                   <div key={index} className="flex items-start gap-4 p-3 rounded-xl bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors">
                     <div className={clsx(
                       "p-2 rounded-lg",
                       log.decision === 'Granted' ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                     )}>
                       <MdHistory size={20} />
                     </div>
                     <div className="flex-1">
                       <div className="flex justify-between">
                         <p className="text-sm font-bold text-gray-800">{log.resource_id}</p>
                         <span className={clsx(
                           "text-xs font-bold px-2 py-0.5 rounded-full",
                           log.decision === 'Granted' ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"
                         )}>
                           {log.decision}
                         </span>
                       </div>
                       <p className="text-xs text-gray-500 mt-1">{log.reason}</p>
                       <div className="flex justify-between items-center mt-2">
                         <span className="text-[10px] text-gray-400 font-mono">#{log.log_id.split('-')[0]}</span>
                         <span className="text-[10px] text-gray-400">{new Date(log.timestamp).toLocaleString()}</span>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
             ) : (
               <div className="h-64 w-full flex items-center justify-center text-gray-400 italic">
                 No access history found for this vehicle.
               </div>
             )}
           </div>
        </ChartCard>
        
        <div className="bg-gradient-to-br from-gray-900 to-indigo-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-lg font-bold mb-2">Quantum Trust Score</h3>
            <p className="text-white text-opacity-70 text-sm mb-6">Your real-time reliability rating in the IoV network.</p>
            <div className="flex items-center gap-4">
              <div className="text-5xl font-black">{trust.trust_score.toFixed(3)}</div>
              <div className={clsx(
                "px-3 py-1 bg-opacity-20 rounded-full text-xs font-bold border border-opacity-30",
                trust.trust_score > 0.8 ? "bg-green-500 text-green-400 border-green-500" :
                trust.trust_score > 0.5 ? "bg-yellow-500 text-yellow-400 border-yellow-500" :
                "bg-red-500 text-red-400 border-red-500"
              )}>
                {trust.classification.toUpperCase()}
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <MdSecurity size={150} />
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Profile & Vehicle Details"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input 
                type="text" 
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Car Make</label>
              <input 
                type="text" 
                name="car_make"
                value={formData.car_make}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                placeholder="Tesla"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Car Model</label>
              <input 
                type="text" 
                name="car_model"
                value={formData.car_model}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                placeholder="Model S"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Car Year</label>
              <input 
                type="number" 
                name="car_year"
                value={formData.car_year}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                placeholder="2024"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">License Plate</label>
              <input 
                type="text" 
                name="license_plate"
                value={formData.license_plate}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                placeholder="ABC-123"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Traveling KMS</label>
              <input 
                type="number" 
                name="total_distance_km"
                value={formData.total_distance_km}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Node ID (IoV Link)</label>
              <input 
                type="text" 
                name="node_id"
                value={formData.node_id}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                placeholder="V-1000"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button 
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-md shadow-blue-200 transition-all"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UserPortal;
