import React, { useState, useCallback } from 'react';
import { MdVerifiedUser, MdErrorOutline, MdLockOutline } from 'react-icons/md';
import { useToast } from '../context/ToastContext';
import { accessService } from '../services/accessService';

const AccessControl = () => {
  const { addToast } = useToast();
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState(null);
  
  const [formData, setFormData] = useState({
    requester: '',
    target: '',
    sensitivity: 'Low',
    consent: 'Granted'
  });

  const handleCheckAccess = useCallback(async (e) => {
    e.preventDefault();
    setIsChecking(true);
    setResult(null);

    try {
      const decisionResult = await accessService.checkAccess(formData);
      setResult(decisionResult);

      if (decisionResult.decision === 'Granted') {
        addToast('Access successfully granted', 'success');
      } else {
        addToast('Access check resulted in denial', 'error');
      }
    } catch (err) {
      addToast('Error communicating with Access Control engine', 'error');
    } finally {
      setIsChecking(false);
    }
  }, [formData, addToast]);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8 pb-8 border-b border-gray-200">
          <div className="mx-auto w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4 transform rotate-12 shadow-sm">
            <MdLockOutline size={32} />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Access Control Simulation</h1>
          <p className="text-gray-500 mt-2 max-w-2xl mx-auto">
            Test the BQIMF access control mechanism. Input node details and resource requirements to simulate whether access is granted or denied by the smart contract.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Form */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Simulation Parameters</h3>
            <form className="space-y-5" onSubmit={handleCheckAccess}>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Requester Node ID (Subject)</label>
                <input required placeholder="E.g. V-1052 (type 'bad' to simulate bad actor)" type="text" value={formData.requester} onChange={e => setFormData({...formData, requester: e.target.value})} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-2.5 border" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Target Resource (Object)</label>
                <input required placeholder="E.g. RSU_Traffic_Log" type="text" value={formData.target} onChange={e => setFormData({...formData, target: e.target.value})} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-2.5 border" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Sensitivity</label>
                  <select value={formData.sensitivity} onChange={e => setFormData({...formData, sensitivity: e.target.value})} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-3 border bg-white">
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Consent Status</label>
                  <select value={formData.consent} onChange={e => setFormData({...formData, consent: e.target.value})} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-3 border bg-white">
                    <option>Granted</option>
                    <option>Denied</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isChecking}
                className="w-full relative mt-4 inline-flex items-center justify-center px-8 py-3.5 text-base font-bold text-white transition-all bg-gray-900 border border-transparent rounded-xl hover:bg-gray-800 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 disabled:opacity-75"
              >
                {isChecking ? 'Evaluating Trust Model...' : 'Check Access Validity'}
              </button>
            </form>
          </div>

          {/* Results Card */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Evaluation Output</h3>
            
            {!result && !isChecking && (
              <div className="h-48 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                <p className="text-gray-400 font-medium">Ready for simulation</p>
              </div>
            )}

            {isChecking && (
              <div className="h-48 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-gray-900 mb-3"></div>
                <p className="text-gray-500 font-medium tracking-wide">Querying Smart Contract...</p>
              </div>
            )}

            {result && (
              <div className="space-y-6 animate-in zoom-in-95 duration-200">
                <div className={`p-6 rounded-xl border flex flex-col items-center text-center ${result.decision === 'Granted' ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
                  {result.decision === 'Granted' ? (
                    <MdVerifiedUser size={48} className="text-emerald-500 mb-2" />
                  ) : (
                    <MdErrorOutline size={48} className="text-rose-500 mb-2" />
                  )}
                  <h2 className={`text-2xl font-black uppercase tracking-widest ${result.decision === 'Granted' ? 'text-emerald-700' : 'text-rose-700'}`}>
                    Access {result.decision}
                  </h2>
                  <p className={`mt-2 font-medium ${result.decision === 'Granted' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {result.reason}
                  </p>
                </div>

                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 mb-2">
                    <span className="text-sm font-semibold text-gray-500">Node Trust Score Evaluated:</span>
                    <span className={`font-bold ${parseFloat(result.trustScoreUsed) > 0.8 ? 'text-emerald-600' : 'text-rose-600'}`}>{result.trustScoreUsed}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 mb-2">
                    <span className="text-sm font-semibold text-gray-500">Access Policy Match:</span>
                    <span className="font-medium text-gray-900 font-mono text-sm">{result.policyUsed}</span>
                  </div>
                  <div className="pt-2">
                    <span className="block text-sm font-semibold text-gray-500 mb-1">Blockchain Transaction ID:</span>
                    <span className="block w-full text-xs text-gray-500 font-mono bg-white p-2 border border-gray-200 rounded text-wrap break-all">
                      {result.blockchainRef}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccessControl;
