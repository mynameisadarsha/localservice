export type UserRole = "USER" | "PROVIDER" | "ADMIN";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
  phoneNumber?: string;
  createdAt: any;
  updatedAt: any;
}

export interface ServiceProvider {
  uid: string;
  category: string;
  bio: string;
  availability: string;
  area: string;
  experience: string;
  verified: boolean;
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  skills: string[];
}

export type RequestStatus = "PENDING" | "ACCEPTED" | "COMPLETED" | "CANCELLED";

export interface ServiceRequest {
  requestId: string;
  customerId: string;
  providerId?: string;
  status: RequestStatus;
  category: string;
  description: string;
  scheduledAt: any;
  location: string;
  createdAt: any;
}

export const CATEGORIES = [
  "Labours",
  "Helpers",
  "Drivers",
  "Gym Trainers",
  "Beautician",
  "Makeup Artist",
  "Electricians",
  "Plumbers",
  "Technicians",
  "Carpenters",
  "Cleaners",
  "Other"
];
