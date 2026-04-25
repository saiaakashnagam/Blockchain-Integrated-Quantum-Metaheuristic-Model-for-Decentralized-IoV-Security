import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { MdAddCircle, MdPrivacyTip, MdVpnKey } from 'react-icons/md';
import { useToast } from '../context/ToastContext';
import DataTable from '../components/ui/DataTable';
import StatusBadge from '../components/ui/StatusBadge';
import { privacyService } from '../services/privacyService';
import Loader from '../components/ui/Loader';

const PrivacyAgreement = () => {
  const { addToast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  
  const [formData, setFormData] = useState({
    requester: '',
    resourceId: '',
    sensitivity: 'Medium',
    urgency: 'Normal',
    consentLevel: 'Explicit'
  });

  const [agreements, setAgreements] = useState([]);
  const [generatedResult, setGeneratedResult] = useState(null);

  useEffect(() => {
    const fetchAgreements = async () => {
      try {
        const data = await privacyService.getAgreements();
        setAgreements(data);
      } catch (err) {
        addToast('Failed to load agreement history.', 'error');
      } finally {
        setIsLoadingHistory(false);
      }
    };
    fetchAgreements();
  }, [addToast]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedResult(null);

    try {
      const result = await privacyService.createAgreement(formData);
      setGeneratedResult(result);

      if (result.accessLevel === 'Granted') {
        const newId = `PA-${Math.floor(8000 + Math.random() * 999)}`;
        setAgreements(prev => [{
          id: newId,
          requester: formData.requester,
          resource: formData.resourceId,
          sensitivity: formData.sensitivity,
          access: result.accessLevel,
          expiry: result.expiry
        }, ...prev]);
        addToast('Privacy agreement generated and stored on blockchain.', 'success');
      } else {
        addToast('Privacy agreement denied based on policy.', 'error');
      }
    } catch (err) {
      addToast('Error generating agreement contract.', 'error');
    } finally {
      setIsGenerating(false);
    }
  }, [formData, addToast]);

  const columns = useMemo(() => [
    { header: 'Agreement ID', accessor: 'id', render: (val) => <span className="font-mono text-sm">{val}</span> },
    { header: 'Requester Node', accessor: 'requester' },
    { header: 'Resource ID', accessor: 'resource' },
    { header: 'Sensitivity', accessor: 'sensitivity' },
    { header: 'Access Status', accessor: 'access', render: (val) => <StatusBadge status={val} /> },
    { header: 'Expiry', accessor: 'expiry' },
  ], []);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Privacy Agreement Management</h1>
        <p className="text-gray-500 text-sm mt-1">Generate and monitor smart contract privacy agreements between entities</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
            <MdAddCircle className="text-blue-600" size={20} />
            <h3 className="font-bold text-gray-800">Create New Agreement</h3>
          </div>
          <form className="p-6 space-y-4 flex-1" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Requester Node ID</label>
                <input required placeholder="e.g. V-1024" type="text" value={formData.requester} onChange={e => setFormData({...formData, requester: e.target.value})} className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Resource ID</label>
                <input required placeholder="e.g. Traffic_Cam_01" type="text" value={formData.resourceId} onChange={e => setFormData({...formData, resourceId: e.target.value})} className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 text-gray-900" />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data Sensitivity</label>
                <select value={formData.sensitivity} onChange={e => setFormData({...formData, sensitivity: e.target.value})} className="block w-full rounded-md border border-gray-300 shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white">
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Urgency</label>
                <select value={formData.urgency} onChange={e => setFormData({...formData, urgency: e.target.value})} className="block w-full rounded-md border border-gray-300 shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white">
                  <option>Low</option>
                  <option>Normal</option>
                  <option>High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Consent Level</label>
                <select value={formData.consentLevel} onChange={e => setFormData({...formData, consentLevel: e.target.value})} className="block w-full rounded-md border border-gray-300 shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white">
                  <option>Implicit</option>
                  <option>Explicit</option>
                  <option>Delegated</option>
                </select>
              </div>
            </div>

            <div className="pt-4 mt-auto">
              <button 
                type="submit"
                disabled={isGenerating}
                className="w-full flex justify-center items-center gap-2 px-4 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-sm disabled:opacity-75 transition-colors"
              >
                {isGenerating ? 'Generating Contract...' : 'Generate Privacy Agreement'}
              </button>
            </div>
          </form>
        </div>

        {/* Generated Result */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
            <MdPrivacyTip className="text-emerald-500" size={20} />
            <h3 className="font-bold text-gray-800">Generated Contract Result</h3>
          </div>
          <div className="p-6 h-[270px] relative">
            {!generatedResult && !isGenerating && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                <MdPrivacyTip size={48} className="mb-2 opacity-50" />
                <p>Submit form to evaluate policy</p>
              </div>
            )}
            {isGenerating && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-10">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-blue-600 mb-2"></div>
                <p className="text-blue-600 font-medium">Evaluating rules...</p>
              </div>
            )}
            {generatedResult && (
              <div className="space-y-4 animate-in slide-in-from-right-4">
                <div className="flex justify-between items-center p-4 rounded-xl border border-gray-100 bg-gray-50">
                  <span className="text-sm font-bold text-gray-700 uppercase">Access Decision</span>
                  <StatusBadge status={generatedResult.accessLevel} />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-gray-100 bg-emerald-50/50">
                    <p className="text-xs text-emerald-700 font-semibold mb-1 uppercase">Required Encryption</p>
                    <div className="flex items-center gap-2">
                      <MdVpnKey className="text-emerald-500" />
                      <span className="font-bold text-gray-900">{generatedResult.encryptionStrength}</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-gray-100 bg-blue-50/50">
                    <p className="text-xs text-blue-700 font-semibold mb-1 uppercase">Valid Duration</p>
                    <p className="font-bold text-gray-900">{generatedResult.expiry}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-gray-100 bg-amber-50/50">
                  <p className="text-xs text-amber-700 font-semibold mb-1 uppercase">Smart Contract Conditions</p>
                  <p className="font-medium text-gray-800">{generatedResult.conditions}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pt-4">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Active Agreements</h3>
        {isLoadingHistory ? <Loader /> : <DataTable columns={columns} data={agreements} />}
      </div>
    </div>
  );
};

export default PrivacyAgreement;
