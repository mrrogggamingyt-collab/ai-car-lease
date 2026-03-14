import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Upload, Search, MessageSquare, Home, ArrowLeft } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const navigate = useNavigate();
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContracts();
  }, []);

  const loadContracts = async () => {
    try {
      const response = await axios.get(`${API}/contracts`);
      setContracts(response.data.contracts || []);
    } catch (error) {
      console.error('Error loading contracts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getRedFlagBadge = (level) => {
    const colors = {
      none: 'bg-green-500/20 text-green-400',
      low: 'bg-yellow-500/20 text-yellow-400',
      medium: 'bg-orange-500/20 text-orange-400',
      high: 'bg-red-500/20 text-red-400'
    };
    return colors[level] || colors.none;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button onClick={() => navigate('/')} className="flex items-center space-x-2">
              <ArrowLeft className="h-5 w-5" />
              <span className="text-xl font-bold">NIKITHA NAIR</span>
            </button>
            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/upload')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center space-x-2"
                data-testid="upload-new-contract-btn"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Contract</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <button
            onClick={() => navigate('/upload')}
            className="bg-slate-800 hover:bg-slate-700 p-6 rounded-lg border border-slate-700 flex flex-col items-center space-y-2 transition-colors"
            data-testid="quick-action-upload"
          >
            <Upload className="h-8 w-8 text-blue-400" />
            <span className="font-semibold">Upload Contract</span>
          </button>
          
          <button
            onClick={() => navigate('/vin-lookup')}
            className="bg-slate-800 hover:bg-slate-700 p-6 rounded-lg border border-slate-700 flex flex-col items-center space-y-2 transition-colors"
            data-testid="quick-action-vin"
          >
            <Search className="h-8 w-8 text-yellow-400" />
            <span className="font-semibold">VIN Lookup</span>
          </button>
          
          <button
            onClick={() => navigate('/negotiate')}
            className="bg-slate-800 hover:bg-slate-700 p-6 rounded-lg border border-slate-700 flex flex-col items-center space-y-2 transition-colors"
            data-testid="quick-action-negotiate"
          >
            <MessageSquare className="h-8 w-8 text-green-400" />
            <span className="font-semibold">Negotiate</span>
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="bg-slate-800 hover:bg-slate-700 p-6 rounded-lg border border-slate-700 flex flex-col items-center space-y-2 transition-colors"
            data-testid="quick-action-home"
          >
            <Home className="h-8 w-8 text-purple-400" />
            <span className="font-semibold">Home</span>
          </button>
        </div>

        {/* Contracts List */}
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
          <h2 className="text-2xl font-bold mb-6">Your Contracts</h2>
          
          {loading ? (
            <div className="text-center py-12 text-slate-400">Loading contracts...</div>
          ) : contracts.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 mb-4">No contracts uploaded yet</p>
              <button
                onClick={() => navigate('/upload')}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg"
                data-testid="empty-state-upload-btn"
              >
                Upload Your First Contract
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {contracts.map((contract) => (
                <div
                  key={contract.id}
                  className="bg-slate-900 p-4 rounded-lg border border-slate-700 hover:border-slate-600 cursor-pointer transition-colors"
                  onClick={() => navigate(`/contract/${contract.id}`)}
                  data-testid={`contract-item-${contract.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <FileText className="h-5 w-5 text-blue-400" />
                        <span className="font-semibold">{contract.contract_type.toUpperCase()} Contract</span>
                        <span className={`px-2 py-1 rounded text-xs ${getRedFlagBadge(contract.red_flag_level)}`}>
                          {contract.red_flag_level.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400">
                        Created: {new Date(contract.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold mb-1">
                        <span className={getScoreColor(contract.fairness_score || 0)}>
                          {contract.fairness_score?.toFixed(0) || 'N/A'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">Fairness Score</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;