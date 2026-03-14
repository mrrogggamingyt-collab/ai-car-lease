import { useNavigate } from 'react-router-dom';
import { Car, FileText, MessageSquare, Search, Shield, TrendingUp } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Car className="h-8 w-8 text-blue-400" />
              <span className="text-2xl font-bold">NIKITHA NAIR</span>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors"
              data-testid="get-started-btn"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          AI-Powered Car Lease Contract
          <br />
          <span className="text-blue-400">Review & Negotiation</span>
        </h1>
        <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto">
          Get transparency, fairness scores, and expert negotiation guidance for your car lease or loan contracts.
        </p>
        <button
          onClick={() => navigate('/upload')}
          className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-lg font-semibold transition-colors"
          data-testid="upload-contract-btn"
        >
          Upload Your Contract
        </button>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700" data-testid="feature-contract-review">
            <FileText className="h-12 w-12 text-blue-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Contract Review</h3>
            <p className="text-slate-300">
              AI-powered extraction of key terms, APR, mileage limits, penalties, and more.
            </p>
          </div>

          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700" data-testid="feature-fairness-score">
            <Shield className="h-12 w-12 text-green-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Fairness Score</h3>
            <p className="text-slate-300">
              Get an instant fairness score and identify red flags in your contract.
            </p>
          </div>

          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700" data-testid="feature-vin-lookup">
            <Search className="h-12 w-12 text-yellow-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">VIN Lookup</h3>
            <p className="text-slate-300">
              Verify vehicle details, recall history, and registration information.
            </p>
          </div>

          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700" data-testid="feature-price-estimation">
            <TrendingUp className="h-12 w-12 text-purple-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Price Estimation</h3>
            <p className="text-slate-300">
              Get fair market value estimates to support your negotiation.
            </p>
          </div>

          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700" data-testid="feature-negotiation-assistant">
            <MessageSquare className="h-12 w-12 text-pink-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Negotiation Assistant</h3>
            <p className="text-slate-300">
              AI chatbot helps you ask the right questions and negotiate better terms.
            </p>
          </div>

          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700" data-testid="feature-comparison">
            <Car className="h-12 w-12 text-cyan-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Compare Offers</h3>
            <p className="text-slate-300">
              Side-by-side comparison of multiple contracts and offers.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              1
            </div>
            <h3 className="text-xl font-semibold mb-2">Upload Contract</h3>
            <p className="text-slate-300">Upload your car lease or loan contract PDF.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              2
            </div>
            <h3 className="text-xl font-semibold mb-2">AI Analysis</h3>
            <p className="text-slate-300">Our AI extracts key terms and calculates fairness scores.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              3
            </div>
            <h3 className="text-xl font-semibold mb-2">Negotiate Better</h3>
            <p className="text-slate-300">Get insights and guidance to negotiate better terms.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-12">
          <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-8">Upload your contract and get instant insights.</p>
          <button
            onClick={() => navigate('/upload')}
            className="px-8 py-4 bg-white text-blue-600 hover:bg-slate-100 rounded-lg text-lg font-semibold transition-colors"
            data-testid="cta-upload-btn"
          >
            Upload Contract Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 mt-16">
        <div className="container mx-auto px-4 py-8 text-center text-slate-400">
          <p>&copy; 2024 NIKITHA NAIR. AI-powered car lease contract assistant.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;