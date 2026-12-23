export type Role = "user" | "owner";
export type VehicleType = "car" | "bike";
export type BookingStatus = "pending_payment" | "booked" | "completed" | "cancelled";

export interface Availability {
  is24x7: boolean;
  openTime: string; // "HH:mm", IST
  closeTime: string; // "HH:mm", IST
  days: number[]; // 0 = Sunday … 6 = Saturday
}

export interface UserDTO {
  id: string;
  name: string;
  phone: string;
  role: Role;
  isVerified: boolean;
}

export interface ParkingDTO {
  id: string;
  title: string;
  description: string;
  address: string;
  lat: number;
  lng: number;
  vehicleTypes: VehicleType[];
  pricePerHour: number;
  pricePerDay: number | null;
  totalSlots: number;
  availability: Availability;
  images: string[];
  isActive: boolean;
  distanceKm?: number;
  owner?: { id: string; name: string; isVerified: boolean; memberSince: string };
}

export interface BookingDTO {
  id: string;
  code: string;
  status: BookingStatus;
  cancelReason: string | null;
  startTime: string;
  endTime: string;
  amount: number;
  vehicleType: VehicleType;
  vehicleNumber: string;
  createdAt: string;
  parking: { id: string; title: string; address: string; lat: number; lng: number; image: string | null };
  /** Visible to the parking owner. */
  customer?: { name: string; phone: string };
  /** Visible to the customer once the booking is paid. */
  ownerContact?: { name: string; phone: string };
  payment: { provider: string; paymentId: string | null; paidAt: string | null } | null;
}

export interface OwnerStats {
  totalEarnings: number;
  monthEarnings: number;
  totalBookings: number;
  upcomingBookings: number;
  activeListings: number;
}
