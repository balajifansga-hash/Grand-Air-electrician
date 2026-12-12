import React from 'react';
import { CashbackClaim } from '../types';
import { CheckCircle2, Zap, ArrowRight, ShieldCheck, Download, Share2 } from 'lucide-react';

interface RewardSuccessModalProps {
  claim: CashbackClaim;
  onClose: () => void;
  onScanAnother: () => void;
}

export const RewardSuccessModal: React.FC<RewardSuccessModalProps> = ({
  claim,
  onClose,
  onScanAnother
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-md bg-white border border-emerald-200 rounded-3xl p-5 sm:p-8 shadow-2xl text-slate-900 text-center space-y-5 sm:space-y-6 my-4 sm:my-6">
        {/* Celebration Badge */}
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center mx-auto shadow-xl shadow-emerald-600/30 animate-bounce">
          <Zap className="w-9 h-9 text-white fill-white" />
        </div>

        <div>
          <span className="text-[10px] uppercase font-black tracking-widest bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full">
            Claim Registered Successfully
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 font-mono">
            ₹{claim.amount} Cashback Claimed!
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Details sent to Grand Air Admin. ₹{claim.amount} will be credited to your linked UPI.
          </p>
        </div>

        {/* Payout Details Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left space-y-2 text-xs">
          <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
            <span className="text-slate-500 font-medium">Fan Serial Number:</span>
            <span className="font-mono font-bold text-emerald-700">{claim.serialNumber}</span>
          </div>

          <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
            <span className="text-slate-500 font-medium">Model:</span>
            <span className="font-semibold text-slate-800">{claim.productName}</span>
          </div>

          <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
            <span className="text-slate-500 font-medium">Credited To UPI:</span>
            <span className="font-mono font-bold text-slate-900">{claim.upiId}</span>
          </div>

          <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
            <span className="text-slate-500 font-medium">UTR Reference No:</span>
            <span className="font-mono text-emerald-800 font-bold">{claim.utrNumber}</span>
          </div>

          <div className="flex justify-between items-center py-1.5">
            <span className="text-slate-500 font-medium">Date & Time:</span>
            <span className="text-slate-700 font-medium">{new Date(claim.claimedAt).toLocaleString()}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={onScanAnother}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
          >
            <span>Scan Another Fan</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onClose}
            className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            View Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
