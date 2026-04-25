import React, { useState, useRef, useCallback } from 'react';
import { MdCloudUpload, MdCheckCircle, MdInsertDriveFile } from 'react-icons/md';
import { useToast } from '../context/ToastContext';
import DataTable from '../components/ui/DataTable';
import { datasetService } from '../services/datasetService';

const DatasetUpload = () => {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewData, setPreviewData] = useState([]);
  const fileInputRef = useRef(null);
  const { addToast } = useToast();

  const handleFileChange = useCallback((e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        addToast('Please select a valid CSV file.', 'error');
        return;
      }
      setFile(selectedFile);
      
      // Simulate frontend CSV parse for preview
      setPreviewData([
        { id: '1', node_id: 'N-1001', type: 'Vehicle', speed: '45', direction: 'N', latency: '12ms' },
        { id: '2', node_id: 'N-1002', type: 'RSU', speed: '0', direction: 'None', latency: '2ms' },
        { id: '3', node_id: 'N-1003', type: 'Vehicle', speed: '60', direction: 'NE', latency: '15ms' },
        { id: '4', node_id: 'N-1004', type: 'Vehicle', speed: '30', direction: 'S', latency: '8ms' },
        { id: '5', node_id: 'N-1005', type: 'Edge', speed: '0', direction: 'None', latency: '5ms' },
      ]);
      addToast('File loaded. Preview available below.', 'info');
    }
  }, [addToast]);

  const handleUpload = useCallback(async () => {
    if (!file) return;
    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const result = await datasetService.upload(formData);
      
      if (result.success) {
        addToast(`Dataset uploaded successfully! (${result.count} rows generated)`, 'success');
        setFile(null);
        setPreviewData([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        addToast('Upload failed due to validation errors.', 'error');
      }
    } catch (err) {
      addToast('Network error during file upload.', 'error');
    } finally {
      setIsUploading(false);
    }
  }, [file, addToast]);

  const previewColumns = [
    { header: 'Row ID', accessor: 'id' },
    { header: 'Node ID', accessor: 'node_id' },
    { header: 'Type', accessor: 'type' },
    { header: 'Speed (km/h)', accessor: 'speed' },
    { header: 'Direction', accessor: 'direction' },
    { header: 'Latency', accessor: 'latency' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dataset Upload</h1>
        <p className="text-gray-500 text-sm mt-1">Upload raw IoV network traffic dataset (CSV)</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div 
          className={`border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center transition-colors ${
            file ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400 bg-gray-50 hover:bg-gray-100'
          }`}
        >
          <input
            type="file"
            accept=".csv"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />

          {!file ? (
            <>
              <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                <MdCloudUpload size={48} className="text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Drag and drop your dataset here</h3>
              <p className="text-sm text-gray-500 mb-6">Only .csv files are supported. Max file size: 50MB</p>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                Browse Files
              </button>
            </>
          ) : (
            <>
              <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                <MdInsertDriveFile size={48} className="text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{file.name}</h3>
              <p className="text-sm text-gray-500 mb-6">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => {
                    setFile(null);
                    setPreviewData([]);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  disabled={isUploading}
                  className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-75"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/20 border-t-white"></div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <MdCheckCircle size={20} />
                      Send to Backend
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {previewData.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-800">Dataset Preview</h2>
            <span className="text-sm font-medium text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
              Showing first {previewData.length} records
            </span>
          </div>
          
          <DataTable 
            columns={previewColumns} 
            data={previewData} 
            searchable={false} 
            pagination={false} 
          />
        </div>
      )}
    </div>
  );
};

export default DatasetUpload;
