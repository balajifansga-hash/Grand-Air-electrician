import React from 'react';
import { GrandAirLogo } from './GrandAirLogo';
import { ElectricianProfile } from '../types';
import { Zap, Wallet, UserCheck, Settings, LogOut } from 'lucide-react';

interface ElectricianNavbarProps {
  profile: ElectricianProfile | null;
  totalEarnings: number;
  totalScans: number;
  onOpenProfile: () => void;
  onLogout: () => void;
}

export const ElectricianNavbar: React.FC<ElectricianNavbarProps> = ({
  profile,
  totalEarnings,
  totalScans,
  onOpenProfile,
  onLogout
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-900 shadow-xs">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <div className="flex items-center gap-2 sm:gap-3 cursor-pointer select-none min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 flex-shrink-0">
            <Zap className="w-5 h-5 fill-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <GrandAirLogo variant="dark" accent="emerald" className="h-6 sm:h-7 w-auto" />
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase">
                Electrician
              </span>
            </div>
            <div className="hidden sm:block text-[10px] text-slate-400 font-semibold tracking-tight">
              Technician Partner Club • Instant UPI Cashback
            </div>
          </div>
        </div>

        {/* Right side stats & profile */}
        {profile ? (
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Wallet Pill */}
            <div className="flex items-center gap-1.5 sm:gap-2 bg-emerald-50 border border-emerald-200 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl shadow-xs">
              <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 flex-shrink-0" />
              <div>
                <div className="hidden sm:block text-[9px] text-emerald-700 uppercase font-bold tracking-wider">Earnings</div>
                <div className="text-xs font-black text-emerald-800 font-mono">₹{totalEarnings}</div>
              </div>
            </div>

            {/* Profile Pill */}
            <button
              onClick={onOpenProfile}
              className="hidden sm:flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all text-slate-800 cursor-pointer"
              title="Edit Profile & UPI ID"
            >
              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
              <span className="max-w-[110px] truncate">{profile.name}</span>
            </button>

            {/* Settings button */}
            <button
              onClick={onOpenProfile}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors border border-transparent hover:border-slate-200 cursor-pointer"
              title="Edit Profile & UPI Settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Logout button */}
            <button
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
              title="Switch Technician / Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
            Instant UPI Cashback
          </div>
        )}
      </div>
    </header>
  );
};
