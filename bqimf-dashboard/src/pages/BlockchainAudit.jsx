import React, { useState, useCallback, useMemo } from 'react';
import { MdOutlineSecurityUpdateGood, MdShield } from 'react-icons/md';
import { useToast } from '../context/ToastContext';
import DataTable from '../components/ui/DataTable';
import { blockchainService } from '../services/blockchainService';

const BlockchainAudit = () => {
  const { addToast } = useToast();
  const [isVerifying, setIsVerifying] = useState(false);
  const [chainValid, setChainValid] = useState(null); // null, true, false
  const [blocksVerified, setBlocksVerified] = useState(0);

  const auditLogs = useMemo(() => [
    { block_id: 1042, prev_hash: '0x3ea1...4f98', curr_hash: '0x8b2c...9d31', node_id: 'V-045', trust_score: '0.92', policy_id: 'P-10', timestamp: '2024-10-10 14:02:11' },
    { block_id: 1041, prev_hash: '0x9f1a...2b7c', curr_hash: '0x3ea1...4f98', node_id: 'V-1002', trust_score: '0.98', policy_id: 'P-04', timestamp: '2024-10-10 14:01:45' },
    { block_id: 1040, prev_hash: '0x5c4d...8a1f', curr_hash: '0x9f1a...2b7c', node_id: 'R-101', trust_score: '0.99', policy_id: 'P-02', timestamp: '2024-10-10 13:59:22' },
    { block_id: 1039, prev_hash: '0x1e3b...6c9d', curr_hash: '0x5c4d...8a1f', node_id: 'V-088', trust_score: '0.34', policy_id: 'P-00', timestamp: '2024-10-10 13:58:10' },
    { block_id: 1038, prev_hash: '0x0000...0000', curr_hash: '0x1e3b...6c9d', node_id: 'SYS-GEN', trust_score: '1.00', policy_id: 'GENESIS', timestamp: '2024-10-10 13:55:00' },
  ], []);

  const columns = useMemo(() => [
    { header: 'Block #', accessor: 'block_id', render: (val) => <span className="font-bold text-gray-900 border px-2 py-1 rounded bg-gray-50">{val}</span> },
    { header: 'Prev Hash', accessor: 'prev_hash', render: (val) => <span className="font-mono text-xs text-gray-500">{val}</span> },
    { header: 'Block Hash', accessor: 'curr_hash', render: (val) => <span className="font-mono text-xs text-blue-600 font-semibold bg-blue-50 px-2 py-1 rounded">{val}</span> },
    { header: 'Node', accessor: 'node_id', render: (val) => <span className="font-medium text-gray-700">{val}</span> },
    { header: 'Trust', accessor: 'trust_score' },
    { header: 'Policy', accessor: 'policy_id' },
    { header: 'Timestamp', accessor: 'timestamp', render: (val) => <span className="text-gray-500 text-xs">{val}</span> },
  ], []);

  const verifyBlockchain = useCallback(async () => {
    setIsVerifying(true);
    setChainValid(null);
    addToast('Initiating cryptographic verification of ledger...', 'info');

    try {
      const resp = await blockchainService.verifyChain();
      setChainValid(resp.valid);
      setBlocksVerified(resp.blocksVerified);
      if (resp.valid) {
        addToast('Blockchain integrity verified. No tampering detected.', 'success');
      } else {
        addToast('Blockchain integrity validation failed!', 'error');
      }
    } catch (err) {
      addToast('Error verifying blockchain.', 'error');
    } finally {
      setIsVerifying(false);
    }
  }, [addToast]);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blockchain Audit Ledger</h1>
          <p className="text-gray-500 text-sm mt-1">Immutable record of trust evaluations and access policies</p>
        </div>
        
        <button 
          onClick={verifyBlockchain}
          disabled={isVerifying}
          className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-75"
        >
          {isVerifying ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/20 border-t-white"></div>
              Verifying ledgers...
            </>
          ) : (
            <>
              <MdShield size={20} />
              Verify Chain Integrity
            </>
          )}
        </button>
      </div>

      {chainValid === true && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-4 animate-in zoom-in-95 duration-200">
          <MdOutlineSecurityUpdateGood size={28} className="text-emerald-500 mt-1" />
          <div>
            <h4 className="text-emerald-800 font-bold text-lg">Blockchain Integrity Verified</h4>
            <p className="text-emerald-600 text-sm mt-1">
              All {blocksVerified.toLocaleString()} blocks have been checked against their cryptographic hashes. The distributed ledger shows absolutely zero signs of tampering, maintaining 100% consensus across all validator nodes.
            </p>
          </div>
        </div>
      )}

      <div>
        <DataTable columns={columns} data={auditLogs} />
      </div>
    </div>
  );
};

export default BlockchainAudit;
