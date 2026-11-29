import React, { useState, useEffect, useRef } from 'react';
import { Camera, CameraOff, X, QrCode, Search, AlertCircle, Sparkles } from 'lucide-react';

interface ElectricianScannerModalProps {
  onScanComplete: (serial: string) => void;
  onClose: () => void;
}

export const ElectricianScannerModal: React.FC<ElectricianScannerModalProps> = ({
  onScanComplete,
  onClose
}) => {
  const [manualSerial, setManualSerial] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanIntervalRef = useRef<any>(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);

      // Start BarcodeDetector loop if supported
      if ('BarcodeDetector' in window) {
        const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
        scanIntervalRef.current = setInterval(async () => {
          if (videoRef.current && videoRef.current.readyState === 4) {
            try {
              const barcodes = await detector.detect(videoRef.current);
              if (barcodes.length > 0) {
                const raw = barcodes[0].rawValue;
                handleDetectedData(raw);
              }
            } catch (err) {
              console.error('QR detect error:', err);
            }
          }
        }, 300);
      }
    } catch {
      setCameraError('Camera access not granted or not available. Please enter the serial number printed on the canopy coupon below.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const handleDetectedData = (rawText: string) => {
    stopCamera();
    onScanComplete(rawText.trim());
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualSerial.trim()) return;
    stopCamera();
    onScanComplete(manualSerial.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl text-slate-900 space-y-5 my-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">Scan Fan Canopy QR Code</h3>
              <p className="text-[11px] text-slate-500">Inside-canopy voucher for ₹50 Cashback</p>
            </div>
          </div>

          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Viewfinder */}
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center border-2 border-emerald-500/30">
          <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
          
          {/* Scanning Reticle */}
          <div className="absolute inset-0 border-2 border-emerald-500/40 m-6 rounded-xl pointer-events-none flex items-center justify-center">
            <div className="w-16 h-16 border-t-2 border-b-2 border-emerald-400 animate-pulse" />
          </div>

          <div className="absolute bottom-2 text-[10px] bg-black/60 px-3 py-1 rounded-full text-emerald-300 font-semibold backdrop-blur">
            Align the Electrician QR inside the frame
          </div>
        </div>

        {cameraError && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{cameraError}</span>
          </div>
        )}

        {/* Manual Serial Entry */}
        <div className="border-t border-slate-100 pt-4 space-y-2">
          <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
            Or Enter Serial Number Manually
          </div>
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              type="text"
              value={manualSerial}
              onChange={(e) => setManualSerial(e.target.value)}
              placeholder="e.g. GA-CF-202611-B01-0001"
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-mono text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Verify</span>
            </button>
          </form>

          {/* Quick Test Pill */}
          <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500">
            <span>Quick Test:</span>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onScanComplete('GA-CF-202611-B01-0001#ELECTRICIAN');
              }}
              className="text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded font-mono font-bold transition-all cursor-pointer"
            >
              GA-CF-202611-B01-0001
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
