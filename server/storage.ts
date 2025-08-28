import { type User, type InsertUser, type Service, type InsertService, type SpecialOffer, type InsertSpecialOffer } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getAllServices(): Promise<Service[]>;
  getServiceById(id: string): Promise<Service | undefined>;
  getServicesByCategory(category: string): Promise<Service[]>;
  getFeaturedServices(): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;
  
  getAllSpecialOffers(): Promise<SpecialOffer[]>;
  getFeaturedSpecialOffers(): Promise<SpecialOffer[]>;
  createSpecialOffer(offer: InsertSpecialOffer): Promise<SpecialOffer>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private services: Map<string, Service>;
  private specialOffers: Map<string, SpecialOffer>;

  constructor() {
    this.users = new Map();
    this.services = new Map();
    this.specialOffers = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Initialize services with real data from the website
    const initialServices: Service[] = [
      {
        id: "iv-nutritional-therapy",
        title: "IV Nutritional Therapy",
        shortDescription: "Experience our Zen Bar Cocktail Menu - customized IV infusions designed to boost energy, immunity, and overall wellness.",
        longDescription: "Our IV Nutritional Therapy offers a comprehensive menu of customized IV infusions designed to address specific health and wellness goals. From energy boosting to immune support, our carefully crafted cocktails deliver essential vitamins, minerals, and nutrients directly into your bloodstream for maximum absorption and immediate benefits.",
        category: "Regenerative Medicine",
        featured: "true",
        price: 150,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Increased energy levels", "Enhanced immune function", "Improved hydration", "Better nutrient absorption", "Faster recovery"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "epigenetic-hair-analysis",
        title: "Epigenetic Hair Analysis",
        shortDescription: "There's more to your DNA. Discover personalized insights into your health and wellness through advanced epigenetic testing.",
        longDescription: "Our Epigenetic Hair Analysis provides comprehensive insights into your genetic predispositions and current health status. This non-invasive test analyzes your hair sample to reveal information about nutritional deficiencies, environmental sensitivities, and optimal wellness strategies tailored specifically to your genetic makeup.",
        category: "Diagnostic Testing",
        featured: "true",
        price: 300,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Personalized health insights", "Nutritional optimization", "Environmental sensitivity detection", "Customized wellness plan", "Genetic predisposition awareness"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "bioidentical-hormone-replacement",
        title: "Bioidentical Hormone Replacement Therapy",
        shortDescription: "GET WELL!! LIVE WELL! Restore hormonal balance with personalized bioidentical hormone therapy.",
        longDescription: "Our Bioidentical Hormone Replacement Therapy (BHRT) program is designed to restore optimal hormonal balance using hormones that are molecularly identical to those naturally produced by your body. This comprehensive approach addresses symptoms of hormonal imbalance and helps you achieve optimal health and vitality.",
        category: "Hormone Therapy",
        featured: "true",
        price: 400,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Improved energy and mood", "Better sleep quality", "Enhanced cognitive function", "Increased libido", "Reduced menopause symptoms"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "ketamine-therapy",
        title: "Ketamine Therapy",
        shortDescription: "Revolutionary treatment for depression, anxiety, and chronic pain. Complimentary consultation available.",
        longDescription: "Ketamine therapy represents a breakthrough in mental health treatment, offering hope for individuals with treatment-resistant depression, anxiety, PTSD, and chronic pain conditions. Our medically supervised ketamine treatments provide rapid relief and lasting benefits in a safe, comfortable environment.",
        category: "Mental Health",
        featured: "true",
        price: 350,
        specialOffer: "Package of 6 treatments with first booster FREE ($350 value)",
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Rapid depression relief", "Anxiety reduction", "PTSD symptom improvement", "Chronic pain management", "Neuroplasticity enhancement"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "morpheus8",
        title: "Morpheus8 Face & Body",
        shortDescription: "Advanced radiofrequency microneedling for skin tightening and rejuvenation. Transform your skin's texture and tone.",
        longDescription: "Morpheus8 combines microneedling with radiofrequency energy to remodel and contour the skin. This innovative treatment penetrates deep into the skin and fat to remodel collagen, resulting in a more radiant, youthful appearance with minimal downtime.",
        category: "Aesthetic Medicine",
        featured: "true",
        price: 800,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Skin tightening", "Wrinkle reduction", "Improved skin texture", "Collagen stimulation", "Minimal downtime"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "medical-weight-loss",
        title: "Medical Weight Loss",
        shortDescription: "Personalized weight management programs with medical supervision. Complimentary consultations available.",
        longDescription: "Our Medical Weight Loss program provides comprehensive, medically supervised weight management solutions tailored to your individual needs. Combining advanced therapies, nutritional guidance, and ongoing support to help you achieve sustainable weight loss and improved health.",
        category: "Weight Management",
        featured: "true",
        price: 200,
        specialOffer: "Complimentary consultation available",
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Personalized treatment plans", "Medical supervision", "Sustainable results", "Nutritional guidance", "Ongoing support"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "vaginal-rejuvenation",
        title: "Vaginal Rejuvenation & Pelvic Floor Restoration",
        shortDescription: "Non-surgical options for intimate wellness and pelvic floor health restoration.",
        longDescription: "Our vaginal rejuvenation and pelvic floor restoration treatments offer non-surgical solutions for intimate wellness concerns. Using advanced technologies to improve comfort, function, and confidence while addressing common issues related to aging, childbirth, and hormonal changes.",
        category: "Women's Health",
        featured: "false",
        price: 600,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Improved intimate comfort", "Enhanced sensation", "Reduced incontinence", "Increased confidence", "Non-surgical approach"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "chiropractic",
        title: "Chiropractic Care",
        shortDescription: "Dr. Lance Walker - over 20 years experience! Comprehensive spinal and musculoskeletal care.",
        longDescription: "Led by Dr. Lance Walker with over 20 years of experience, our chiropractic care provides comprehensive treatment for spinal and musculoskeletal conditions. We focus on restoring proper alignment, reducing pain, and improving overall function through evidence-based chiropractic techniques.",
        category: "Musculoskeletal Health",
        featured: "false",
        price: 120,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Pain relief", "Improved mobility", "Better posture", "Enhanced function", "Expert care"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "prp-therapy",
        title: "PRP Therapy",
        shortDescription: "Platelet-rich plasma treatments for natural healing and rejuvenation.",
        longDescription: "PRP (Platelet-Rich Plasma) therapy harnesses your body's natural healing power to promote tissue regeneration and rejuvenation. This innovative treatment uses your own blood platelets to stimulate healing and improve appearance in targeted areas.",
        category: "Regenerative Medicine",
        featured: "false",
        price: 500,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Natural healing", "Tissue regeneration", "Improved skin texture", "Reduced inflammation", "Long-lasting results"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "microneedling",
        title: "Microneedling",
        shortDescription: "Advanced skin renewal therapy for improved texture and appearance.",
        longDescription: "Our microneedling treatments create controlled micro-injuries to stimulate your skin's natural healing process, promoting collagen production and improving skin texture, tone, and overall appearance with minimal downtime.",
        category: "Aesthetic Medicine",
        featured: "false",
        price: 300,
        specialOffer: "Microneedling with FREE Berry Chemical Peel - $249 (Save $150)",
        image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Improved skin texture", "Reduced fine lines", "Enhanced product absorption", "Minimal downtime", "Natural collagen boost"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "vitamin-injections",
        title: "Vitamin Injections & More",
        shortDescription: "Targeted nutritional supplementation for optimal health and wellness.",
        longDescription: "Our vitamin injection therapy delivers essential nutrients directly into your system for maximum absorption and immediate benefits. Choose from a variety of targeted injections designed to boost energy, support immunity, and enhance overall wellness.",
        category: "Nutritional Medicine",
        featured: "false",
        price: 50,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Enhanced energy", "Immune support", "Better mood", "Improved metabolism", "Quick absorption"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "oxygen-bar",
        title: "Oxygen Bar",
        shortDescription: "Pure oxygen therapy sessions for increased energy and wellness.",
        longDescription: "Experience the revitalizing effects of pure oxygen therapy at our oxygen bar. Breathe in concentrated oxygen while relaxing in a comfortable environment, promoting increased energy, mental clarity, and overall well-being.",
        category: "Wellness Therapy",
        featured: "false",
        price: 30,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Increased energy", "Mental clarity", "Stress relief", "Better sleep", "Enhanced recovery"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "ozone-therapy",
        title: "Ozone Therapy",
        shortDescription: "Advanced oxidative therapy for enhanced healing and wellness.",
        longDescription: "Ozone therapy utilizes the powerful healing properties of ozone to support your body's natural detoxification processes, boost immune function, and promote overall health and vitality through this advanced oxidative treatment.",
        category: "Regenerative Medicine",
        featured: "false",
        price: 150,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Immune system boost", "Detoxification support", "Enhanced circulation", "Anti-aging effects", "Increased energy"] as string[],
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

  async createService(insertService: InsertService): Promise<Service> {
    const id = randomUUID();
    const service: Service = { 
      ...insertService, 
      id,
      featured: insertService.featured || "false",
      price: insertService.price || null,
      specialOffer: insertService.specialOffer || null,
      benefits: (insertService.benefits as string[]) || [],
      bookingUrl: insertService.bookingUrl || null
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
}

export const storage = new MemStorage();
