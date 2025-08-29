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
export const BOOKING_URL = "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3";
