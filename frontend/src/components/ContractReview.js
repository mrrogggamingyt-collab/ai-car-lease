import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  FileText,
  DollarSign,
  Calendar,
  Gauge,
  AlertTriangle,
  CheckCircle,
  Shield,
  MessageSquare
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ContractReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contract, setContract] = useState(null);
  const [sla, setSla] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContract();
  }, [id]);

  const loadContract = async () => {
    try {
      const response = await axios.get(`${API}/contracts/${id}`);
      setContract(response.data.contract);
      setSla(response.data.sla);
    } catch (error) {
      console.error('Error loading contract:', error);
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

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  const getRedFlagBadge = (level) => {
    const configs = {
      none: { color: 'bg-green-500/20 text-green-400 border-green-500', icon: CheckCircle },
      low: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500', icon: AlertTriangle },
      medium: { color: 'bg-orange-500/20 text-orange-400 border-orange-500', icon: AlertTriangle },
      high: { color: 'bg-red-500/20 text-red-400 border-red-500', icon: AlertTriangle }
    };
    return configs[level] || configs.none;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading contract...</p>
        </div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <p className="text-xl mb-4">Contract not found</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const redFlagConfig = getRedFlagBadge(contract.red_flag_level);
  const RedFlagIcon = redFlagConfig.icon;

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-2">
              <ArrowLeft className="h-5 w-5" />
              <span className="text-xl font-bold">Contract Review</span>
            </button>
            <button
              onClick={() => navigate('/negotiate')}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg flex items-center space-x-2"
              data-testid="start-negotiation-btn"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Get Negotiation Help</span>
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Fairness Score */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg border border-slate-600 p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <Shield className="h-8 w-8 text-blue-400" />
                <h2 className="text-2xl font-bold">Contract Fairness Score</h2>
              </div>
              <p className="text-slate-300">Based on AI analysis of key contract terms</p>
            </div>
            <div className="text-center">
              <div className={`text-6xl font-bold ${getScoreColor(contract.fairness_score || 0)}`}>
                {contract.fairness_score?.toFixed(0) || 'N/A'}
              </div>
              <p className="text-slate-400 mt-2">{getScoreLabel(contract.fairness_score || 0)}</p>
            </div>
          </div>
        </div>

        {/* Red Flag Alert */}
        <div className={`border rounded-lg p-6 mb-8 ${redFlagConfig.color}`} data-testid="red-flag-indicator">
          <div className="flex items-center space-x-3">
            <RedFlagIcon className="h-6 w-6" />
            <div>
              <h3 className="font-semibold text-lg">Red Flag Level: {contract.red_flag_level.toUpperCase()}</h3>
              <p className="text-sm opacity-80">
                {contract.red_flag_level === 'none' && 'No significant issues found in this contract.'}
                {contract.red_flag_level === 'low' && 'Minor concerns detected. Review recommended.'}
                {contract.red_flag_level === 'medium' && 'Several concerns found. Careful review advised.'}
                {contract.red_flag_level === 'high' && 'Significant issues detected. Consider negotiation or alternative offers.'}
              </p>
            </div>
          </div>
        </div>

        {/* Contract Details */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Key Financial Terms */}
          <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-400" />
              <span>Financial Terms</span>
            </h3>
            <div className="space-y-3">
              {sla?.apr_percent && (
                <div className="flex justify-between" data-testid="apr-value">
                  <span className="text-slate-400">APR / Interest Rate:</span>
                  <span className="font-semibold">{sla.apr_percent}%</span>
                </div>
              )}
              {sla?.monthly_payment && (
                <div className="flex justify-between" data-testid="monthly-payment">
                  <span className="text-slate-400">Monthly Payment:</span>
                  <span className="font-semibold">${sla.monthly_payment.toFixed(2)}</span>
                </div>
              )}
              {sla?.down_payment && (
                <div className="flex justify-between" data-testid="down-payment">
                  <span className="text-slate-400">Down Payment:</span>
                  <span className="font-semibold">${sla.down_payment.toFixed(2)}</span>
                </div>
              )}
              {sla?.residual_value && (
                <div className="flex justify-between" data-testid="residual-value">
                  <span className="text-slate-400">Residual Value:</span>
                  <span className="font-semibold">${sla.residual_value.toFixed(2)}</span>
                </div>
              )}
              {sla?.purchase_option_price && (
                <div className="flex justify-between" data-testid="purchase-option">
                  <span className="text-slate-400">Purchase Option:</span>
                  <span className="font-semibold">${sla.purchase_option_price.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Lease Terms */}
          <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-blue-400" />
              <span>Contract Terms</span>
            </h3>
            <div className="space-y-3">
              {sla?.term_months && (
                <div className="flex justify-between" data-testid="term-months">
                  <span className="text-slate-400">Term Length:</span>
                  <span className="font-semibold">{sla.term_months} months</span>
                </div>
              )}
              {sla?.mileage_allowance_yr && (
                <div className="flex justify-between" data-testid="mileage-allowance">
                  <span className="text-slate-400">Annual Mileage:</span>
                  <span className="font-semibold">{sla.mileage_allowance_yr.toLocaleString()} miles</span>
                </div>
              )}
              {sla?.mileage_overage_fee && (
                <div className="flex justify-between" data-testid="overage-fee">
                  <span className="text-slate-400">Overage Fee:</span>
                  <span className="font-semibold">${sla.mileage_overage_fee}/mile</span>
                </div>
              )}
              {sla?.early_termination_fee && (
                <div className="flex justify-between" data-testid="termination-fee">
                  <span className="text-slate-400">Early Termination:</span>
                  <span className="font-semibold">${sla.early_termination_fee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">Contract Type:</span>
                <span className="font-semibold uppercase">{contract.contract_type}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Terms */}
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 mb-8">
          <h3 className="text-xl font-bold mb-4">Additional Terms</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {sla?.insurance_requirements && (
              <div>
                <h4 className="font-semibold text-slate-300 mb-2">Insurance Requirements</h4>
                <p className="text-slate-400 text-sm">{sla.insurance_requirements}</p>
              </div>
            )}
            {sla?.maintenance_resp && (
              <div>
                <h4 className="font-semibold text-slate-300 mb-2">Maintenance Responsibility</h4>
                <p className="text-slate-400 text-sm">{sla.maintenance_resp}</p>
              </div>
            )}
            {sla?.warranty_summary && (
              <div>
                <h4 className="font-semibold text-slate-300 mb-2">Warranty Summary</h4>
                <p className="text-slate-400 text-sm">{sla.warranty_summary}</p>
              </div>
            )}
            {sla?.late_fee_policy && (
              <div>
                <h4 className="font-semibold text-slate-300 mb-2">Late Fee Policy</h4>
                <p className="text-slate-400 text-sm">{sla.late_fee_policy}</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button
            onClick={() => navigate('/negotiate')}
            className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-semibold flex items-center justify-center space-x-2"
            data-testid="negotiate-terms-btn"
          >
            <MessageSquare className="h-5 w-5" />
            <span>Negotiate Terms</span>
          </button>
          <button
            onClick={() => navigate('/vin-lookup')}
            className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold flex items-center justify-center space-x-2"
            data-testid="check-vehicle-btn"
          >
            <Gauge className="h-5 w-5" />
            <span>Check Vehicle History</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContractReview;