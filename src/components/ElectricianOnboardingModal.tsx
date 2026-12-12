import React, { useState } from 'react';
import { GrandAirLogo } from './GrandAirLogo';
import { ElectricianProfile } from '../types';
import { Zap, User, Phone, MapPin, X, ShieldCheck } from 'lucide-react';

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
  const [isUpiConfirmed, setIsUpiConfirmed] = useState(!!initialProfile?.upiId);
  const [city, setCity] = useState(initialProfile?.city || 'Karur');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !phone.trim()) {
      setError('Please enter your Technician / Shop Name and 10-digit Mobile Number.');
      return;
    }

    if (phone.trim().length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!isUpiConfirmed) {
      setError('Please confirm that the mobile number provided is your active UPI payment number.');
      return;
    }

    const profile: ElectricianProfile = {
      id: initialProfile?.id || `elec-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      upiId: phone.trim(),
      city: city.trim() || 'Karur',
      registeredAt: initialProfile?.registeredAt || new Date().toISOString()
    };

    onSave(profile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-2xl text-slate-900 space-y-5 sm:space-y-6 my-4 sm:my-6">
        {canClose && onClose && (
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Header Icon */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-600/25">
            <Zap className="w-6 h-6 text-white fill-white" />
          </div>
          <GrandAirLogo variant="dark" accent="emerald" className="h-7 w-auto" />
        </div>

        {/* Title */}
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            {initialProfile ? 'Update Technician Profile' : 'Grand Air Technician Club'}
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            {initialProfile 
              ? 'Update your mobile number and confirm it is linked to your UPI account for instant installation cashback.' 
              : 'Register your technician details once. Every time you install and scan a Grand Air fan, the installation cashback will be credited directly to your UPI-linked mobile number!'}
          </p>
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
                placeholder="Enter technician or shop name"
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
                placeholder="Enter 10-digit mobile number"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-900 font-mono placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
              />
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isUpiConfirmed}
                onChange={(e) => setIsUpiConfirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500 cursor-pointer flex-shrink-0"
              />
              <span className="text-xs font-semibold text-emerald-950 leading-relaxed">
                I confirm that the mobile number provided above{phone.trim() ? ` (${phone.trim()})` : ''} is my active UPI payment number (GPay / PhonePe / Paytm) for receiving installation cashback. *
              </span>
            </label>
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
                placeholder="Enter city / working area"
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
