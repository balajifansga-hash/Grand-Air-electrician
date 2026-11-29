import React, { useState } from 'react';
import { ElectricianProfile } from '../types';
import { Zap, User, Phone, CreditCard, MapPin, Sparkles, X, ShieldCheck } from 'lucide-react';

interface ElectricianOnboardingModalProps {
  initialProfile?: ElectricianProfile | null;
  onSave: (profile: ElectricianProfile) => void;
  onClose?: () => void;
  canClose?: boolean;
}

export const ElectricianOnboardingModal: React.FC<ElectricianOnboardingModalProps> = ({
  initialProfile,
  onSave,
  onClose,
  canClose = false
}) => {
  const [name, setName] = useState(initialProfile?.name || '');
  const [phone, setPhone] = useState(initialProfile?.phone || '');
  const [upiId, setUpiId] = useState(initialProfile?.upiId || '');
  const [city, setCity] = useState(initialProfile?.city || 'Karur');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !phone.trim() || !upiId.trim()) {
      setError('Please fill in your Name, Phone Number, and UPI ID.');
      return;
    }

    if (!upiId.includes('@')) {
      setError('Please enter a valid UPI ID (e.g. 9842012345@upi or name@okaxis).');
      return;
    }

    const profile: ElectricianProfile = {
      id: initialProfile?.id || `elec-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      upiId: upiId.trim(),
      city: city.trim() || 'Karur',
      registeredAt: initialProfile?.registeredAt || new Date().toISOString()
    };

    onSave(profile);
  };

  const handleFillDemo = () => {
    setName('Senthil Kumar (SK Electricals)');
    setPhone('9842187654');
    setUpiId('senthil.kumar@okhdfcbank');
    setCity('Karur');
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-900 space-y-6 my-6">
        {canClose && onClose && (
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Header Icon */}
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-600/25">
            <Zap className="w-6 h-6 text-white fill-white" />
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            className="text-[11px] font-bold text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Fill Demo Profile</span>
          </button>
        </div>

        {/* Title */}
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            {initialProfile ? 'Update Technician Profile' : 'Grand Air Technician Club'}
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            {initialProfile 
              ? 'Update your UPI payment ID to receive ₹50 instant cashback upon fan installation.' 
              : 'Register your technician details once. Every time you install and scan a Grand Air fan, ₹50 will be credited directly to your UPI account!'}
          </p>
        </div>

        {/* ₹50 Benefit Callout */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black flex items-center justify-center text-sm shadow-sm flex-shrink-0">
            ₹50
          </div>
          <div className="text-xs">
            <div className="font-extrabold text-emerald-900">Guaranteed Instant Payout</div>
            <div className="text-emerald-700 text-[11px]">Instant bank transfer per genuine fan installed.</div>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Technician / Shop Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Senthil Kumar (SK Electricals)"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Mobile Number (Calling & WhatsApp) *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="tel"
                required
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 9842187654"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-900 font-mono placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-emerald-800">
                UPI ID (For Instant ₹50 Transfer) *
              </label>
              <span className="text-[10px] text-slate-400">GPay / PhonePe / Paytm</span>
            </div>
            <div className="relative">
              <CreditCard className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g. senthil.kumar@okhdfcbank"
                className="w-full bg-emerald-50/50 border border-emerald-300 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-900 font-mono placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 transition-all font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              City / Working Area
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Karur, Tamil Nadu"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer active:scale-95"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{initialProfile ? 'Save Profile & UPI' : 'Join Club & Start Earning'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
