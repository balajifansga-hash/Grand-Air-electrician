export interface ElectricianProfile {
  id: string;
  name: string;
  phone: string;
  upiId: string;
  city: string;
  registeredAt: string;
}

export interface CashbackClaim {
  id: string;
  serialNumber: string;
  productName: string;
  modelNumber: string;
  batchNumber: string;
  amount: number; // ₹50
  claimedAt: string;
  status: 'credited' | 'processing';
  utrNumber: string;
  upiId: string;
}

export interface FanUnitDetails {
  serialNumber: string;
  productName: string;
  modelNumber: string;
  batchNumber: string;
  plantLocation: string;
  manufacturingDate: string;
  specsSnapshot: {
    sweepMm: number;
    rpm: number;
    powerWatts: number;
    color: string;
    warrantyMonths: number;
  };
  qcPassed: boolean;
  verificationCode: string;
  electricianAmount?: number;
  alreadyClaimed?: boolean;
  claimedBy?: string;
  claimedAt?: string;
}
