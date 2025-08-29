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
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 150,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Increased energy levels", "Enhanced immune function", "Improved hydration", "Better nutrient absorption", "Faster recovery"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "epigenetic-hair-analysis",
        title: "Epigenetic Hair Analysis",
        shortDescription: "There's more to your DNA. Discover personalized insights into your health and wellness through advanced epigenetic testing.",
        longDescription: "Our Epigenetic Hair Analysis provides comprehensive insights into your genetic predispositions and current health status. This non-invasive test analyzes your hair sample to reveal information about nutritional deficiencies, environmental sensitivities, and optimal wellness strategies tailored specifically to your genetic makeup.",
        category: "Epigenetic Hair Analysis and Labs",
        subcategory: "Epigenetic Hair Analysis",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 250,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Personalized health insights", "Nutritional optimization", "Environmental sensitivity detection", "Customized wellness plan", "Genetic predisposition awareness"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "bioidentical-hormone-replacement",
        title: "BHRT - Pellet Therapy",
        shortDescription: "GET WELL!! LIVE WELL! Restore hormonal balance with personalized bioidentical hormone therapy.",
        longDescription: "Our Bioidentical Hormone Replacement Therapy (BHRT) program is designed to restore optimal hormonal balance using hormones that are molecularly identical to those naturally produced by your body. This comprehensive approach addresses symptoms of hormonal imbalance and helps you achieve optimal health and vitality.",
        category: "Bioidentical Hormone Therapy EVEXIPEL",
        subcategory: "Bioidenital Hormone Therapy",
        duration: 30,
        serviceCode: null,
        featured: "true",
        price: 375,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Improved energy and mood", "Better sleep quality", "Enhanced cognitive function", "Increased libido", "Reduced menopause symptoms"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "ketamine-therapy",
        title: "Ketamine - Mental Health - 1 Hour",
        shortDescription: "Revolutionary treatment for depression, anxiety, and chronic pain. Complimentary consultation available.",
        longDescription: "Ketamine therapy represents a breakthrough in mental health treatment, offering hope for individuals with treatment-resistant depression, anxiety, PTSD, and chronic pain conditions. Our medically supervised ketamine treatments provide rapid relief and lasting benefits in a safe, comfortable environment.",
        category: "Ketamine Therapy",
        subcategory: "Ketamine",
        duration: 75,
        serviceCode: null,
        featured: "true",
        price: 350,
        specialOffer: "Package of 6 treatments with first booster FREE ($350 value)",
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Rapid depression relief", "Anxiety reduction", "PTSD symptom improvement", "Chronic pain management", "Neuroplasticity enhancement"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "morpheus8",
        title: "Morpheus8 Face",
        shortDescription: "Advanced radiofrequency microneedling for skin tightening and rejuvenation. Transform your skin's texture and tone.",
        longDescription: "Morpheus8 combines microneedling with radiofrequency energy to remodel and contour the skin. This innovative treatment penetrates deep into the skin and fat to remodel collagen, resulting in a more radiant, youthful appearance with minimal downtime.",
        category: "Microneedling Morpheus 8 Face and Body",
        subcategory: "Skin Health",
        duration: 90,
        serviceCode: null,
        featured: "true",
        price: 750,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Skin tightening", "Wrinkle reduction", "Improved skin texture", "Collagen stimulation", "Minimal downtime"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "medical-weight-loss",
        title: "Medical Weight Loss",
        shortDescription: "Personalized weight management programs with medical supervision. Complimentary consultations available.",
        longDescription: "Our Medical Weight Loss program provides comprehensive, medically supervised weight management solutions tailored to your individual needs. Combining advanced therapies, nutritional guidance, and ongoing support to help you achieve sustainable weight loss and improved health.",
        category: "Medical Weight Loss",
        subcategory: "Weight Loss",
        duration: 30,
        serviceCode: null,
        featured: "true",
        price: 200,
        specialOffer: "Complimentary consultation available",
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Personalized treatment plans", "Medical supervision", "Sustainable results", "Nutritional guidance", "Ongoing support"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "vaginal-rejuvenation",
        title: "Forma V",
        shortDescription: "Radiofrequency treatment for labia and vaginal tissue laxity; feels like a hot stone massage; recommended series of three treatments.",
        longDescription: "Our vaginal rejuvenation and pelvic floor restoration treatments offer non-surgical solutions for intimate wellness concerns. Using advanced technologies to improve comfort, function, and confidence while addressing common issues related to aging, childbirth, and hormonal changes.",
        category: "Sexual Wellness- Men and Women",
        subcategory: "Sexual Health",
        duration: 45,
        serviceCode: null,
        featured: "false",
        price: 157,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Improved intimate comfort", "Enhanced sensation", "Reduced incontinence", "Increased confidence", "Non-surgical approach"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "hydrafacial-signature",
        title: "Hydrafacial - The Signature Experience",
        shortDescription: "Cleansing, extracting and hydrating facial using boosters with antioxidants and hyaluronic acid.",
        longDescription: "Cleansing, extracting and hydrating facial using boosters with antioxidants and hyaluronic acid. This signature treatment provides immediate results with no downtime.",
        category: "Hydrafacial & Hydrabody",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: null,
        featured: "true",
        price: 175,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1552693673-1bf958298935?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Deep cleansing", "Extraction", "Hydration", "Antioxidant boost", "Immediate results"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "prp-therapy",
        title: "PRP Facial- Face",
        shortDescription: "Platelet-rich plasma (Vampire Facial) microneedling for face.",
        longDescription: "PRP (Platelet-Rich Plasma) therapy harnesses your body's natural healing power to promote tissue regeneration and rejuvenation. This innovative treatment uses your own blood platelets to stimulate healing and improve appearance in targeted areas.",
        category: "Microneedling Morpheus 8 Face and Body",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: null,
        featured: "false",
        price: 549,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Natural healing", "Tissue regeneration", "Improved skin texture", "Reduced inflammation", "Long-lasting results"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "microneedling",
        title: "Microneedling- Face",
        shortDescription: "Microneedling treatment for the face; stimulates collagen and improves skin texture (requires prerequisite).",
        longDescription: "Our microneedling treatments create controlled micro-injuries to stimulate your skin's natural healing process, promoting collagen production and improving skin texture, tone, and overall appearance with minimal downtime.",
        category: "Microneedling Morpheus 8 Face and Body",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: null,
        featured: "false",
        price: 349,
        specialOffer: "Microneedling with FREE Berry Chemical Peel - $249 (Save $150)",
        image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Improved skin texture", "Reduced fine lines", "Enhanced product absorption", "Minimal downtime", "Natural collagen boost"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "b12-energy-shot",
        title: "B12 Energy Shot",
        shortDescription: "Vitamin B12 injection for energy.",
        longDescription: "Our vitamin injection therapy delivers essential nutrients directly into your system for maximum absorption and immediate benefits. Choose from a variety of targeted injections designed to boost energy, support immunity, and enhance overall wellness.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "IV Nutritional Therapy",
        duration: 10,
        serviceCode: null,
        featured: "false",
        price: 20,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Enhanced energy", "Immune support", "Better mood", "Improved metabolism", "Quick absorption"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "advanced-glow-peel",
        title: "Advanced Glow Chemical Peel",
        shortDescription: "15% TCA peel for deeper results; helps reduce pigmentation, acne and fine lines; includes LED therapy and recommended series.",
        longDescription: "Experience the revitalizing effects of pure oxygen therapy at our oxygen bar. Breathe in concentrated oxygen while relaxing in a comfortable environment, promoting increased energy, mental clarity, and overall well-being.",
        category: "Skin Health",
        subcategory: "Skin Health",
        duration: 60,
        serviceCode: "AG01",
        featured: "true",
        price: 249,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1552693673-1bf958298935?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Deep exfoliation", "Pigmentation reduction", "Acne improvement", "Fine line reduction", "LED therapy included"] as string[],
        bookingUrl: "https://infusezenbooking.powerappsportals.com/AllServices/?locationId=1aef3642-4a2f-f011-8c4e-000d3a3bef2e&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3"
      },
      {
        id: "medical-card-new",
        title: "Medical Card - New Patient",
        shortDescription: "Appointment to obtain a new medical cannabis card; complete state application and forms prior to appointment.",
        longDescription: "Ozone therapy utilizes the powerful healing properties of ozone to support your body's natural detoxification processes, boost immune function, and promote overall health and vitality through this advanced oxidative treatment.",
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
      // Additional IV Therapy Services
      {
        id: "after-party",
        title: "After Party",
        shortDescription: "Hangover and hydration drip with electrolytes and vitamins; suggested add-ons Toradol for pain and Zofran for nausea.",
        longDescription: "Hangover and hydration drip with electrolytes and vitamins; suggested add-ons Toradol for pain and Zofran for nausea.",
        category: "IV Nutritional Therapy and Injections",
        subcategory: "Zen Bar IV Cocktails",
        duration: 60,
        serviceCode: "SO103",
        featured: "false",
        price: 139,
        specialOffer: null,
        image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Hangover relief", "Hydration", "Electrolyte balance", "Pain relief option", "Nausea relief option"] as string[],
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
        benefits: ["Mental clarity", "Focus improvement", "Brain fog relief", "Cognitive support"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      {
        id: "energy-cocktail",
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
        benefits: ["Energy boost", "Vitamin complex", "Amino acid support", "Metabolic enhancement"] as string[],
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
        image: "https://images.unsplash.com/photo-1552693673-1bf958298935?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Skin health", "Hair strength", "Nail growth", "Beauty enhancement", "Antioxidant protection"] as string[],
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
        benefits: ["Immune system boost", "High-dose Vitamin C", "Zinc support", "Illness prevention"] as string[],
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
        benefits: ["Enhanced performance", "Faster recovery", "Energy boost", "Muscle support", "Endurance improvement"] as string[],
        bookingUrl: "https://infusezen.zenoti.com/webstorenew/services"
      },
      // Additional Hydrafacial Services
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
        image: "https://images.unsplash.com/photo-1552693673-1bf958298935?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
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
        image: "https://images.unsplash.com/photo-1552693673-1bf958298935?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Ultimate experience", "Lymphatic drainage", "Chemical peel", "Complete treatment", "Premium results"] as string[],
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
        image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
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
        image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        benefits: ["Sexual wellness", "Women's health", "Enhanced intimacy", "Package deal", "Non-invasive"] as string[],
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
