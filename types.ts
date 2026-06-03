
export enum CastleStatus {
  Available = 'Available',
  Unavailable = 'Unavailable',
  Maintenance = 'Maintenance',
}

export interface SurfaceSuitability {
  indoorsOnHardSurface: boolean;
  outdoorsOnGrass: boolean;
  outdoorsOnDirtPatch: boolean;
  outdoorsOnConcrete: boolean;
  outdoorsOnHardSurface: boolean;
  outdoorsOnTarmac: boolean;
  outdoorsUnderCover: boolean;
}

export interface BouncyCastle {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  pricePerHour: number;
  size: string; // e.g., '15ft x 15ft'
  capacity: number; // Max number of children
  status: CastleStatus;
  theme: string[];
  category: string;
  isPopular?: boolean;
  isUpsell?: boolean;
  surfaceSuitability: SurfaceSuitability;
}

export type PaymentStatus = 'Pending' | 'Deposit Paid' | 'Paid in Full';
export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface Booking {
  id: string;
  mainHireItemId: number;
  addOnHireItemIds: number[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  bookingDate: Date;
  durationHours: number;
  eventType: string;
  deliveryTime: string;
  collectionTime: string;
  overnightHire: boolean;
  setupSurface: string;
  accessDetails: string;
  hasSteps: boolean;
  powerDistance: string;
  hireCost: number;
  deliveryFee: number;
  overnightFee: number;
  depositPaid: number;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  internalNotes: string;
}


export interface BookingWithCastleDetails extends Booking {
    mainHireItemName: string;
    mainHireItemImageUrl: string;
    addOnItems: BouncyCastle[];
}

export interface Bundle {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  totalPricePerHour: number;
  mainItemId: number;
  addOnItemIds: number[];
  isPopular?: boolean;
}

export interface Package {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  pricePerHour: number;
  includes: string[];
  category: string;
  isPopular?: boolean;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  eventType?: string;
  eventDate?: Date;
  message: string;
  status: 'New' | 'Contacted' | 'Converted' | 'Closed';
  createdAt: Date;
}