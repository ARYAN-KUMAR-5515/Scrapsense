 import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScanLine, ArrowRight, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { analyzeDevice, createRequest, getBrands, getModels } from '../api/apiService';
import ImageUploadZone from '../components/ui/ImageUploadZone';
import DamageScoreGauge from '../components/ui/DamageScoreGauge';
import PriceRangeCard from '../components/ui/PriceRangeCard';
import IMEIInput from '../components/ui/IMEIInput';

const STEPS = ['Upload & Analyse', 'Device Details', 'Confirm'];

const INDIAN_CITIES = [
  'mumbai','delhi','bangalore','hyderabad','ahmedabad','chennai',
  'kolkata','surat','pune','jaipur','lucknow','kanpur','nagpur',
  'indore','thane','bhopal','visakhapatnam','patna','vadodara',
  'ghaziabad','ludhiana','agra','nashik','faridabad','meerut',
];

export default function RequestCreatePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  // Step 0
  const [imageFile, setImageFile] = useState(null);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [analysing, setAnalysing] = useState(false);
  const [analysis, setAnalysis] = useState(null); // { damageScore, estimatedPrice, lower, upper, basePrice }

  // Step 1
  const [city, setCity] = useState('');
  const [imei, setImei] = useState('');
  const [workingCondition, setWorkingCondition] = useState("Fully working");
  const [powerStatus, setPowerStatus] = useState("Turns on");
  const [pincode, setPincode] = useState("");

  // Step 2
  const [submitting, setSubmitting] = useState(false);

  // Load brands on component mount
  useEffect(() => {
    getBrands().then(res => setBrands(res.data.brands));
  }, []);

  // Handle brand change and load models
  const handleBrandChange = async (e) => {
    const selectedBrand = e.target.value;
    setBrand(selectedBrand);
    setModel('');

    if (selectedBrand) {
      const res = await getModels(selectedBrand);
      setModels(res.data.models);
    } else {
      setModels([]);
    }
  };

  // ── Step 0: Analyse ──────────────────────────────────────────────────────────
  const handleAnalyse = async () => {
    if (!imageFile) return toast.error('Please upload a photo of the device.');
    if (!brand.trim() || !model.trim()) return toast.error('Enter the brand and model first.');
    setAnalysing(true);
    try {
      const fd = new FormData();
      fd.append('image', imageFile);
      fd.append('brand', brand.trim());
      fd.append('model', model.trim());
      const { data } = await analyzeDevice(fd);
      
      // Handle both dummy and real AI response formats
      const result = data.data || data.analysis;
      
      if (result) {
        // Convert dummy format to match real AI format
        const analysisData = result.damageLevel ? {
          damageScore: result.confidence ? Math.round(result.confidence * 100) : 50,
          estimatedPrice: result.estimatedValue,
          lower: Math.round(result.estimatedValue * 0.8),
          upper: Math.round(result.estimatedValue * 1.2),
          basePrice: result.estimatedValue,
          aiConfidence: result.confidence
        } : result;
        
        setAnalysis(analysisData);
        setStep(1);
      } else {
        throw new Error('Invalid analysis response format');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAnalysing(false);
    }
  };

  // ── Step 2: Submit ───────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!city) return toast.error('Select your city.');
    if (!imei || imei.length !== 15) return toast.error('Enter a valid 15-digit IMEI.');
    if (!pincode || pincode.length !== 6) return toast.error('Enter a valid 6-digit pincode.');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('image', imageFile);
      fd.append('brand', brand.trim());
      fd.append('model', model.trim());
      fd.append('city', city);
      fd.append('imei', imei);
      fd.append('workingCondition', workingCondition);
      fd.append('powerStatus', powerStatus);
      fd.append('pincode', pincode);
      const { data } = await createRequest(fd);
      toast.success('Request added to pool successfully!');
      navigate(`/requests/${data.request._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 max-w-md mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-lg font-bold text-gray-900">New Request</h1>
        <p className="text-sm text-gray-500">AI-powered damage assessment in seconds</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center gap-1 flex-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
              ${i < step ? 'bg-brand-600 text-white' : i === step ? 'bg-brand-600 text-white ring-4 ring-brand-100' : 'bg-gray-200 text-gray-400'}`}>
              {i < step ? <CheckCircle2 size={12} /> : i + 1}
            </div>
            <span className={`text-xs hidden sm:block ${i === step ? 'text-brand-600 font-medium' : 'text-gray-400'}`}>{label}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${i < step ? 'bg-brand-400' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      {/* ── STEP 0 ── */}
      {step === 0 && (
        <div className="space-y-4">
          <ImageUploadZone onFile={setImageFile} disabled={analysing} />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Brand</label>
              <select 
                className="input" 
                value={brand} 
                onChange={handleBrandChange}
                disabled={analysing}
              >
                <option value="">Select Brand</option>
                {brands.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Model</label>
              <select
                className="input"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                disabled={analysing || !brand}
              >
                <option value="">Select Model</option>
                {models.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <button className="btn-primary w-full" onClick={handleAnalyse} disabled={analysing || !imageFile}>
            {analysing ? (
              <><Loader2 size={15} className="animate-spin" /> Analysing Image…</>
            ) : (
              <><ScanLine size={15} /> Analyse Damage</>
            )}
          </button>

          {analysing && (
            <div className="text-center space-y-1">
              <p className="text-xs text-gray-500 animate-pulse">Running AI inference…</p>
              <p className="text-xs text-gray-400 animate-pulse">Calculating valuation…</p>
            </div>
          )}
        </div>
      )}

      {/* ── STEP 1 ── */}
      {step === 1 && analysis && (
        <div className="space-y-4">
          {/* Score + Price */}
          <div className="card flex flex-col items-center gap-4">
            <DamageScoreGauge score={analysis.damageScore} size="lg" />
            {analysis.aiConfidence && (
              <p className="text-xs text-gray-400">
                AI confidence: <strong>{Math.round(analysis.aiConfidence * 100)}%</strong>
              </p>
            )}
          </div>

          <PriceRangeCard
            estimatedPrice={analysis.estimatedPrice}
            lower={analysis.lower}
            upper={analysis.upper}
            basePrice={analysis.basePrice}
            damageScore={analysis.damageScore}
          />

          {/* City */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Your City</label>
            <select className="input" value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">— Select city —</option>
              {INDIAN_CITIES.map((c) => (
                <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>

          {/* Working Condition */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Working Condition</label>
            <select 
              className="input" 
              value={workingCondition} 
              onChange={(e) => setWorkingCondition(e.target.value)}
            >
              <option value="Fully working">Fully working</option>
              <option value="Partially working">Partially working</option>
              <option value="Not working">Not working</option>
            </select>
          </div>

          {/* Power Status */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Power Status</label>
            <select 
              className="input" 
              value={powerStatus} 
              onChange={(e) => setPowerStatus(e.target.value)}
            >
              <option value="Turns on">Turns on</option>
              <option value="Does not turn on">Does not turn on</option>
            </select>
          </div>

          {/* Pincode */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Pincode</label>
            <input
              type="text"
              className="input"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="Enter pincode"
              maxLength={6}
            />
          </div>

          {/* IMEI */}
          <IMEIInput value={imei} onChange={setImei} />

          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => setStep(0)}>
              <ArrowLeft size={14} /> Back
            </button>
            <button className="btn-primary flex-1" onClick={() => {
              if (!city) return toast.error('Select your city.');
              if (!imei || imei.length !== 15) return toast.error('Enter a valid 15-digit IMEI.');
              setStep(2);
            }}>
              Review <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 2 — Confirm ── */}
      {step === 2 && analysis && (
        <div className="space-y-4">
          <div className="card space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Request Summary</h3>
            {[
              ['Device', `${brand} ${model}`],
              ['City', city.charAt(0).toUpperCase() + city.slice(1)],
              ['IMEI', imei],
              ['Damage Score', `${analysis.damageScore} / 100`],
              ['Est. Price', `₹${analysis.estimatedPrice?.toLocaleString('en-IN')} (±20%)`],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-gray-500">{label}</span>
                <span className="font-medium text-gray-900 font-mono">{val}</span>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-400 text-center">
            After submission, the system will match you with collectors in <strong className="capitalize">{city}</strong>{' '}
            who accept devices scored <strong>{analysis.damageScore}/100</strong>.
          </p>

          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => setStep(1)} disabled={submitting}>
              <ArrowLeft size={14} /> Back
            </button>
            <button className="btn-primary flex-1" onClick={handleSubmit} disabled={submitting}>
              {submitting ? (
                <><Loader2 size={15} className="animate-spin" /> Submitting…</>
              ) : (
                <>Submit Request <ArrowRight size={14} /></>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
