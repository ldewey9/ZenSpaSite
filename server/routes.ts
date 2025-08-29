import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Services routes
  app.get("/api/services", async (req, res) => {
    try {
      const services = await storage.getAllServices();
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.get("/api/services/featured", async (req, res) => {
    try {
      const services = await storage.getFeaturedServices();
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch featured services" });
    }
  });

  app.get("/api/services/special-offers", async (req, res) => {
    try {
      const services = await storage.getServicesWithSpecialOffers();
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch services with special offers" });
    }
  });

  app.get("/api/services/category/:category", async (req, res) => {
    try {
      const services = await storage.getServicesByCategory(req.params.category);
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch services by category" });
    }
  });

  app.get("/api/services/:id", async (req, res) => {
    try {
      const service = await storage.getServiceById(req.params.id);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  // Special offers routes
  app.get("/api/special-offers", async (req, res) => {
    try {
      const offers = await storage.getAllSpecialOffers();
      res.json(offers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch special offers" });
    }
  });

  app.get("/api/special-offers/featured", async (req, res) => {
    try {
      const offers = await storage.getFeaturedSpecialOffers();
      res.json(offers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch featured special offers" });
    }
  });

  // Contact form endpoint (placeholder for future integration)
  app.post("/api/contact", async (req, res) => {
    try {
      // TODO: Implement contact form processing
      // This would typically save to database and/or send email
      const { firstName, lastName, email, phone, serviceInterest, message } = req.body;
      
      // For now, just log the submission
      console.log("Contact form submission:", {
        firstName,
        lastName,
        email,
        phone,
        serviceInterest,
        message,
        timestamp: new Date().toISOString()
      });

      res.json({ 
        message: "Thank you for your interest! We will contact you soon to schedule your consultation.",
        success: true 
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to submit contact form" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
