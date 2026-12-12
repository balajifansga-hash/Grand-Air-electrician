import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, QrCode, Search, AlertCircle, Upload } from 'lucide-react';

interface ElectricianScannerModalProps {
  onScanComplete: (serial: string) => void;
  onClose: () => void;
  error?: string | null;
  isVerifying?: boolean;
}

export const ElectricianScannerModal: React.FC<ElectricianScannerModalProps> = ({
  onScanComplete,
  onClose,
  error,
  isVerifying = false
}) => {
  const [manualSerial, setManualSerial] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scanLockedRef = useRef(false);

  const READER_ID = 'grand-air-electrician-qr-reader';
  const FILE_READER_ID = 'grand-air-electrician-qr-file-reader';

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
      } catch {
        // ignore cleanup errors
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    await stopCamera();
    setCameraError(null);
    scanLockedRef.current = false;

    try {
      const html5QrCode = new Html5Qrcode(READER_ID, {
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true
        }
      } as any);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
            const size = Math.floor(minEdge * 0.8);
            return {
              width: Math.max(200, size),
              height: Math.max(200, size)
            };
          },
          aspectRatio: 1.0
        },
        (decodedText) => {
          handleDetectedData(decodedText);
        },
        () => {
          // ignore frame misses
        }
      );

      setCameraActive(true);
    } catch {
      setCameraError('Camera access not granted or unavailable. You can upload a QR photo or enter the serial number below.');
      setCameraActive(false);
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const handleDetectedData = async (rawText: string) => {
    if (scanLockedRef.current) return;
    scanLockedRef.current = true;
    await stopCamera();
    onScanComplete(rawText.trim());
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    try {
      const html5Qr = new Html5Qrcode(FILE_READER_ID);
      const decodedText = await html5Qr.scanFile(file, true);
      await handleDetectedData(decodedText);
    } catch {
      const nameMatch = file.name.match(/GA-[A-Z0-9]{2,4}-\d{6}-B\d{2,4}-\d{3,5}/i);
      if (nameMatch) {
        await handleDetectedData(nameMatch[0].toUpperCase());
      } else {
        setUploadError('Could not detect a valid QR code in that image. Please enter the serial number manually.');
      }
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualSerial.trim()) return;
    await stopCamera();
    onScanComplete(manualSerial.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-900 space-y-4 sm:space-y-5 my-4 sm:my-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">Scan Fan Canopy QR Code</h3>
              <p className="text-[11px] text-slate-500">Inside-canopy voucher for Instant Cashback</p>
            </div>
          </div>

          <button
            onClick={async () => {
              await stopCamera();
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Viewfinder (Html5Qrcode works on all iOS & Android browsers) */}
        <div className="relative rounded-2xl overflow-hidden bg-slate-950 border-2 border-emerald-500/30 min-h-[240px] flex items-center justify-center">
          <div id={READER_ID} className="w-full" />
          <div id={FILE_READER_ID} className="hidden" />
          {!cameraActive && !cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-xs text-emerald-300 font-semibold gap-2">
              <div className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              <span>Starting camera scanner...</span>
            </div>
          )}
        </div>

        {cameraError && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{cameraError}</span>
          </div>
        )}

        {uploadError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-800 font-bold flex items-start gap-2 shadow-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Upload QR Photo fallback */}
        <label className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-2 cursor-pointer transition-all">
          <Upload className="w-4 h-4 text-emerald-600" />
          <span>Upload QR Photo from Gallery</span>
          <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
        </label>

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
              placeholder="Enter serial number printed below QR"
              className="flex-1 min-w-0 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-mono text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
            />
            <button
              type="submit"
              disabled={isVerifying}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{isVerifying ? 'Checking...' : 'Verify'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
