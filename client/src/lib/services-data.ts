// This file serves as a backup/reference for service data structure
// The actual data is served from the backend storage

export const serviceCategories = [
  "Regenerative Medicine",
  "Hormone Therapy", 
  "Mental Health",
  "Aesthetic Medicine",
  "Weight Management",
  "Women's Health",
  "Musculoskeletal Health",
  "Nutritional Medicine",
  "Wellness Therapy",
  "Diagnostic Testing"
] as const;

export type ServiceCategory = typeof serviceCategories[number];

// Sample service structure for reference
export interface ServiceInfo {
  id: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  category: ServiceCategory;
  featured: boolean;
  price?: number;
  specialOffer?: string;
  image: string;
  benefits: string[];
  bookingUrl?: string;
}

// Booking URL for all services
export const BOOKING_URL = "https://infusezen.zenoti.com/webstorenew/services";
