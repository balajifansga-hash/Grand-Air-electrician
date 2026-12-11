import React from 'react';
import { ElectricianProfile, CashbackClaim } from '../types';
import { 
  Zap, 
  Wallet, 
  QrCode, 
  CheckCircle2, 
  CreditCard, 
  ShieldCheck, 
  Award,
  Sparkles,
  Clock,
  ArrowRight
} from 'lucide-react';

interface ElectricianDashboardProps {
  profile: ElectricianProfile;
  claims: CashbackClaim[];
  onOpenScanner: () => void;
  onEditProfile: () => void;
}

export const ElectricianDashboard: React.FC<ElectricianDashboardProps> = ({
  profile,
  claims,
  onOpenScanner,
  onEditProfile
}) => {
  const totalEarnings = claims.reduce((acc, c) => acc + c.amount, 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto px-4 sm:px-6 py-6 animate-fade-in text-slate-900">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 flex-shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black text-slate-900">
                {profile.name}
              </h1>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Verified Partner</span>
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Grand Air Technician Club • {profile.city} • Linked Mobile: <span className="font-mono font-medium">{profile.phone}</span>
            </div>
          </div>
        </div>

        <button
          onClick={onEditProfile}
          className="self-start sm:self-auto px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
          <span>UPI: <strong className="font-mono text-slate-900">{profile.upiId}</strong></span>
        </button>
      </div>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Stat 1: Total Earnings */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 p-5 rounded-3xl relative overflow-hidden shadow-xs">
          <div className="absolute right-3 top-3 text-emerald-600/10 pointer-events-none">
            <Wallet className="w-20 h-20" />
          </div>
          <div className="relative">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
              <span>Total Cashback Earned</span>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-emerald-900 font-mono mt-2">
              ₹{totalEarnings}
            </div>
            <div className="text-[11px] text-emerald-700 font-medium mt-1">
              Cashback credited per installed fan
            </div>
          </div>
        </div>

        {/* Stat 2: Total Fans Installed */}
        <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Fans Installed</span>
          </div>
          <div className="text-3xl sm:text-4xl font-black text-slate-900 font-mono mt-2">
            {claims.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Verified Grand Air ceiling fans
          </div>
        </div>

        {/* Stat 3: Reward Rate */}
        <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Reward Rate</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 font-mono mt-2">
            Per Fan Model
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Instant 2-second bank transfer
          </div>
        </div>
      </div>

      {/* Main Scanner Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-6 sm:p-8 rounded-3xl shadow-lg text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/10 backdrop-blur-3xl transform skew-x-12 pointer-events-none" />

        <div className="relative max-w-xl space-y-3">
          <span className="text-[10px] uppercase font-black tracking-widest bg-white/20 text-white px-3 py-1 rounded-full border border-white/30 inline-block backdrop-blur-sm">
            Electrician QR Voucher
          </span>
          <h2 className="text-xl sm:text-3xl font-black text-white">
            Installing a Grand Air Fan Today?
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
            Scan the unique QR voucher placed inside the motor canopy to receive your instant installation reward directly to <strong className="text-white underline font-mono">{profile.upiId}</strong>.
          </p>

          <div className="pt-2">
            <button
              onClick={onOpenScanner}
              className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-slate-100 text-emerald-950 font-black text-xs sm:text-sm rounded-2xl shadow-xl shadow-black/10 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2.5 cursor-pointer active:scale-95"
            >
              <QrCode className="w-5 h-5 text-emerald-700" />
              <span>SCAN MOTOR CANOPY QR (CLAIM CASHBACK)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Installation & Payout History */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600" />
            <h3 className="text-base font-black text-slate-900">
              Installation & Payout History
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            {claims.length} {claims.length === 1 ? 'Fan' : 'Fans'} Claimed
          </span>
        </div>

        {claims.length === 0 ? (
          <div className="p-10 text-center space-y-3 border-2 border-slate-200 border-dashed rounded-2xl bg-slate-50/60">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-800">No Fans Scanned Yet</div>
              <div className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Click the "Scan Motor Canopy QR" button above to scan your first fan and earn cashback!
              </div>
            </div>
            <button
              onClick={onOpenScanner}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              Open Camera Scanner
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {claims.map((claim) => (
              <div
                key={claim.id}
                className="bg-slate-50/90 hover:bg-slate-100 border border-slate-200 hover:border-emerald-300 p-4 rounded-2xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{claim.productName}</span>
                    <span className="text-[10px] font-mono bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-medium">
                      {claim.modelNumber}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 flex items-center gap-2">
                    <span className="text-emerald-700 font-bold">{claim.serialNumber}</span>
                    <span>•</span>
                    <span className="text-slate-600">UTR: {claim.utrNumber}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-sm font-black text-emerald-700 font-mono">+₹{claim.amount}</div>
                    <div className="text-[10px] text-slate-400">
                      {new Date(claim.claimedAt).toLocaleDateString()}
                    </div>
                  </div>

                  {claim.status === 'credited' ? (
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[10px] font-extrabold uppercase flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Credited</span>
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-[10px] font-extrabold uppercase flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-600" />
                      <span>Pending Approval</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
