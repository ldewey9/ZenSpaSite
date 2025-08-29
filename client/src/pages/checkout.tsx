import { useState, useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, DollarSign, User, Mail, Phone, MessageSquare, Shield } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";

const bookingFormSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  customerEmail: z.string().email("Please enter a valid email address"),
  customerPhone: z.string().optional(),
  appointmentDate: z.string().min(1, "Please select a date"),
  appointmentTime: z.string().min(1, "Please select a time"),
  notes: z.string().optional(),
});

type BookingFormData = z.infer<typeof bookingFormSchema>;

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart();
  const [selectedDate, setSelectedDate] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      appointmentDate: "",
      appointmentTime: "",
      notes: "",
    },
  });

  // Pre-fill form with user data when authenticated
  useEffect(() => {
    if (user) {
      const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || '';
      form.setValue("customerName", fullName);
      if (user.email) {
        form.setValue("customerEmail", user.email);
      }
    }
  }, [user, form]);

  // Fetch availability for the first service (simplified)
  const firstServiceId = items.length > 0 ? items[0].serviceId : "";
  const { data: availability = [] } = useQuery<Array<{date: string, times: string[]}>>({
    queryKey: ["/api/availability", firstServiceId],
    enabled: !!firstServiceId,
  });

  // Create appointment mutation
  const createAppointmentMutation = useMutation({
    mutationFn: async (data: BookingFormData) => {
      const appointmentDateTime = new Date(`${data.appointmentDate}T${data.appointmentTime}`);
      
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          services: items.map(item => ({
            serviceId: item.serviceId,
            title: item.service.title,
            price: item.service.price,
            duration: item.service.duration,
          })),
          appointmentDateTime: appointmentDateTime.toISOString(),
          totalAmount,
          notes: data.notes,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create appointment");
      }

      return response.json();
    },
    onSuccess: (appointment) => {
      toast({
        title: "Appointment Booked Successfully!",
        description: `Your appointment has been scheduled. Confirmation ID: ${appointment.id}`,
      });
      clearCart();
      // Redirect to confirmation page or home
      window.location.href = "/";
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Authentication Required",
          description: "Please log in to book appointments. Redirecting...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 1500);
        return;
      }
      toast({
        title: "Booking Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: BookingFormData) => {
    createAppointmentMutation.mutate(data);
  };

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Loading...</h1>
          <p className="text-gray-600">Checking authentication status...</p>
        </div>
      </div>
    );
  }

  // Show login prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <Shield className="h-16 w-16 mx-auto text-teal-600 mb-4" />
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="text-gray-600 mb-6">
            Please log in or create an account to book appointments and access your booking history.
          </p>
          <div className="space-y-3">
            <Button 
              asChild 
              className="w-full bg-teal-600 hover:bg-teal-700 text-white"
              data-testid="button-login"
            >
              <a href="/api/login">Log In / Create Account</a>
            </Button>
            <Link href="/services">
              <Button variant="outline" className="w-full" data-testid="button-continue-browsing">
                Continue Browsing Services
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
          <p className="text-gray-600 mb-6">Add some services to your cart before proceeding to checkout.</p>
          <Link href="/services">
            <Button>Browse Services</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Book Your Appointment</h1>
      
      <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-teal-600" />
              Appointment Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {items.map((item, index) => (
              <div key={item.id} className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-medium">{item.service.title}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {item.service.duration} min
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-3 w-3" />
                      ${item.service.price}
                    </div>
                  </div>
                </div>
                <Badge variant="outline">Qty: {item.quantity}</Badge>
              </div>
            ))}
            
            <Separator />
            
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total Amount:</span>
              <span className="text-teal-600">${totalAmount.toFixed(2)}</span>
            </div>
            
            <div className="text-sm text-gray-500">
              Total Duration: {items.reduce((sum, item) => sum + item.service.duration * item.quantity, 0)} minutes
            </div>
          </CardContent>
        </Card>

        {/* Booking Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-teal-600" />
              Your Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customerName">Full Name *</Label>
                  <Input
                    id="customerName"
                    {...form.register("customerName")}
                    placeholder="Your full name"
                    data-testid="input-customer-name"
                  />
                  {form.formState.errors.customerName && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.customerName.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="customerEmail">Email Address *</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    {...form.register("customerEmail")}
                    placeholder="your.email@example.com"
                    data-testid="input-customer-email"
                  />
                  {form.formState.errors.customerEmail && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.customerEmail.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="customerPhone">Phone Number</Label>
                <Input
                  id="customerPhone"
                  type="tel"
                  {...form.register("customerPhone")}
                  placeholder="(555) 123-4567"
                  data-testid="input-customer-phone"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="appointmentDate">Preferred Date *</Label>
                  <Select
                    value={selectedDate}
                    onValueChange={(value) => {
                      setSelectedDate(value);
                      form.setValue("appointmentDate", value);
                    }}
                  >
                    <SelectTrigger data-testid="select-appointment-date">
                      <SelectValue placeholder="Select a date" />
                    </SelectTrigger>
                    <SelectContent>
                      {availability.map((day: any) => (
                        <SelectItem key={day.date} value={day.date}>
                          {new Date(day.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.appointmentDate && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.appointmentDate.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="appointmentTime">Preferred Time *</Label>
                  <Select
                    value={form.watch("appointmentTime")}
                    onValueChange={(value) => form.setValue("appointmentTime", value)}
                    disabled={!selectedDate}
                  >
                    <SelectTrigger data-testid="select-appointment-time">
                      <SelectValue placeholder="Select a time" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedDate && availability
                        .find((day: any) => day.date === selectedDate)
                        ?.times?.map((time: string) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.appointmentTime && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.appointmentTime.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  {...form.register("notes")}
                  placeholder="Any special requests or information we should know..."
                  rows={3}
                  data-testid="textarea-notes"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                disabled={createAppointmentMutation.isPending}
                data-testid="button-book-appointment"
              >
                {createAppointmentMutation.isPending ? "Booking..." : "Book Appointment"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}