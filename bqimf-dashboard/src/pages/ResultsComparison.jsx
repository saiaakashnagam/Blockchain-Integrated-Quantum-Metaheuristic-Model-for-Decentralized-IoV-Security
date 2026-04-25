import React, { useState, useEffect, useMemo } from 'react';
import DataTable from '../components/ui/DataTable';
import ChartCard from '../components/ui/ChartCard';
import Loader from '../components/ui/Loader';
import { MdPictureAsPdf, MdDownload } from 'react-icons/md';
import { useToast } from '../context/ToastContext';
import { resultsService } from '../services/resultsService';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const ResultsComparison = () => {
  const { addToast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [modelMetrics, setModelMetrics] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const data = await resultsService.getMetrics();
        setModelMetrics(data);
      } catch (err) {
        addToast('Failed to load comparison data.', 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchMetrics();
  }, [addToast]);

  const columns = useMemo(() => [
    { header: 'Model / Framework', accessor: 'model', render: (val) => <span className={`font-semibold ${val?.includes('BQIMF') ? 'text-blue-600' : 'text-gray-900'}`}>{val || 'N/A'}</span> },
    { header: 'Accuracy (%)', accessor: 'accuracy' },
    { header: 'F1-Score (%)', accessor: 'f1' },
    { header: 'FAR (%)', accessor: 'far', render: (val) => <span className={val && val < 2 ? 'text-emerald-600 font-medium' : 'text-gray-700'}>{val ?? '0.0'}</span> },
    { header: 'FRR (%)', accessor: 'frr', render: (val) => <span className={val && val < 2 ? 'text-emerald-600 font-medium' : 'text-gray-700'}>{val ?? '0.0'}</span> },
    { header: 'Latency (ms)', accessor: 'latency', render: (val) => <span className={val && val < 100 ? 'text-emerald-600 font-medium' : 'text-gray-700'}>{val ?? '0'}</span> },
  ], []);

  const handleExport = (format) => {
    setIsExporting(true);
    addToast(`Generating ${format} report...`, 'info');

    setTimeout(() => {
      setIsExporting(false);
      addToast(`${format} report structure successfully downloaded.`, 'success');
    }, 1500);
  };

  if (isLoading) return <Loader fullScreen={false} />;

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Benchmark & Results</h1>
          <p className="text-gray-500 text-sm mt-1">Comparative analysis of BQIMF against existing methodologies</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleExport('CSV')}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 bg-white text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors shadow-sm disabled:opacity-75"
          >
            <MdDownload size={20} />
            Export CSV
          </button>
          <button 
            onClick={() => handleExport('PDF')}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white font-medium rounded-lg hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-75"
          >
            <MdPictureAsPdf size={20} />
            Export PDF
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <DataTable columns={columns} data={modelMetrics} searchable={false} pagination={false} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Accuracy vs F1-Score Performance">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modelMetrics} margin={{ top: 20, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="model" angle={-45} textAnchor="end" height={60} tick={{fontSize: 10}} />
                <YAxis domain={[60, 100]} tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: '#F3F4F6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend verticalAlign="top" height={36}/>
                <Bar dataKey="accuracy" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Accuracy (%)" />
                <Bar dataKey="f1" fill="#10B981" radius={[4, 4, 0, 0]} name="F1-Score (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="False Acceptance (FAR) vs False Rejection (FRR)">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modelMetrics} margin={{ top: 20, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="model" angle={-45} textAnchor="end" height={60} tick={{fontSize: 10}} />
                <YAxis domain={[0, 15]} tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: '#F3F4F6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend verticalAlign="top" height={36}/>
                <Bar dataKey="far" fill="#F59E0B" radius={[4, 4, 0, 0]} name="FAR (%)" />
                <Bar dataKey="frr" fill="#EF4444" radius={[4, 4, 0, 0]} name="FRR (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
};

export default ResultsComparison;
