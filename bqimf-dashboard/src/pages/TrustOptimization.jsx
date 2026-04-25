import React, { useState, useCallback, useMemo } from 'react';
import { MdSettingsSuggest, MdCheckCircle, MdAnalytics } from 'react-icons/md';
import { useToast } from '../context/ToastContext';
import DataTable from '../components/ui/DataTable';
import StatusBadge from '../components/ui/StatusBadge';
import { trustService } from '../services/trustService';

const TrustOptimization = () => {
  const { addToast } = useToast();
  const [isRunning, setIsRunning] = useState(false);
  
  const [hyperparams, setHyperparams] = useState({
    population: 100,
    generations: 50,
    tunnelingProb: 0.15,
    learningRate: 0.01,
    threshold: 0.85
  });

  const [optimizedWeights, setOptimizedWeights] = useState(null);

  const trustScores = useMemo(() => [
    { node_id: 'V-001', expected_trust: 0.95, qito_trust: 0.96, deviation: '+0.01', classification: 'Trusted' },
    { node_id: 'V-002', expected_trust: 0.60, qito_trust: 0.68, deviation: '+0.08', classification: 'Suspicious' },
    { node_id: 'R-105', expected_trust: 0.98, qito_trust: 0.99, deviation: '+0.01', classification: 'Trusted' },
    { node_id: 'V-088', expected_trust: 0.40, qito_trust: 0.34, deviation: '-0.06', classification: 'Malicious' },
    { node_id: 'E-031', expected_trust: 0.96, qito_trust: 0.97, deviation: '+0.01', classification: 'Trusted' },
  ], []);

  const columns = useMemo(() => [
    { header: 'Node ID', accessor: 'node_id', render: (val) => <span className="font-semibold text-gray-900">{val}</span> },
    { header: 'Expected Trust', accessor: 'expected_trust' },
    { header: 'QITO Trust Score', accessor: 'qito_trust', render: (val) => <span className="font-bold text-blue-600">{val}</span> },
    { header: 'Deviation', accessor: 'deviation', render: (val) => (
      <span className={val.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}>{val}</span>
    )},
    { header: 'Classification', accessor: 'classification', render: (val) => <StatusBadge status={val} /> },
  ], []);

  const handleRunQITO = useCallback(async (e) => {
    e.preventDefault();
    setIsRunning(true);
    setOptimizedWeights(null);
    
    addToast('Initializing Quantum-Inspired Tunneling Optimization...', 'info');

    try {
      const response = await trustService.optimize(hyperparams);
      if (response.success) {
        setOptimizedWeights(response.weights);
        addToast('QITO optimization completed successfully!', 'success');
      }
    } catch (err) {
      addToast('Trust computation failed.', 'error');
    } finally {
      setIsRunning(false);
    }
  }, [hyperparams, addToast]);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Trust Optimization (QITO)</h1>
        <p className="text-gray-500 text-sm mt-1">Configure and run the Quantum-Inspired Metaheuristic algorithm</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Form */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h3 className="font-bold text-gray-800">Hyperparameters</h3>
          </div>
          <form className="p-6 space-y-4" onSubmit={handleRunQITO}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Population Size</label>
              <input type="number" value={hyperparams.population} onChange={e => setHyperparams({...hyperparams, population: e.target.value})} className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Generations</label>
              <input type="number" value={hyperparams.generations} onChange={e => setHyperparams({...hyperparams, generations: e.target.value})} className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tunneling Probability (P_t)</label>
              <input type="number" step="0.01" value={hyperparams.tunnelingProb} onChange={e => setHyperparams({...hyperparams, tunnelingProb: e.target.value})} className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Learning Rate (α)</label>
              <input type="number" step="0.01" value={hyperparams.learningRate} onChange={e => setHyperparams({...hyperparams, learningRate: e.target.value})} className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trust Threshold</label>
              <input type="number" step="0.01" value={hyperparams.threshold} onChange={e => setHyperparams({...hyperparams, threshold: e.target.value})} className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2" />
            </div>
            
            <button 
              type="submit"
              disabled={isRunning}
              className="w-full mt-6 flex justify-center items-center gap-2 px-4 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-sm disabled:opacity-75 transition-colors"
            >
              {isRunning ? (
                <><MdSettingsSuggest className="animate-spin" size={20} /> Optimization Running...</>
              ) : (
                <><MdAnalytics size={20} /> Run QITO</>
              )}
            </button>
          </form>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-2 space-y-6 relative">
          {!optimizedWeights && !isRunning && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300">
              <MdSettingsSuggest size={48} className="text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">Run optimization to view converged weights and trust scores</p>
            </div>
          )}
          
          {isRunning && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-xl">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-100 border-t-blue-600 mb-4"></div>
              <p className="text-blue-600 font-medium animate-pulse">Running metaheuristic generations...</p>
            </div>
          )}

          {/* Optimized Weights */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                <MdCheckCircle size={20} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Converged Global Optimal Weights</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Pkt Interval</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{optimizedWeights?.w_packet.toFixed(2) || '0.00'}</p>
              </div>
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">Latency</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{optimizedWeights?.w_latency.toFixed(2) || '0.00'}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide">Reliability</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{optimizedWeights?.w_reliability.toFixed(2) || '0.00'}</p>
              </div>
              <div className="bg-sky-50 p-4 rounded-xl border border-sky-100">
                <p className="text-xs font-semibold text-sky-600 uppercase tracking-wide">Energy</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{optimizedWeights?.w_energy.toFixed(2) || '0.00'}</p>
              </div>
            </div>
          </div>

          {/* Trust Scores Data Table */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Re-evaluated Trust Scores</h3>
            <DataTable columns={columns} data={trustScores} pagination={false} searchable={false} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrustOptimization;
