import React, { useState, useEffect } from 'react';
import { ElectricianProfile, CashbackClaim } from './types';
import { ElectricianService } from './services/api';
import { ElectricianNavbar } from './components/ElectricianNavbar';
import { ElectricianDashboard } from './components/ElectricianDashboard';
import { ElectricianOnboardingModal } from './components/ElectricianOnboardingModal';
import { ElectricianScannerModal } from './components/ElectricianScannerModal';
import { RewardSuccessModal } from './components/RewardSuccessModal';

export const App: React.FC = () => {
  const [profile, setProfile] = useState<ElectricianProfile | null>(null);
  const [claims, setClaims] = useState<CashbackClaim[]>([]);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [successClaim, setSuccessClaim] = useState<CashbackClaim | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingSerial, setPendingSerial] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Initialize profile & claims on load
  useEffect(() => {
    const saved = ElectricianService.getProfile();
    if (saved) {
      setProfile(saved);
      ElectricianService.fetchElectricianClaims(saved.phone).then(setClaims);
    } else {
      setIsProfileModalOpen(true);
    }
    setClaims(ElectricianService.getClaims());

    // Check if URL has ?serial=... or ?sn=... or ?verify=...
    const urlParams = new URLSearchParams(window.location.search);
    const sn = urlParams.get('serial') || urlParams.get('sn') || urlParams.get('verify');
    if (sn) {
      if (saved) {
        handleProcessSerial(sn, saved);
      } else {
        setPendingSerial(sn);
      }
    }
  }, []);

  const handleSaveProfile = async (newProfile: ElectricianProfile) => {
    ElectricianService.saveProfile(newProfile);
    setProfile(newProfile);
    setIsProfileModalOpen(false);
    // Sync previous dashboard claims for this mobile number from server
    const syncedClaims = await ElectricianService.fetchElectricianClaims(newProfile.phone);
    setClaims(syncedClaims);
    if (pendingSerial) {
      const snToProcess = pendingSerial;
      setPendingSerial(null);
      handleProcessSerial(snToProcess, newProfile);
    }
  };

  const handleProcessSerial = async (rawSerial: string, activeProfile?: ElectricianProfile | null) => {
    setErrorMessage(null);
    const currentProfile = activeProfile ?? profile ?? ElectricianService.getProfile();
    if (!currentProfile) {
      setPendingSerial(rawSerial);
      setIsProfileModalOpen(true);
      return;
    }

    setIsVerifying(true);
    try {
      const verifyResult = await ElectricianService.verifyFanSerial(rawSerial);
      if (!verifyResult.success || !verifyResult.data) {
        setErrorMessage(verifyResult.message || 'Unable to verify fan serial. Please try again.');
        return;
      }

      const unit = verifyResult.data;
      const submitResult = await ElectricianService.submitCashbackClaim({
        serialNumber: unit.serialNumber,
        productName: unit.productName,
        modelNumber: unit.modelNumber,
        batchNumber: unit.batchNumber,
        amount: unit.electricianAmount,
        electrician: currentProfile
      });

      if (submitResult.success) {
        const allClaims = ElectricianService.getClaims();
        setClaims(allClaims);
        const latest = allClaims.find(c => c.serialNumber === unit.serialNumber) || allClaims[0];
        setSuccessClaim(latest);
        setIsScannerOpen(false);
      } else {
        setErrorMessage(submitResult.message || 'This token is already used!');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const totalEarnings = claims
    .filter(c => c.status === 'paid' || c.status === 'credited')
    .reduce((acc, c) => acc + c.amount, 0);

  // Auto-refresh claims every 10s so Admin approvals appear live as Credited
  useEffect(() => {
    if (!profile?.phone) return;
    const interval = setInterval(() => {
      ElectricianService.fetchElectricianClaims(profile.phone).then(setClaims);
    }, 10000);
    return () => clearInterval(interval);
  }, [profile?.phone]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-900">
      <ElectricianNavbar
        profile={profile}
        totalEarnings={totalEarnings}
        totalScans={claims.length}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onLogout={() => {
          localStorage.clear();
          setProfile(null);
          setClaims([]);
          setIsProfileModalOpen(true);
        }}
      />

      <main className="flex-1 pb-16">
        {errorMessage && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4">
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs sm:text-sm text-rose-800 flex items-center justify-between shadow-xs">
              <span className="font-semibold">⚠️ {errorMessage}</span>
              <button
                onClick={() => setErrorMessage(null)}
                className="ml-3 text-rose-600 hover:text-rose-900 font-bold text-xs"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {profile ? (
          <ElectricianDashboard
            profile={profile}
            claims={claims}
            onOpenScanner={() => {
              setErrorMessage(null);
              setIsScannerOpen(true);
            }}
            onEditProfile={() => setIsProfileModalOpen(true)}
          />
        ) : (
          <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-3xl shadow-sm">
              ⚡
            </div>
            <h2 className="text-xl font-black text-slate-900">Grand Air Technician Club</h2>
            <div className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
              Please complete your technician profile and UPI ID to access your ₹50 instant cashback dashboard.
            </div>
            <button
              onClick={() => setIsProfileModalOpen(true)}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              Open Profile Setup
            </button>
          </div>
        )}
      </main>

      {/* Onboarding / Edit Profile Modal */}
      {isProfileModalOpen && (
        <ElectricianOnboardingModal
          initialProfile={profile}
          onSave={handleSaveProfile}
          onClose={() => setIsProfileModalOpen(false)}
          canClose={profile !== null}
        />
      )}

      {/* Camera QR Scanner Modal */}
      {isScannerOpen && (
        <ElectricianScannerModal
          onScanComplete={handleProcessSerial}
          onClose={() => {
            setErrorMessage(null);
            setIsScannerOpen(false);
          }}
          error={errorMessage}
          isVerifying={isVerifying}
        />
      )}

      {/* Reward Success Celebration Modal */}
      {successClaim && (
        <RewardSuccessModal
          claim={successClaim}
          onClose={() => setSuccessClaim(null)}
          onScanAnother={() => {
            setSuccessClaim(null);
            setIsScannerOpen(true);
          }}
        />
      )}
    </div>
  );
};

export default App;
