import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, FileText, AlertCircle, Loader, ArrowLeft } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ContractUpload = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setError(null);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${API}/contracts/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        navigate(`/contract/${response.data.contract_id}`);
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.detail || 'Failed to upload contract');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700">
        <div className="container mx-auto px-4 py-4">
          <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-2">
            <ArrowLeft className="h-5 w-5" />
            <span className="text-xl font-bold">Back to Dashboard</span>
          </button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Upload Your Contract</h1>
          <p className="text-slate-400">
            Upload your car lease or loan contract PDF for AI-powered analysis
          </p>
        </div>

        {/* Upload Area */}
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-8">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              dragActive
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-slate-600 hover:border-slate-500'
            }`}
            data-testid="upload-dropzone"
          >
            {file ? (
              <div className="space-y-4">
                <FileText className="h-16 w-16 text-green-400 mx-auto" />
                <div>
                  <p className="font-semibold text-lg">{file.name}</p>
                  <p className="text-slate-400 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <button
                  onClick={() => setFile(null)}
                  className="text-blue-400 hover:text-blue-300"
                  data-testid="change-file-btn"
                >
                  Change File
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <Upload className="h-16 w-16 text-slate-400 mx-auto" />
                <div>
                  <p className="text-lg font-semibold mb-2">Drop your PDF here</p>
                  <p className="text-slate-400 mb-4">or</p>
                  <label className="cursor-pointer">
                    <span className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg inline-block">
                      Browse Files
                    </span>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleFileChange}
                      className="hidden"
                      data-testid="file-input"
                    />
                  </label>
                </div>
                <p className="text-sm text-slate-500">Supported format: PDF (Max 10MB)</p>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-500/20 border border-red-500 rounded-lg flex items-center space-x-2 text-red-400" data-testid="error-message">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="w-full mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg font-semibold flex items-center justify-center space-x-2 transition-colors"
            data-testid="upload-submit-btn"
          >
            {uploading ? (
              <>
                <Loader className="h-5 w-5 animate-spin" />
                <span>Processing Contract...</span>
              </>
            ) : (
              <>
                <Upload className="h-5 w-5" />
                <span>Analyze Contract</span>
              </>
            )}
          </button>
        </div>

        {/* Info */}
        <div className="mt-8 bg-slate-800/50 border border-slate-700 rounded-lg p-6">
          <h3 className="font-semibold mb-3 flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-blue-400" />
            <span>What happens next?</span>
          </h3>
          <ul className="space-y-2 text-slate-300 text-sm">
            <li>• AI extracts key contract terms (APR, payments, mileage, etc.)</li>
            <li>• Calculates a fairness score and identifies red flags</li>
            <li>• Provides detailed analysis and negotiation recommendations</li>
            <li>• Usually takes 10-30 seconds to complete</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ContractUpload;