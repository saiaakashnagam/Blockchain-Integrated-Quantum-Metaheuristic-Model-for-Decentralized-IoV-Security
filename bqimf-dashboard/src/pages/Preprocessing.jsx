import React, { useState, useCallback } from 'react';
import DataTable from '../components/ui/DataTable';
import { useToast } from '../context/ToastContext';
import { MdSettingsSuggest, MdCheckCircle, MdMemory } from 'react-icons/md';
import { preprocessingService } from '../services/preprocessingService';

const Preprocessing = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const { addToast } = useToast();

  const rawData = [
    { id: '1', Pkt_Length: '1024', Pkt_Type: 'TCP', Speed: 'null', Status: 'Normal' },
    { id: '2', Pkt_Length: '512', Pkt_Type: 'UDP', Speed: '65', Status: 'Malicious' },
    { id: '3', Pkt_Length: '2048', Pkt_Type: 'TCP', Speed: '120.5', Status: 'Normal' },
    { id: '4', Pkt_Length: 'null', Pkt_Type: 'ICMP', Speed: '45', Status: 'Normal' },
    { id: '5', Pkt_Length: '85', Pkt_Type: 'UDP', Speed: '-10', Status: 'Malicious' },
  ];

  const processedData = [
    { id: '1', Pkt_Length: '0.45', Pkt_Type: '0', Speed: '0.55', Status: '0' },
    { id: '2', Pkt_Length: '0.22', Pkt_Type: '1', Speed: '0.65', Status: '1' },
    { id: '3', Pkt_Length: '0.95', Pkt_Type: '0', Speed: '0.90', Status: '0' },
    { id: '4', Pkt_Length: '0.33', Pkt_Type: '2', Speed: '0.45', Status: '0' },
    { id: '5', Pkt_Length: '0.05', Pkt_Type: '1', Speed: '0.00', Status: '1' },
  ];

  const columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'Pkt Length', accessor: 'Pkt_Length' },
    { header: 'Protocol Type', accessor: 'Pkt_Type' },
    { header: 'Speed', accessor: 'Speed' },
    { header: 'Class Status', accessor: 'Status' },
  ];

  const handlePreprocessing = useCallback(async () => {
    setIsProcessing(true);
    addToast('Starting data preprocessing pipeline...', 'info');

    try {
      const response = await preprocessingService.run();
      if (response.success) {
        setResults(response);
        addToast('Data successfully normalized and cleaned!', 'success');
      }
    } catch (err) {
      addToast('Failed to run preprocessing pipeline.', 'error');
    } finally {
      setIsProcessing(false);
    }
  }, [addToast]);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Preprocessing</h1>
          <p className="text-gray-500 text-sm mt-1">Clean, encode, and normalize dataset features for ML models</p>
        </div>
        
        <button 
          onClick={handlePreprocessing}
          disabled={isProcessing}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-75"
        >
          {isProcessing ? (
            <>
              <MdMemory className="animate-spin" size={20} />
              Processing...
            </>
          ) : (
            <>
              <MdSettingsSuggest size={20} />
              Run Preprocessing Pipeline
            </>
          )}
        </button>
      </div>

      {results && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4">
          <div className="bg-white p-6 rounded-xl border border-gray-200 flex items-start gap-4 shadow-sm">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
              <MdCheckCircle size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Missing Values</p>
              <h4 className="text-xl font-bold text-gray-900 mt-1">{(results.missing_handled ?? 0).toLocaleString()} Handled</h4>
              <p className="text-xs text-gray-400 mt-1">Imputed using median/mode</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 flex items-start gap-4 shadow-sm">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg shrink-0">
              <MdCheckCircle size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Normalization</p>
              <h4 className="text-xl font-bold text-gray-900 mt-1">
                {results.normalized_columns ? `${results.normalized_columns.length} Columns` : 'Min-Max Scale'}
              </h4>
              <p className="text-xs text-gray-400 mt-1">Applied to numerical features</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 flex items-start gap-4 shadow-sm">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
              <MdCheckCircle size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Outliers Treated</p>
              <h4 className="text-xl font-bold text-gray-900 mt-1">{(results.outliers_treated ?? 0).toLocaleString()} Handled</h4>
              <p className="text-xs text-gray-400 mt-1">Clipped using IQR method</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h3 className="font-bold text-gray-800">Raw Dataset (Preview)</h3>
            <span className="text-xs font-semibold text-gray-500 bg-gray-200 px-2 py-1 rounded-md">Before</span>
          </div>
          <div className="p-6">
            <DataTable columns={columns} data={rawData} searchable={false} pagination={false} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
          {!results && !isProcessing && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center">
              <MdSettingsSuggest size={48} className="text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">Run preprocessing to view results</p>
            </div>
          )}
          {isProcessing && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600 mb-4"></div>
              <p className="text-blue-600 font-medium animate-pulse">Transforming data...</p>
            </div>
          )}
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-blue-50/30">
            <h3 className="font-bold text-gray-800">Processed Dataset (Preview)</h3>
            <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-1 rounded-md">After</span>
          </div>
          <div className="p-6">
            <DataTable columns={columns} data={processedData} searchable={false} pagination={false} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Preprocessing;
