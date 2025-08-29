import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, isBefore, parseISO } from "date-fns";
import { Calendar, Clock, MapPin, User, Phone, Mail, Edit3, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

interface Appointment {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  services: Array<{
    serviceId: string;
    title: string;
    price: number;
    duration: number;
  }>;
  appointmentDateTime: string;
  totalAmount: number;
  status: string;
  notes?: string;
  createdAt: string;
  medSpaAppointmentId?: string;
}

interface AvailabilitySlot {
  date: string;
  times: string[];
}

export default function AppointmentsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState<string>();
  const [rescheduleAppointmentId, setRescheduleAppointmentId] = useState<string>();

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ["/api/my-appointments"],
    enabled: !!user,
  });

  const { data: availability = [] } = useQuery<AvailabilitySlot[]>({
    queryKey: ["/api/availability/general", selectedDate],
    queryFn: async () => {
      if (!selectedDate) return [];
      const startDate = selectedDate.toISOString();
      const endDate = new Date(selectedDate.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      const response = await fetch(`/api/availability/general?startDate=${startDate}&endDate=${endDate}`);
      return response.json();
    },
    enabled: !!selectedDate,
  });

  const rescheduleMutation = useMutation({
    mutationFn: async ({ appointmentId, newDateTime }: { appointmentId: string; newDateTime: string }) => {
      await apiRequest("PUT", `/api/appointments/${appointmentId}/reschedule`, {
        appointmentDateTime: newDateTime,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-appointments"] });
      toast({
        title: "Appointment Rescheduled",
        description: "Your appointment has been successfully rescheduled.",
      });
      setRescheduleAppointmentId(undefined);
      setSelectedDate(undefined);
      setSelectedTime(undefined);
    },
    onError: (error: Error) => {
      toast({
        title: "Reschedule Failed",
        description: error.message || "Failed to reschedule appointment",
        variant: "destructive",
      });
    },
  });

  const now = new Date();
  const upcomingAppointments = appointments.filter((apt: Appointment) => 
    isBefore(now, parseISO(apt.appointmentDateTime))
  );
  const pastAppointments = appointments.filter((apt: Appointment) => 
    !isBefore(now, parseISO(apt.appointmentDateTime))
  );

  const handleReschedule = () => {
    if (!rescheduleAppointmentId || !selectedDate || !selectedTime) {
      toast({
        title: "Incomplete Selection",
        description: "Please select both a date and time for rescheduling.",
        variant: "destructive",
      });
      return;
    }

    const newDateTime = new Date(selectedDate);
    const [hours, minutes] = selectedTime.split(":").map(Number);
    newDateTime.setHours(hours, minutes, 0, 0);

    rescheduleMutation.mutate({
      appointmentId: rescheduleAppointmentId,
      newDateTime: newDateTime.toISOString(),
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Confirmed</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Cancelled</Badge>;
      case "rescheduled":
        return <Badge className="bg-blue-100 text-blue-800"><Edit3 className="w-3 h-3 mr-1" />Rescheduled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const AppointmentCard = ({ appointment, isUpcoming }: { appointment: Appointment; isUpcoming: boolean }) => (
    <Card key={appointment.id} className="mb-4" data-testid={`appointment-card-${appointment.id}`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">
            {appointment.services.map(service => service.title).join(", ")}
          </CardTitle>
          {getStatusBadge(appointment.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center text-sm text-muted-foreground">
              <Calendar className="w-4 h-4 mr-2" />
              {format(parseISO(appointment.appointmentDateTime), "EEEE, MMMM d, yyyy")}
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock className="w-4 h-4 mr-2" />
              {format(parseISO(appointment.appointmentDateTime), "h:mm a")}
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <User className="w-4 h-4 mr-2" />
              {appointment.customerName}
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center text-sm text-muted-foreground">
              <Mail className="w-4 h-4 mr-2" />
              {appointment.customerEmail}
            </div>
            {appointment.customerPhone && (
              <div className="flex items-center text-sm text-muted-foreground">
                <Phone className="w-4 h-4 mr-2" />
                {appointment.customerPhone}
              </div>
            )}
            <div className="text-sm font-semibold">
              Total: ${(appointment.totalAmount / 100).toFixed(2)}
            </div>
          </div>
        </div>
        
        {appointment.services.length > 0 && (
          <div className="pt-2 border-t">
            <h4 className="text-sm font-medium mb-2">Services:</h4>
            <div className="space-y-1">
              {appointment.services.map((service, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span>{service.title}</span>
                  <span>${(service.price / 100).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {appointment.notes && (
          <div className="pt-2 border-t">
            <h4 className="text-sm font-medium mb-1">Notes:</h4>
            <p className="text-sm text-muted-foreground">{appointment.notes}</p>
          </div>
        )}

        {isUpcoming && appointment.status !== "cancelled" && (
          <div className="pt-3 border-t">
            <Dialog>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
                  onClick={() => setRescheduleAppointmentId(appointment.id)}
                  data-testid={`reschedule-button-${appointment.id}`}
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  Reschedule
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Reschedule Appointment</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Select New Date</label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !selectedDate && "text-muted-foreground"
                          )}
                          data-testid="date-picker-trigger"
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={selectedDate}
                          onSelect={setSelectedDate}
                          disabled={(date) => isBefore(date, new Date())}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  {selectedDate && availability.length > 0 && (
                    <div>
                      <label className="text-sm font-medium">Select Time</label>
                      <Select value={selectedTime} onValueChange={setSelectedTime}>
                        <SelectTrigger data-testid="time-select">
                          <SelectValue placeholder="Select a time" />
                        </SelectTrigger>
                        <SelectContent>
                          {availability
                            .find(slot => slot.date === format(selectedDate, "yyyy-MM-dd"))
                            ?.times.map((time) => (
                              <SelectItem key={time} value={time} data-testid={`time-option-${time}`}>
                                {format(new Date(`2000-01-01T${time}`), "h:mm a")}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      onClick={handleReschedule}
                      disabled={!selectedDate || !selectedTime || rescheduleMutation.isPending}
                      className="flex-1"
                      data-testid="confirm-reschedule-button"
                    >
                      {rescheduleMutation.isPending ? "Rescheduling..." : "Confirm Reschedule"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading your appointments...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="appointments-title">
            My Appointments
          </h1>
          <p className="text-muted-foreground">
            View and manage your upcoming and past appointments
          </p>
        </div>

        {appointments.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Appointments Yet</h3>
                <p className="text-muted-foreground mb-4">
                  You haven't booked any appointments with us yet.
                </p>
                <Button asChild>
                  <a href="/services">Browse Services</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Upcoming Appointments */}
            <section>
              <h2 className="text-2xl font-semibold mb-4" data-testid="upcoming-appointments-title">
                Upcoming Appointments ({upcomingAppointments.length})
              </h2>
              {upcomingAppointments.length === 0 ? (
                <Card>
                  <CardContent className="py-8">
                    <div className="text-center text-muted-foreground">
                      <Clock className="w-8 h-8 mx-auto mb-2" />
                      <p>No upcoming appointments</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                upcomingAppointments.map((appointment) => (
                  <AppointmentCard key={appointment.id} appointment={appointment} isUpcoming={true} />
                ))
              )}
            </section>

            {/* Past Appointments */}
            <section>
              <h2 className="text-2xl font-semibold mb-4" data-testid="past-appointments-title">
                Past Appointments ({pastAppointments.length})
              </h2>
              {pastAppointments.length === 0 ? (
                <Card>
                  <CardContent className="py-8">
                    <div className="text-center text-muted-foreground">
                      <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                      <p>No past appointments</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                pastAppointments.map((appointment) => (
                  <AppointmentCard key={appointment.id} appointment={appointment} isUpcoming={false} />
                ))
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}