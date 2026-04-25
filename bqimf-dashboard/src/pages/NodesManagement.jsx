import React, { useState, useEffect, useMemo } from 'react';
import DataTable from '../components/ui/DataTable';
import StatusBadge from '../components/ui/StatusBadge';
import Modal from '../components/ui/Modal';
import Loader from '../components/ui/Loader';
import { MdFilterList, MdVisibility } from 'react-icons/md';
import { nodesService } from '../services/nodesService';
import { useToast } from '../context/ToastContext';

const NodesManagement = () => {
  const [selectedNode, setSelectedNode] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterType, setFilterType] = useState('All');
  const [nodes, setNodes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchNodes = async () => {
      try {
        const data = await nodesService.getNodes();
        setNodes(data);
      } catch (err) {
        addToast('Failed to load nodes from server.', 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchNodes();
  }, [addToast]);

  const filteredNodes = useMemo(() => {
    return filterType === 'All' ? nodes : nodes.filter(n => n.type === filterType);
  }, [nodes, filterType]);

  const columns = useMemo(() => [
    { header: 'Node ID', accessor: 'node_id', render: (val) => <span className="font-medium text-gray-900">{val}</span> },
    { header: 'Type', accessor: 'type' },
    { header: 'Latency (ms)', accessor: 'latency' },
    { header: 'Reliability', accessor: 'reliability' },
    { header: 'Behavior', accessor: 'behavior_score' },
    { header: 'Trust Score', accessor: 'trust_score', render: (val) => <span className="font-semibold text-blue-600">{val}</span> },
    { header: 'Label', accessor: 'label', render: (val) => <StatusBadge status={val} /> },
    { header: 'Status', accessor: 'status', render: (val) => <StatusBadge status={val} /> },
    { 
      header: 'Actions', 
      accessor: 'node_id', 
      render: (_, row) => (
        <button 
          onClick={() => { setSelectedNode(row); setIsModalOpen(true); }}
          className="text-gray-400 hover:text-blue-600 p-1.5 rounded-md hover:bg-blue-50 transition-colors"
          title="View Details"
        >
          <MdVisibility size={20} />
        </button>
      )
    },
  ], []);

  if (isLoading) return <Loader fullScreen={false} />;

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nodes Management</h1>
          <p className="text-gray-500 text-sm mt-1">Monitor and manage IoV network participants</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg p-1 shadow-sm">
          <MdFilterList className="text-gray-400 ml-2" />
          <select 
            className="border-none bg-transparent text-sm focus:ring-0 text-gray-700 py-1.5 pr-8 pl-2"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="Vehicle">Vehicle List</option>
            <option value="RSU">RSUs</option>
            <option value="Edge Server">Edge Servers</option>
          </select>
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={filteredNodes} 
        searchable={true} 
        pagination={true} 
        itemsPerPage={10} 
      />

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={`Node Details: ${selectedNode?.node_id}`}
      >
        {selectedNode && (
          <div className="space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
                  {selectedNode.type.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{selectedNode.type}</h4>
                  <p className="text-sm text-gray-500">Connected since: 2 hours ago</p>
                </div>
              </div>
              <StatusBadge status={selectedNode.status} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Trust Score</p>
                <p className="text-2xl font-bold text-blue-600">{selectedNode.trust_score}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Latency</p>
                <p className="text-2xl font-bold text-gray-900">{selectedNode.latency} <span className="text-sm text-gray-500 font-normal">ms</span></p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Reliability</p>
                <p className="text-lg font-bold text-gray-700">{selectedNode.reliability}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Behavior</p>
                <p className="text-lg font-bold text-gray-700">{selectedNode.behavior_score}</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              {selectedNode.status !== 'Malicious' && (
                <button className="px-4 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 font-medium rounded-lg transition-colors text-sm">
                  Revoke Trust
                </button>
              )}
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium rounded-lg transition-colors text-sm">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default NodesManagement;
