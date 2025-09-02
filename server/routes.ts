import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCartItemSchema, insertAppointmentSchema } from "@shared/schema";
import { dynamics365Service } from "./dynamics365Service";
import { setupAuth, isAuthenticated } from "./auth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  setupAuth(app);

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

  // Cart routes
  app.get("/api/cart/:sessionId", async (req, res) => {
    try {
      const cartItems = await storage.getCartItems(req.params.sessionId);
      const cartWithServices = [];
      
      for (const item of cartItems) {
        const service = await storage.getServiceById(item.serviceId);
        if (service) {
          cartWithServices.push({
            ...item,
            service
          });
        }
      }
      
      res.json(cartWithServices);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cart items" });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const validatedData = insertCartItemSchema.parse(req.body);
      const cartItem = await storage.addToCart(validatedData);
      res.json(cartItem);
    } catch (error) {
      res.status(400).json({ message: "Failed to add item to cart" });
    }
  });

  app.delete("/api/cart/:sessionId/:serviceId", async (req, res) => {
    try {
      await storage.removeFromCart(req.params.sessionId, req.params.serviceId);
      res.json({ message: "Item removed from cart" });
    } catch (error) {
      res.status(500).json({ message: "Failed to remove item from cart" });
    }
  });

  app.delete("/api/cart/:sessionId", async (req, res) => {
    try {
      await storage.clearCart(req.params.sessionId);
      res.json({ message: "Cart cleared" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear cart" });
    }
  });

  // Appointment routes (for Dynamics 365 integration) - protected
  app.post("/api/appointments", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertAppointmentSchema.parse(req.body);
      
      // Create appointment in local storage first
      const appointment = await storage.createAppointment(validatedData);
      
      try {
        // Sync with Dynamics 365 using correct table and fields
        const services = Array.isArray(validatedData.services) 
          ? validatedData.services as Array<{serviceId: string, title: string, duration: number, price: number}>
          : [];
        const medSpaAppointmentId = await dynamics365Service.createMedSpaAppointment({
          customerEmail: validatedData.customerEmail,
          customerName: validatedData.customerName,
          services: services,
          appointmentDateTime: validatedData.appointmentDateTime,
        });
        
        // Update local appointment with Dynamics med spa appointment GUID
        await storage.updateAppointmentMedSpaId(appointment.id, medSpaAppointmentId);
        
        // Clear the cart after successful booking
        if (validatedData.sessionId) {
          await storage.clearCart(validatedData.sessionId);
        }
        
        res.json({ 
          ...appointment, 
          medSpaAppointmentId, 
          syncedToDynamics: "true",
          cartCleared: true
        });
      } catch (dynamicsError) {
        console.error("Failed to sync with Dynamics 365:", dynamicsError);
        
        // Still clear the cart even if Dynamics sync fails
        if (validatedData.sessionId) {
          await storage.clearCart(validatedData.sessionId);
        }
        
        // Return appointment even if Dynamics sync fails
        res.json({ 
          ...appointment, 
          syncedToDynamics: "false",
          cartCleared: true,
          message: "Appointment created locally but failed to sync with Dynamics 365"
        });
      }
    } catch (error) {
      console.error("Error creating appointment:", error);
      res.status(400).json({ message: "Failed to create appointment" });
    }
  });

  app.get("/api/appointments/:id", async (req, res) => {
    try {
      const appointment = await storage.getAppointment(req.params.id);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch appointment" });
    }
  });

  // Get user's appointments - protected
  app.get("/api/my-appointments", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const appointments = await storage.getUserAppointments(user.email);
      
      // Sort appointments by date (newest first)
      const sortedAppointments = appointments.sort((a, b) => 
        new Date(b.appointmentDateTime).getTime() - new Date(a.appointmentDateTime).getTime()
      );
      
      res.json(sortedAppointments);
    } catch (error) {
      console.error("Error fetching user appointments:", error);
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  // Reschedule appointment - protected
  app.put("/api/appointments/:id/reschedule", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const { appointmentDateTime } = req.body;
      
      if (!appointmentDateTime) {
        return res.status(400).json({ message: "New appointment date/time is required" });
      }

      // Get the appointment to verify ownership
      const appointment = await storage.getAppointment(req.params.id);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      // Verify the appointment belongs to the current user
      if (appointment.customerEmail !== user.email) {
        return res.status(403).json({ message: "Not authorized to modify this appointment" });
      }

      // Update the appointment
      const updatedAppointment = await storage.updateAppointment(req.params.id, {
        appointmentDateTime,
        status: "rescheduled"
      });

      if (!updatedAppointment) {
        return res.status(404).json({ message: "Failed to update appointment" });
      }

      // TODO: Also update in Dynamics 365 if needed
      
      res.json({
        ...updatedAppointment,
        message: "Appointment rescheduled successfully"
      });
    } catch (error) {
      console.error("Error rescheduling appointment:", error);
      res.status(500).json({ message: "Failed to reschedule appointment" });
    }
  });

  // Dynamics 365 availability endpoint
  app.get("/api/availability/:serviceId", async (req, res) => {
    try {
      const { serviceId } = req.params;
      const { startDate, endDate } = req.query;
      
      // Default to next 7 days if no dates provided
      const start = startDate ? new Date(startDate as string) : new Date();
      const end = endDate ? new Date(endDate as string) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      
      const availability = await dynamics365Service.getAvailableTimeSlots(serviceId, start, end);
      
      // Group slots by date for easier frontend consumption
      const groupedAvailability: { [date: string]: string[] } = {};
      availability.forEach(slot => {
        if (!groupedAvailability[slot.date]) {
          groupedAvailability[slot.date] = [];
        }
        groupedAvailability[slot.date].push(slot.time);
      });
      
      const formattedAvailability = Object.entries(groupedAvailability).map(([date, times]) => ({
        date,
        times
      }));
      
      res.json(formattedAvailability);
    } catch (error) {
      console.error("Error fetching availability:", error);
      res.status(500).json({ message: "Failed to fetch availability" });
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
