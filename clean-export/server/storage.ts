import { type User, type InsertUser, type Service, type InsertService, type SpecialOffer, type InsertSpecialOffer, type CartItem, type InsertCartItem, type Appointment, type InsertAppointment } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { users, services, specialOffers, cartItems, appointments } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getAllServices(): Promise<Service[]>;
  getServiceById(id: string): Promise<Service | undefined>;
  getServicesByCategory(category: string): Promise<Service[]>;
  getFeaturedServices(): Promise<Service[]>;
  getServicesWithSpecialOffers(): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;
  
  getAllSpecialOffers(): Promise<SpecialOffer[]>;
  getFeaturedSpecialOffers(): Promise<SpecialOffer[]>;
  createSpecialOffer(offer: InsertSpecialOffer): Promise<SpecialOffer>;
  
  // Cart operations
  getCartItems(sessionId: string): Promise<CartItem[]>;
  addToCart(cartItem: InsertCartItem): Promise<CartItem>;
  removeFromCart(sessionId: string, serviceId: string): Promise<void>;
  clearCart(sessionId: string): Promise<void>;
  
  // Appointment operations
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  getAppointment(id: string): Promise<Appointment | undefined>;
  getUserAppointments(userEmail: string): Promise<Appointment[]>;
  updateAppointmentDynamicsId(id: string, dynamicsId: string): Promise<void>;
  updateAppointmentMedSpaId(id: string, medSpaAppointmentId: string): Promise<void>;
  updateAppointment(id: string, updates: Partial<InsertAppointment>): Promise<Appointment | undefined>;
  
  // User contact operations
  updateUserContactId(userId: string, contactId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private services: Map<string, Service>;
  private specialOffers: Map<string, SpecialOffer>;
  private cartItems: Map<string, CartItem>;
  private appointments: Map<string, Appointment>;

  constructor() {
    this.users = new Map();
    this.services = new Map();
    this.specialOffers = new Map();
    this.cartItems = new Map();
    this.appointments = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Initialize services with complete data from CSV
    const initialServices: Service[] = [
      // Skin Health & Chemical Peels
      {
        id: "advanced-glow-chemical-peel",
        title: "Advanced Glow Chemical Peel",
        shortDescription: "15% TCA peel for deeper results; helps reduce pigmentation, acne and fine lines; includes LED therapy and recommended series.",
        longDescription: "15% TCA peel for deeper results; helps reduce pigmentation, acne and fine lines; includes LED therapy and recommended series.",
        category: "Skin Health",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: "AG01",
        featured: "true",
        price: 249,
        specialOffer: null,
        image: "/src/assets/services/hydrafacial-signature.jpg",
        benefits: ["Deep pigmentation reduction", "Acne improvement", "Fine line reduction", "LED therapy included", "Professional treatment"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "advanced-glow-chemical-peel-addon",
        title: "Advanced Glow Chemical Peel - Add On",
        shortDescription: "Enhanced chemical peel add-on treatment for additional skin benefits.",
        longDescription: "Enhanced chemical peel add-on treatment for additional skin benefits.",
        category: "Skin Health",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: "CP02",
        featured: "false",
        price: 149,
        specialOffer: null,
        image: "/src/assets/services/hydrafacial-signature.jpg",
        benefits: ["Enhanced results", "Add-on benefits", "Professional treatment", "Skin improvement"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "berry-berry-chemical-peel",
        title: "Berry Berry Chemical Peel",
        shortDescription: "7% TCA peel using blueberries, cranberries and pomegranate extracts to lighten pigmentation, minimize pores and smooth skin; includes LED light therapy and recommended series.",
        longDescription: "7% TCA peel using blueberries, cranberries and pomegranate extracts to lighten pigmentation, minimize pores and smooth skin; includes LED light therapy and recommended series.",
        category: "Skin Health",
        subcategory: "PRP",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 149,
        specialOffer: null,
        image: "/src/assets/services/hydrafacial-signature.jpg",
        benefits: ["Natural fruit extracts", "Pigmentation lightening", "Pore minimization", "Skin smoothing", "LED therapy included"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },

      // IV Nutritional Therapy & Zen Bar Cocktails
      {
        id: "after-party",
        title: "After Party",
        shortDescription: "Hangover and hydration drip with electrolytes and vitamins; suggested add-ons Toradol for pain and Zofran for nausea.",
        longDescription: "Hangover and hydration drip with electrolytes and vitamins; suggested add-ons Toradol for pain and Zofran for nausea.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: "SO103",
        featured: "true",
        price: 139,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Hangover relief", "Hydration boost", "Electrolyte balance", "Vitamin replenishment", "Quick recovery"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "athletic-performance-recovery",
        title: "Athletic Performance & Recovery",
        shortDescription: "IV to enhance performance and aid recovery; includes vitamins, minerals and amino acids.",
        longDescription: "IV to enhance performance and aid recovery; includes vitamins, minerals and amino acids.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 139,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Enhanced performance", "Faster recovery", "Vitamin support", "Mineral boost", "Amino acids"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "b12-energy-shot",
        title: "B12 Energy Shot",
        shortDescription: "Vitamin B12 injection for energy.",
        longDescription: "Vitamin B12 injection for energy boost and metabolic support.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "IV Nutritional Therapy",
        duration: 10,
        serviceCode: null,
        featured: "true",
        price: 20,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Energy boost", "B12 supplementation", "Quick injection", "Metabolic support"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "brainiac",
        title: "Brainiac",
        shortDescription: "IV to help brain fog; includes Taurine, Pyridoxine, B-12 and Zinc.",
        longDescription: "IV to help brain fog; includes Taurine, Pyridoxine, B-12 and Zinc.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 129,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Mental clarity", "Brain fog relief", "Cognitive support", "Focus improvement"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "energy-iv",
        title: "Energy",
        shortDescription: "Energy booster containing B-12, Thiamine, Riboflavin, Niacin, Dexpanthenol, Pyridoxine, Taurine, Ornithine, Arginine, Lysine, Citrulline.",
        longDescription: "Energy booster containing B-12, Thiamine, Riboflavin, Niacin, Dexpanthenol, Pyridoxine, Taurine, Ornithine, Arginine, Lysine, Citrulline.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 129,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Energy boost", "B-vitamin complex", "Amino acid support", "Metabolic enhancement"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "glow-iv",
        title: "Glow",
        shortDescription: "IV therapy for hair, nails and skin; includes vitamins and glutathione.",
        longDescription: "IV therapy for hair, nails and skin; includes vitamins and glutathione.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 139,
        specialOffer: null,
        image: "/src/assets/services/hydrafacial-signature.jpg",
        benefits: ["Beauty enhancement", "Hair health", "Nail strength", "Skin glow", "Glutathione antioxidants"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "immunity-iv",
        title: "Immunity",
        shortDescription: "Provides 10 grams of Vitamin C along with vitamins and zinc to support immunity.",
        longDescription: "Provides 10 grams of Vitamin C along with vitamins and zinc to support immunity.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 149,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Immune boost", "High-dose Vitamin C", "Zinc support", "Illness prevention"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "myers-cocktail",
        title: "Myers cocktail",
        shortDescription: "Classic cocktail of multivitamins and nutrients for chronic symptoms, immune system, fatigue and allergies.",
        longDescription: "Classic cocktail of multivitamins and nutrients for chronic symptoms, immune system, fatigue and allergies.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 900,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Classic treatment", "Comprehensive vitamins", "Chronic symptom relief", "Immune support", "Fatigue reduction"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "pure-hydration",
        title: "Pure Hydration",
        shortDescription: "One liter of fluids with electrolytes for rehydration.",
        longDescription: "One liter of fluids with electrolytes for rehydration.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: null,
        featured: "false",
        price: 89,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Pure hydration", "Electrolyte balance", "Rehydration", "Essential fluids"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "quench",
        title: "Quench",
        shortDescription: "Hydration infusion with vitamins and minerals.",
        longDescription: "Hydration infusion with vitamins and minerals for comprehensive wellness support.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: null,
        featured: "false",
        price: 129,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Hydration boost", "Vitamin support", "Mineral replenishment", "Wellness enhancement"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "slim-drip",
        title: "Slim Drip",
        shortDescription: "Infusion to support metabolism and fat burn.",
        longDescription: "Infusion to support metabolism and fat burn with specialized nutrients.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: null,
        featured: "false",
        price: 139,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Metabolism support", "Fat burn assistance", "Weight management", "Energy boost"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },

      // Microneedling & Morpheus8 Services
      {
        id: "microneedling-face",
        title: "Microneedling- Face",
        shortDescription: "Microneedling treatment for the face; stimulates collagen and improves skin texture (requires prerequisite).",
        longDescription: "Microneedling treatment for the face; stimulates collagen and improves skin texture (requires prerequisite).",
        category: "Microneedling Morpheus 8 Face and Body",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 349,
        specialOffer: "Microneedling with FREE Berry Chemical Peel - $249 (Save $150)",
        image: "/src/assets/services/morpheus8-face.jpg",
        benefits: ["Collagen stimulation", "Improved skin texture", "Fine line reduction", "Enhanced absorption", "Natural healing"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "microneedling-face-neck",
        title: "Microneedling- Face and Neck",
        shortDescription: "Microneedling treatment for face and neck; stimulates collagen and improves skin texture (requires prerequisite).",
        longDescription: "Microneedling treatment for face and neck; stimulates collagen and improves skin texture (requires prerequisite).",
        category: "Microneedling Morpheus 8 Face and Body",
        subcategory: "Skin Health",
        duration: 15,
        serviceCode: null,
        featured: "false",
        price: 249,
        specialOffer: null,
        image: "/src/assets/services/morpheus8-face.jpg",
        benefits: ["Face and neck treatment", "Collagen boost", "Texture improvement", "Extended coverage"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "morpheus8-face",
        title: "Morpheus8 Face",
        shortDescription: "Microneedling and radiofrequency treatment to increase collagen and reverse signs of aging on the face.",
        longDescription: "Microneedling and radiofrequency treatment to increase collagen and reverse signs of aging on the face.",
        category: "Microneedling Morpheus 8 Face and Body",
        subcategory: "Skin Health",
        duration: 90,
        serviceCode: null,
        featured: "true",
        price: 750,
        specialOffer: null,
        image: "/src/assets/services/morpheus8-face.jpg",
        benefits: ["Radiofrequency technology", "Collagen increase", "Anti-aging effects", "Skin tightening", "Advanced treatment"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "morpheus8-face-neck",
        title: "Morpheus8 Face and Neck",
        shortDescription: "Combination face and neck treatment using microneedling and radiofrequency; recommended package of three treatments.",
        longDescription: "Combination face and neck treatment using microneedling and radiofrequency; recommended package of three treatments.",
        category: "Microneedling Morpheus 8 Face and Body",
        subcategory: "Skin Health",
        duration: 90,
        serviceCode: null,
        featured: "true",
        price: 1200,
        specialOffer: null,
        image: "/src/assets/services/morpheus8-face.jpg",
        benefits: ["Face and neck coverage", "Comprehensive treatment", "Three-treatment package", "Advanced technology"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "morpheus8-body-small",
        title: "Morpheus8 Body- Small Area",
        shortDescription: "Microneedling and radiofrequency treatment for a small body area.",
        longDescription: "Microneedling and radiofrequency treatment for a small body area.",
        category: "Microneedling Morpheus 8 Face and Body",
        subcategory: "Skin Health",
        duration: 75,
        serviceCode: null,
        featured: "false",
        price: 600,
        specialOffer: null,
        image: "/src/assets/services/morpheus8-face.jpg",
        benefits: ["Small area treatment", "Body contouring", "Skin tightening", "Radiofrequency"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "prp-facial-face",
        title: "PRP Facial- Face",
        shortDescription: "Platelet-rich plasma (Vampire Facial) microneedling for face.",
        longDescription: "Platelet-rich plasma (Vampire Facial) microneedling for face.",
        category: "Microneedling Morpheus 8 Face and Body",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 549,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Vampire Facial", "PRP therapy", "Natural healing", "Face rejuvenation", "Platelet-rich plasma"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "prp-facial-face-neck",
        title: "PRP Facial- Face and Neck",
        shortDescription: "PRP microneedling for face and neck.",
        longDescription: "PRP microneedling for face and neck.",
        category: "Microneedling Morpheus 8 Face and Body",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: null,
        featured: "false",
        price: 649,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Extended PRP treatment", "Face and neck coverage", "Enhanced healing", "Natural regeneration"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },

      // Hydrafacial Services
      {
        id: "hydrafacial-signature",
        title: "Hydrafacial - The Signature Experience",
        shortDescription: "Cleansing, extracting and hydrating facial using boosters with antioxidants and hyaluronic acid.",
        longDescription: "Cleansing, extracting and hydrating facial using boosters with antioxidants and hyaluronic acid.",
        category: "Hydrafacial & Hydrabody",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 175,
        specialOffer: null,
        image: "/src/assets/services/hydrafacial-signature.jpg",
        benefits: ["Deep cleansing", "Extraction", "Hydration", "Antioxidant boost", "Immediate results"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "hydrafacial-deluxe",
        title: "Hydrafacial- The Deluxe Experience",
        shortDescription: "Signature Hydrafacial essentials plus targeted boosters and LED therapy for specific skin concerns.",
        longDescription: "Signature Hydrafacial essentials plus targeted boosters and LED therapy for specific skin concerns.",
        category: "Hydrafacial & Hydrabody",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 239,
        specialOffer: null,
        image: "/src/assets/services/hydrafacial-deluxe.jpg",
        benefits: ["Enhanced treatment", "Targeted boosters", "LED therapy", "Customized care", "Advanced results"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "hydrafacial-platinum",
        title: "Hydrafacial- The Platinum Experience",
        shortDescription: "Ultimate Hydrafacial with lymphatic drainage, purifying cleanse, chemical peel, extractions, boosters, LED therapy and hydration.",
        longDescription: "Ultimate Hydrafacial with lymphatic drainage, purifying cleanse, chemical peel, extractions, boosters, LED therapy and hydration.",
        category: "Hydrafacial & Hydrabody",
        subcategory: "Skin Health",
        duration: 75,
        serviceCode: null,
        featured: "true",
        price: 275,
        specialOffer: null,
        image: "/src/assets/services/hydrafacial-platinum.jpg",
        benefits: ["Ultimate experience", "Lymphatic drainage", "Chemical peel", "Complete treatment", "Premium results"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },

      // Medical Weight Loss Services
      {
        id: "semaglutide-2-5mg",
        title: "Semaglutide 2.5mg Vial",
        shortDescription: "2.5mg Semaglutide vial for local pick-up; includes six syringes and deposit.",
        longDescription: "2.5mg Semaglutide vial for local pick-up; includes six syringes and deposit.",
        category: "Medical Weight Loss",
        subcategory: "Semaglutide",
        duration: 30,
        serviceCode: null,
        featured: "true",
        price: 199,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Weight loss support", "Medical supervision", "Complete kit", "Local pickup"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "semaglutide-5mg",
        title: "Semaglutide 5mg Vial",
        shortDescription: "5mg Semaglutide vial for local pick-up with shipping option.",
        longDescription: "5mg Semaglutide vial for local pick-up with shipping option.",
        category: "Medical Weight Loss",
        subcategory: "Semaglutide",
        duration: 10,
        serviceCode: null,
        featured: "true",
        price: 329,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Higher dose option", "Weight management", "Flexible pickup", "Professional support"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "tirzepatide-25mg",
        title: "Tirzepatide",
        shortDescription: "25mg Tirzepatide vial with consultation.",
        longDescription: "25mg Tirzepatide vial with consultation.",
        category: "Medical Weight Loss",
        subcategory: "Tirzepatide",
        duration: 30,
        serviceCode: null,
        featured: "true",
        price: 399,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Advanced weight loss", "Medical consultation", "Tirzepatide therapy", "Professional guidance"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },

      // Sexual Wellness Services
      {
        id: "alma-duo-men",
        title: "Alma Duo For Men",
        shortDescription: "Painless erectile dysfunction treatment using shockwave therapy; six-treatment package.",
        longDescription: "Painless erectile dysfunction treatment using shockwave therapy; six-treatment package.",
        category: "Sexual Wellness- Men and Women",
        subcategory: "Sexual Health",
        duration: 30,
        serviceCode: null,
        featured: "true",
        price: 500,
        specialOffer: null,
        image: "/src/assets/services/empowerrf-morpheus8v.jpg",
        benefits: ["ED treatment", "Painless procedure", "Shockwave therapy", "Package deal", "Men's health"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "alma-duo-women",
        title: "Alma Duo For Women",
        shortDescription: "Shockwave therapy treatment for women to enhance sexual wellness; six-treatment package.",
        longDescription: "Shockwave therapy treatment for women to enhance sexual wellness; six-treatment package.",
        category: "Sexual Wellness- Men and Women",
        subcategory: "Sexual Health",
        duration: 30,
        serviceCode: null,
        featured: "true",
        price: 500,
        specialOffer: null,
        image: "/src/assets/services/empowerrf-morpheus8v.jpg",
        benefits: ["Sexual wellness", "Women's health", "Enhanced intimacy", "Package deal", "Non-invasive"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "forma-v",
        title: "Forma V",
        shortDescription: "Radiofrequency treatment for labia and vaginal tissue laxity; feels like a hot stone massage; recommended series of three treatments.",
        longDescription: "Radiofrequency treatment for labia and vaginal tissue laxity; feels like a hot stone massage; recommended series of three treatments.",
        category: "Sexual Wellness- Men and Women",
        subcategory: "Sexual Health",
        duration: 45,
        serviceCode: null,
        featured: "true",
        price: 157,
        specialOffer: null,
        image: "/src/assets/services/empowerrf-morpheus8v.jpg",
        benefits: ["Intimate wellness", "Radiofrequency technology", "Comfortable treatment", "Series recommended", "Non-invasive"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "morpheus8-v",
        title: "Morpheus8 V",
        shortDescription: "Fractional radiofrequency microneedling to improve vaginal laxity, dryness and pain; recommended series of three treatments.",
        longDescription: "Fractional radiofrequency microneedling to improve vaginal laxity, dryness and pain; recommended series of three treatments.",
        category: "Sexual Wellness- Men and Women",
        subcategory: "Sexual Health",
        duration: 75,
        serviceCode: null,
        featured: "true",
        price: 400,
        specialOffer: null,
        image: "/src/assets/services/empowerrf-morpheus8v.jpg",
        benefits: ["Vaginal rejuvenation", "Microneedling technology", "Comprehensive treatment", "Improved comfort", "Series package"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "sexual-health-consult-women",
        title: "Sexual Health Consult for Women",
        shortDescription: "Consultation addressing pelvic floor muscles, vaginal dryness, incontinence and low libido. Deposit goes towards treatment package.",
        longDescription: "Consultation addressing pelvic floor muscles, vaginal dryness, incontinence and low libido. Deposit goes towards treatment package.",
        category: "Sexual Wellness- Men and Women",
        subcategory: "Sexual Health",
        duration: 30,
        serviceCode: null,
        featured: "false",
        price: 100,
        specialOffer: "Deposit applies to treatment",
        image: "/src/assets/services/empowerrf-morpheus8v.jpg",
        benefits: ["Professional consultation", "Women's health focus", "Treatment planning", "Deposit credit"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "sexual-wellness-consult-men",
        title: "Sexual Wellness Consult for Men",
        shortDescription: "Consultation for male sexual health concerns; deposit applies toward treatment package.",
        longDescription: "Consultation for male sexual health concerns; deposit applies toward treatment package.",
        category: "Sexual Wellness- Men and Women",
        subcategory: "Sexual Health",
        duration: 30,
        serviceCode: null,
        featured: "false",
        price: 100,
        specialOffer: "Deposit applies to treatment",
        image: "/src/assets/services/empowerrf-morpheus8v.jpg",
        benefits: ["Men's health consultation", "Professional assessment", "Treatment planning", "Deposit credit"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "v-tone",
        title: "V Tone",
        shortDescription: "Intravaginal EMS technology to strengthen pelvic floor muscles and treat urinary incontinence; series of six recommended.",
        longDescription: "Intravaginal EMS technology to strengthen pelvic floor muscles and treat urinary incontinence; series of six recommended.",
        category: "Sexual Wellness- Men and Women",
        subcategory: "Sexual Health",
        duration: 45,
        serviceCode: null,
        featured: "false",
        price: 275,
        specialOffer: null,
        image: "/src/assets/services/empowerrf-morpheus8v.jpg",
        benefits: ["Pelvic floor strengthening", "EMS technology", "Incontinence treatment", "Series recommended", "Non-invasive"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },

      // Medical Card 420 Services
      {
        id: "medical-card-new",
        title: "Medical Card - New Patient",
        shortDescription: "Appointment to obtain a new medical cannabis card; complete state application and forms prior to appointment.",
        longDescription: "Appointment to obtain a new medical cannabis card; complete state application and forms prior to appointment.",
        category: "Medical Card 420",
        subcategory: "Medical Cannabis",
        duration: 30,
        serviceCode: null,
        featured: "false",
        price: 199,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["New patient service", "Medical cannabis access", "State compliance", "Professional consultation"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "medical-card-renewal-expired-phone",
        title: "Renewal - Expired Card - 10 Minutes - Phone Call",
        shortDescription: "Ten-minute phone call to renew an expired medical cannabis card; forms and deposit required.",
        longDescription: "Ten-minute phone call to renew an expired medical cannabis card; forms and deposit required.",
        category: "Medical Card 420",
        subcategory: "Medical Cannabis",
        duration: 10,
        serviceCode: null,
        featured: "false",
        price: 134,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Quick renewal", "Phone convenience", "Expired card service", "Fast processing"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      }
    ];

    // Initialize special offers
    const initialOffers: SpecialOffer[] = [
      {
        id: "ketamine-package",
        title: "Ketamine Package Special",
        description: "Purchase a package of 6 ketamine treatments and receive your first booster FREE",
        originalPrice: 2450,
        discountPrice: 2100,
        discountPercentage: null,
        conditions: "New patients only",
        validUntil: "Limited time",
        featured: "true"
      },
      {
        id: "express-peel",
        title: "Express Peel - 50% OFF",
        description: "Professional chemical peel treatment at an incredible discount",
        originalPrice: 98,
        discountPrice: 49,
        discountPercentage: 50,
        conditions: null,
        validUntil: "Limited time",
        featured: "true"
      },
      {
        id: "hydrafacial-microneedling",
        title: "Signature HydraFacial & Microneedling Package",
        description: "Combined treatment for ultimate skin rejuvenation",
        originalPrice: 500,
        discountPrice: 299,
        discountPercentage: null,
        conditions: null,
        validUntil: "Limited time",
        featured: "true"
      },
      {
        id: "stem-cell-treatment",
        title: "Stem Cell Treatments - 25% OFF",
        description: "Advanced regenerative therapy for optimal healing and recovery",
        originalPrice: null,
        discountPrice: null,
        discountPercentage: 25,
        conditions: "Limited time offer",
        validUntil: "While supplies last",
        featured: "true"
      }
    ];

    initialServices.forEach(service => {
      this.services.set(service.id, service);
    });

    initialOffers.forEach(offer => {
      this.specialOffers.set(offer.id, offer);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllServices(): Promise<Service[]> {
    return Array.from(this.services.values());
  }

  async getServiceById(id: string): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async getServicesByCategory(category: string): Promise<Service[]> {
    return Array.from(this.services.values()).filter(
      service => service.category === category
    );
  }

  async getFeaturedServices(): Promise<Service[]> {
    return Array.from(this.services.values()).filter(
      service => service.featured === "true"
    );
  }

  async getServicesWithSpecialOffers(): Promise<Service[]> {
    return Array.from(this.services.values()).filter(
      service => service.specialOffer !== null && service.specialOffer !== ""
    );
  }

  async createService(insertService: InsertService): Promise<Service> {
    const id = randomUUID();
    const service: Service = { 
      ...insertService, 
      id,
      featured: insertService.featured || "false",
      price: insertService.price || null,
      specialOffer: insertService.specialOffer || null,
      benefits: (insertService.benefits as string[]) || [],
      bookingUrl: insertService.bookingUrl || null,
      shortDescription: insertService.shortDescription || null,
      longDescription: insertService.longDescription || null,
      subcategory: insertService.subcategory || null,
      duration: insertService.duration || null,
      serviceCode: insertService.serviceCode || null,
      image: insertService.image || undefined
    };
    this.services.set(id, service);
    return service;
  }

  async getAllSpecialOffers(): Promise<SpecialOffer[]> {
    return Array.from(this.specialOffers.values());
  }

  async getFeaturedSpecialOffers(): Promise<SpecialOffer[]> {
    return Array.from(this.specialOffers.values()).filter(
      offer => offer.featured === "true"
    );
  }

  async createSpecialOffer(insertOffer: InsertSpecialOffer): Promise<SpecialOffer> {
    const id = randomUUID();
    const offer: SpecialOffer = { 
      ...insertOffer, 
      id,
      featured: insertOffer.featured || "false",
      originalPrice: insertOffer.originalPrice || null,
      discountPrice: insertOffer.discountPrice || null,
      discountPercentage: insertOffer.discountPercentage || null,
      conditions: insertOffer.conditions || null,
      validUntil: insertOffer.validUntil || null
    };
    this.specialOffers.set(id, offer);
    return offer;
  }

  // Cart operations
  async getCartItems(sessionId: string): Promise<CartItem[]> {
    return Array.from(this.cartItems.values()).filter(
      item => item.sessionId === sessionId
    );
  }

  async addToCart(insertCartItem: InsertCartItem): Promise<CartItem> {
    const id = randomUUID();
    const cartItem: CartItem = { 
      ...insertCartItem, 
      id,
      addedAt: new Date().toISOString(),
      quantity: insertCartItem.quantity || 1
    };
    this.cartItems.set(id, cartItem);
    return cartItem;
  }

  async removeFromCart(sessionId: string, serviceId: string): Promise<void> {
    for (const [key, item] of this.cartItems.entries()) {
      if (item.sessionId === sessionId && item.serviceId === serviceId) {
        this.cartItems.delete(key);
        break;
      }
    }
  }

  async clearCart(sessionId: string): Promise<void> {
    for (const [key, item] of this.cartItems.entries()) {
      if (item.sessionId === sessionId) {
        this.cartItems.delete(key);
      }
    }
  }

  // Appointment operations
  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const id = randomUUID();
    const appointment: Appointment = { 
      ...insertAppointment, 
      id,
      createdAt: new Date().toISOString(),
      dynamicsId: null,
      syncedToDynamics: "false",
      status: insertAppointment.status || "pending"
    };
    this.appointments.set(id, appointment);
    return appointment;
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    return this.appointments.get(id);
  }

  async updateAppointmentDynamicsId(id: string, dynamicsId: string): Promise<void> {
    const appointment = this.appointments.get(id);
    if (appointment) {
      appointment.dynamicsId = dynamicsId;
      appointment.syncedToDynamics = "true";
      this.appointments.set(id, appointment);
    }
  }

  async updateAppointmentMedSpaId(id: string, medSpaAppointmentId: string): Promise<void> {
    const appointment = this.appointments.get(id);
    if (appointment) {
      appointment.medSpaAppointmentId = medSpaAppointmentId;
      this.appointments.set(id, appointment);
    }
  }

  async updateAppointment(id: string, updates: Partial<InsertAppointment>): Promise<Appointment | undefined> {
    const appointment = this.appointments.get(id);
    if (appointment) {
      const updatedAppointment = { ...appointment, ...updates };
      this.appointments.set(id, updatedAppointment);
      return updatedAppointment;
    }
    return undefined;
  }

  async updateUserContactId(userId: string, contactId: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.contactId = contactId;
      this.users.set(userId, user);
    }
  }

  async getUserAppointments(userEmail: string): Promise<Appointment[]> {
    const appointments = Array.from(this.appointments.values());
    return appointments.filter(appointment => appointment.customerEmail === userEmail);
  }

}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Services operations
  async getAllServices(): Promise<Service[]> {
    return await db.select().from(services);
  }

  async getServiceById(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service || undefined;
  }

  async getServicesByCategory(category: string): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.category, category));
  }

  async getFeaturedServices(): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.featured, "true"));
  }

  async getServicesWithSpecialOffers(): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.specialOffer, "true"));
  }

  async createService(service: InsertService): Promise<Service> {
    const serviceWithId = { ...service, id: randomUUID() };
    const [newService] = await db.insert(services).values(serviceWithId).returning();
    return newService;
  }

  // Special offers operations
  async getAllSpecialOffers(): Promise<SpecialOffer[]> {
    return await db.select().from(specialOffers);
  }

  async getFeaturedSpecialOffers(): Promise<SpecialOffer[]> {
    return await db.select().from(specialOffers).where(eq(specialOffers.featured, "true"));
  }

  async createSpecialOffer(offer: InsertSpecialOffer): Promise<SpecialOffer> {
    const offerWithId = { ...offer, id: randomUUID() };
    const [newOffer] = await db.insert(specialOffers).values(offerWithId).returning();
    return newOffer;
  }

  // Cart operations
  async getCartItems(sessionId: string): Promise<CartItem[]> {
    return await db.select().from(cartItems).where(eq(cartItems.sessionId, sessionId));
  }

  async addToCart(cartItem: InsertCartItem): Promise<CartItem> {
    const [newItem] = await db.insert(cartItems).values(cartItem).returning();
    return newItem;
  }

  async removeFromCart(sessionId: string, serviceId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.sessionId, sessionId));
  }

  async clearCart(sessionId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.sessionId, sessionId));
  }

  // Appointment operations
  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const [newAppointment] = await db.insert(appointments).values(appointment).returning();
    return newAppointment;
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment || undefined;
  }

  async getUserAppointments(userEmail: string): Promise<Appointment[]> {
    return await db.select().from(appointments).where(eq(appointments.customerEmail, userEmail));
  }

  async updateAppointmentDynamicsId(id: string, dynamicsId: string): Promise<void> {
    await db.update(appointments).set({ dynamicsId }).where(eq(appointments.id, id));
  }

  async updateAppointmentMedSpaId(id: string, medSpaAppointmentId: string): Promise<void> {
    await db.update(appointments).set({ medSpaAppointmentId }).where(eq(appointments.id, id));
  }

  async updateAppointment(id: string, updates: Partial<InsertAppointment>): Promise<Appointment | undefined> {
    const [updatedAppointment] = await db
      .update(appointments)
      .set(updates)
      .where(eq(appointments.id, id))
      .returning();
    return updatedAppointment || undefined;
  }

  // User contact operations
  async updateUserContactId(userId: string, contactId: string): Promise<void> {
    await db.update(users).set({ contactId }).where(eq(users.id, userId));
  }
}

export const storage = new DatabaseStorage();
