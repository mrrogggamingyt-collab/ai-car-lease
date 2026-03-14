import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, Car, AlertCircle, CheckCircle, ArrowLeft, Loader } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const VINLookup = () => {
  const navigate = useNavigate();
  const [vin, setVin] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleLookup = async () => {
    if (!vin || vin.length < 17) {
      setError('Please enter a valid 17-character VIN');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('vin', vin);
      
      const response = await axios.post(`${API}/vin/lookup`, formData);
      
      if (response.data.success) {
        setResult(response.data.data);
      } else {
        setError(response.data.error || 'VIN lookup failed');
      }
    } catch (err) {
      console.error('VIN lookup error:', err);
      setError(err.response?.data?.detail || 'Failed to lookup VIN');
    } finally {
      setLoading(false);
    }
  };

  const getKeyInfo = () => {
    if (!result) return [];
    
    const keys = [
      'Make', 'Model', 'Model Year', 'Manufacturer Name', 'Vehicle Type',
      'Body Class', 'Engine Number of Cylinders', 'Displacement (L)',
      'Fuel Type - Primary', 'Transmission Style', 'Drive Type'
    ];
    
    return keys.map(key => ({
      label: key,
      value: result[key] || 'N/A'
    })).filter(item => item.value !== 'N/A');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700">
        <div className="container mx-auto px-4 py-4">
          <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-2">
            <ArrowLeft className="h-5 w-5" />
            <span className="text-xl font-bold">VIN Lookup</span>
          </button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Car className="h-16 w-16 text-blue-400 mx-auto mb-4" />
          <h1 className="text-4xl font-bold mb-4">Vehicle VIN Lookup</h1>
          <p className="text-slate-400">
            Enter a 17-character VIN to get vehicle details, specifications, and recall information
          </p>
        </div>

        {/* Search Box */}
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-8 mb-8">
          <div className="flex space-x-4">
            <input
              type="text"
              value={vin}
              onChange={(e) => {
                setVin(e.target.value.toUpperCase());
                setError(null);
              }}
              placeholder="Enter VIN (17 characters)"
              maxLength="17"
              className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500 text-white"
              data-testid="vin-input"
            />
            <button
              onClick={handleLookup}
              disabled={loading || vin.length < 17}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg font-semibold flex items-center space-x-2 transition-colors"
              data-testid="vin-lookup-btn"
            >
              {loading ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  <span>Looking up...</span>
                </>
              ) : (
                <>
                  <Search className="h-5 w-5" />
                  <span>Lookup</span>
                </>
              )}
            </button>
          </div>
          
          {vin.length > 0 && vin.length < 17 && (
            <p className="text-sm text-yellow-400 mt-2">
              {17 - vin.length} more character{17 - vin.length !== 1 ? 's' : ''} needed
            </p>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 mb-8 flex items-center space-x-2 text-red-400" data-testid="vin-error-message">
            <AlertCircle className="h-5 w-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="bg-slate-800 rounded-lg border border-slate-700 p-8" data-testid="vin-results">
            <div className="flex items-center space-x-2 mb-6">
              <CheckCircle className="h-6 w-6 text-green-400" />
              <h2 className="text-2xl font-bold">Vehicle Information</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              {getKeyInfo().map((item, index) => (
                <div key={index} className="bg-slate-900 p-4 rounded-lg">
                  <p className="text-sm text-slate-400 mb-1">{item.label}</p>
                  <p className="font-semibold">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Recall Information */}
            <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500 rounded-lg">
              <h3 className="font-semibold mb-2 flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-blue-400" />
                <span>Recall Information</span>
              </h3>
              <p className="text-sm text-slate-300">
                For detailed recall history, visit{' '}
                <a
                  href="https://www.nhtsa.gov/recalls"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  NHTSA Recalls
                </a>
              </p>
            </div>
          </div>
        )}

        {/* Info Box */}
        {!result && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <h3 className="font-semibold mb-3">What is a VIN?</h3>
            <p className="text-slate-300 text-sm mb-4">
              A Vehicle Identification Number (VIN) is a unique 17-character code that identifies your vehicle.
              You can find it on:
            </p>
            <ul className="space-y-2 text-slate-300 text-sm">
              <li>• Dashboard near the windshield (driver's side)</li>
              <li>• Driver's side door jamb</li>
              <li>• Vehicle registration and insurance documents</li>
              <li>• Vehicle title</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default VINLookup;