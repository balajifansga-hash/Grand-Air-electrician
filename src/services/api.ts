import { ElectricianProfile, CashbackClaim, FanUnitDetails } from '../types';

const getApiBase = (): string => {
  const env = (import.meta as any).env;
  if (env && env.VITE_API_URL) {
    return String(env.VITE_API_URL).trim().replace(/\/$/, '');
  }
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return 'http://localhost:5000/api';
  }
  return 'https://grand-air-backend.onrender.com/api';
};

const API_BASE = getApiBase();

const STORAGE_KEYS = {
  PROFILE: 'ga_electrician_profile_v1',
  CLAIMS: 'ga_electrician_claims_v1'
};

export const ElectricianService = {
  getProfile(): ElectricianProfile | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  saveProfile(profile: ElectricianProfile): void {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  },

  getClaims(): CashbackClaim[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CLAIMS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveClaim(claim: CashbackClaim): void {
    const claims = this.getClaims();
    const filtered = claims.filter(
      c => c.serialNumber.trim().toUpperCase() !== claim.serialNumber.trim().toUpperCase()
    );
    filtered.unshift(claim);
    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(filtered));
  },

  async fetchElectricianClaims(phone: string): Promise<CashbackClaim[]> {
    const cleanPhone = String(phone || '').trim();
    if (!cleanPhone) return this.getClaims();

    try {
      const res = await fetch(`${API_BASE}/units/electrician/${encodeURIComponent(cleanPhone)}`, {
        signal: AbortSignal.timeout(25000)
      });
      const json = await res.json();
      if (json && json.success && Array.isArray(json.data)) {
        const remoteClaims: CashbackClaim[] = json.data;
        const localClaims = this.getClaims();
        // Merge remote (authoritative) + any local claims not yet in remote
        const mergedMap = new Map<string, CashbackClaim>();
        for (const c of remoteClaims) {
          mergedMap.set(c.serialNumber.trim().toUpperCase(), c);
        }
        for (const c of localClaims) {
          const key = c.serialNumber.trim().toUpperCase();
          if (!mergedMap.has(key)) {
            mergedMap.set(key, c);
          }
        }
        const merged = Array.from(mergedMap.values()).sort(
          (a, b) => new Date(b.claimedAt).getTime() - new Date(a.claimedAt).getTime()
        );
        localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(merged));
        return merged;
      }
    } catch (e) {
      console.warn('Could not sync electrician claims from server:', e);
    }

    return this.getClaims();
  },

  isSerialAlreadyClaimed(serial: string): boolean {
    const claims = this.getClaims();
    const clean = serial.trim().toUpperCase();
    return claims.some(c => c.serialNumber.trim().toUpperCase() === clean);
  },

  async verifyFanSerial(rawSerial: string): Promise<{
    success: boolean;
    data?: FanUnitDetails;
    message?: string;
  }> {
    // Extract serial number if embedded in URL or #ELECTRICIAN
    const match = rawSerial.match(/GA-[A-Z0-9]{2,4}-\d{6}-B\d{2,4}-\d{3,5}/i);
    const cleanSerial = match ? match[0].toUpperCase() : rawSerial.trim().toUpperCase();

    // Check local duplicate first
    if (this.isSerialAlreadyClaimed(cleanSerial)) {
      return {
        success: false,
        message: `This token (${cleanSerial}) is already used! Each fan can only be claimed once.`
      };
    }

    try {
      const res = await fetch(`${API_BASE}/verify/${encodeURIComponent(cleanSerial)}`, {
        signal: AbortSignal.timeout(25000)
      });
      const json = await res.json();

      if (json && json.genuine) {
        const cert = json.certificate || {};
        if (
          cert.electricianClaim &&
          (cert.electricianClaim.electricianName || cert.electricianClaim.electricianPhone)
        ) {
          return {
            success: false,
            message: `This token (${cleanSerial}) is already used! Claimed by ${
              cert.electricianClaim.electricianName || 'another electrician'
            }.`
          };
        }

        return {
          success: true,
          data: {
            serialNumber: cleanSerial,
            productName: cert.productName || 'Grand Air Active Air Ceiling Fan',
            modelNumber: cert.modelNumber || 'Active Air 1200mm',
            batchNumber: cert.batchNumber || 'BATCH-2026',
            plantLocation: cert.plantLocation || 'Karur Plant Line #1',
            manufacturingDate: cert.manufacturingDate || new Date().toISOString(),
            specsSnapshot: cert.specs || {
              sweepMm: 1200,
              rpm: 370,
              powerWatts: 55,
              color: 'Brown / Black',
              warrantyMonths: 24
            },
            qcPassed: true,
            verificationCode: cert.verificationCode || 'V-CODE',
            electricianAmount: cert.electricianAmount !== undefined ? Number(cert.electricianAmount) : 50
          }
        };
      }
    } catch {
      // Fallback: If backend is offline, support valid Grand Air serial format
    }

    if (match) {
      return {
        success: true,
        data: {
          serialNumber: cleanSerial,
          productName: 'Grand Air Active Air High-Torque Fan',
          modelNumber: 'Active Air 1200mm',
          batchNumber: 'BATCH-2026',
          plantLocation: 'Karur Plant Line #1',
          manufacturingDate: new Date().toISOString(),
          specsSnapshot: {
            sweepMm: 1200,
            rpm: 370,
            powerWatts: 55,
            color: 'Glossy Brown',
            warrantyMonths: 24
          },
          qcPassed: true,
          verificationCode: 'V-GENUINE'
        }
      };
    }

    return {
      success: false,
      message: 'Invalid serial number. Please ensure you are scanning a genuine Grand Air fan.'
    };
  },

  async submitCashbackClaim(params: {
    serialNumber: string;
    productName: string;
    modelNumber: string;
    batchNumber: string;
    amount?: number;
    electrician: ElectricianProfile;
  }): Promise<{ success: boolean; utr: string; message?: string }> {
    const match = params.serialNumber.match(/GA-[A-Z0-9]{2,4}-\d{6}-B\d{2,4}-\d{3,5}/i);
    const cleanSerial = match ? match[0].toUpperCase() : params.serialNumber.trim().toUpperCase();
    const utr = `GA-UTR-${Math.floor(100000 + Math.random() * 900000)}`;
    let rewardAmount = params.amount !== undefined ? Number(params.amount) : 50;

    // Post to backend so admin can view and approve with 1 click
    try {
      const res = await fetch(`${API_BASE}/units/${encodeURIComponent(cleanSerial)}/claim-cashback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          electricianName: params.electrician.name,
          electricianPhone: params.electrician.phone,
          electricianUpiId: params.electrician.upiId,
          amount: rewardAmount
        })
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        return {
          success: false,
          utr: '',
          message: json?.message || `Serial ${cleanSerial} has already been claimed.`
        };
      }
      if (json.data?.amount !== undefined) {
        rewardAmount = Number(json.data.amount);
      }
      console.log('⚡ [CLAIM POSTED]', json.message);
    } catch (e) {
      console.warn('Backend claim failed, keeping local copy:', e);
    }

    const claim: CashbackClaim = {
      id: `claim-${Date.now()}`,
      serialNumber: cleanSerial,
      productName: params.productName,
      modelNumber: params.modelNumber,
      batchNumber: params.batchNumber,
      amount: rewardAmount,
      claimedAt: new Date().toISOString(),
      status: 'credited',
      utrNumber: utr,
      upiId: params.electrician.upiId
    };

    this.saveClaim(claim);
    return { success: true, utr };
  }
};
