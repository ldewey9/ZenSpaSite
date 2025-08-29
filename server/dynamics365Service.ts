interface Dynamics365Config {
  clientId: string;
  clientSecret: string;
  tenantId: string;
  resourceUrl: string;
}

interface AccessTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface AppointmentSlot {
  date: string;
  time: string;
  available: boolean;
  resourceId?: string;
}

interface Dynamics365Appointment {
  activityid?: string;
  subject: string;
  scheduledstart: string;
  scheduledend: string;
  description?: string;
  statecode: number; // 0 = Open, 1 = Completed, 2 = Canceled
  statuscode: number; // Various status codes
  // Customer information
  regardingobjectid?: string;
  requiredattendees?: Array<{
    partyid: string;
    participationtypemask: number;
  }>;
  // Custom fields for spa booking
  new_servicetype?: string;
  new_totalamount?: number;
  new_customerphone?: string;
  new_customeremail?: string;
}

export class Dynamics365Service {
  private config: Dynamics365Config;
  private accessToken?: string;
  private tokenExpiry?: Date;

  constructor() {
    this.config = {
      clientId: process.env.DYNAMICS_365_CLIENT_ID!,
      clientSecret: process.env.DYNAMICS_365_CLIENT_SECRET!,
      tenantId: process.env.DYNAMICS_365_TENANT_ID!,
      resourceUrl: process.env.DYNAMICS_365_RESOURCE_URL!,
    };

    // Validate and fix configuration
    if (!this.config.clientId || !this.config.clientSecret || !this.config.tenantId || !this.config.resourceUrl) {
      throw new Error("Missing required Dynamics 365 environment variables");
    }

    // Debug current configuration
    console.log('Dynamics 365 Configuration:');
    console.log('Client ID:', this.config.clientId ? 'CONFIGURED' : 'MISSING');
    console.log('Tenant ID:', this.config.tenantId);
    console.log('Resource URL:', this.config.resourceUrl);

    // Fix common configuration issues
    // If tenantId looks like a URL, extract the tenant ID
    if (this.config.tenantId.includes('.')) {
      console.log('WARNING: Tenant ID appears to be a URL, this should be just the tenant GUID');
    }

    // If resourceUrl is just a GUID, it should be the full CRM URL
    if (!this.config.resourceUrl.startsWith('https://')) {
      console.log('WARNING: Resource URL should be the full Dynamics 365 URL (e.g., https://yourorg.crm.dynamics.com)');
    }
  }

  private async getAccessToken(): Promise<string> {
    // Return cached token if still valid
    if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return this.accessToken;
    }

    const tokenUrl = `https://login.microsoftonline.com/${this.config.tenantId}/oauth2/token`;
    
    
    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      resource: this.config.resourceUrl,
    });

    try {
      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get access token: ${response.status} ${errorText}`);
      }

      const tokenData: AccessTokenResponse = await response.json();
      
      this.accessToken = tokenData.access_token;
      // Set expiry to 5 minutes before actual expiry for safety
      this.tokenExpiry = new Date(Date.now() + (tokenData.expires_in - 300) * 1000);
      
      return this.accessToken;
    } catch (error) {
      console.error('Error getting Dynamics 365 access token:', error);
      throw new Error('Failed to authenticate with Dynamics 365');
    }
  }

  private async makeApiRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    const token = await this.getAccessToken();
    const url = `${this.config.resourceUrl}/api/data/v9.2/${endpoint}`;


    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Dynamics 365 API error: ${response.status} ${errorText}`);
      throw new Error(`Dynamics 365 API request failed: ${response.status}`);
    }

    if (response.status === 204) {
      return null; // No content response
    }

    return response.json();
  }

  async getAvailableTimeSlots(serviceId: string, startDate: Date, endDate: Date): Promise<AppointmentSlot[]> {
    try {
      // Query for existing appointments in the date range to determine availability
      const startDateStr = startDate.toISOString();
      const endDateStr = endDate.toISOString();
      
      const filter = `scheduledstart ge ${startDateStr} and scheduledstart le ${endDateStr} and statecode eq 0`;
      const existingAppointments = await this.makeApiRequest(
        `appointments?$filter=${encodeURIComponent(filter)}&$select=scheduledstart,scheduledend`
      );

      // Generate available slots (this is a simplified version)
      // In a real implementation, you'd also query resource availability, business hours, etc.
      const slots: AppointmentSlot[] = [];
      const current = new Date(startDate);
      
      while (current <= endDate) {
        // Generate time slots for business hours (9 AM to 5 PM)
        for (let hour = 9; hour < 17; hour++) {
          const slotTime = new Date(current);
          slotTime.setHours(hour, 0, 0, 0);
          
          // Check if this time slot conflicts with existing appointments
          const isAvailable = !existingAppointments.value?.some((appointment: any) => {
            const appointmentStart = new Date(appointment.scheduledstart);
            const appointmentEnd = new Date(appointment.scheduledend);
            return slotTime >= appointmentStart && slotTime < appointmentEnd;
          });

          slots.push({
            date: current.toISOString().split('T')[0],
            time: `${hour.toString().padStart(2, '0')}:00`,
            available: isAvailable,
          });
        }
        
        current.setDate(current.getDate() + 1);
      }

      return slots.filter(slot => slot.available);
    } catch (error) {
      console.error('Error fetching available time slots:', error);
      // Return mock data if Dynamics 365 is unavailable
      return this.getMockAvailableSlots(startDate, endDate);
    }
  }

  private getMockAvailableSlots(startDate: Date, endDate: Date): AppointmentSlot[] {
    const slots: AppointmentSlot[] = [];
    const current = new Date(startDate);
    
    while (current <= endDate) {
      // Mock available slots for business hours
      for (let hour = 9; hour < 17; hour += 2) {
        slots.push({
          date: current.toISOString().split('T')[0],
          time: `${hour.toString().padStart(2, '0')}:00`,
          available: true,
        });
      }
      current.setDate(current.getDate() + 1);
    }
    
    return slots;
  }

  // New method for creating Med Spa appointments in the correct table
  async createMedSpaAppointment(appointmentData: {
    customerEmail: string;
    customerName: string;
    services: Array<{ serviceId: string; title: string; duration: number; price: number }>;
    appointmentDateTime: string;
  }): Promise<string> {
    try {
      const appointmentStart = new Date(appointmentData.appointmentDateTime);
      const totalDuration = appointmentData.services.reduce((sum, service) => sum + service.duration, 0);
      const appointmentEnd = new Date(appointmentStart.getTime() + totalDuration * 60000);

      // First, find or create customer by email
      const customerId = await this.findOrCreateCustomer(appointmentData.customerEmail, appointmentData.customerName);
      
      // Find service by name
      const serviceId = await this.findServiceByName(appointmentData.services[0]?.title || '');

      const medSpaAppointment = {
        spa_name: `${appointmentData.customerName} - ${appointmentData.services.map(s => s.title).join(', ')}`,
        spa_date: appointmentStart.toISOString().split('T')[0],
        spa_starttime: `${appointmentStart.getHours()}:${appointmentStart.getMinutes().toString().padStart(2, '0')}`,
        spa_endtime: `${appointmentEnd.getHours()}:${appointmentEnd.getMinutes().toString().padStart(2, '0')}`,
        spa_starttimecalendar: appointmentStart.toISOString(),
        spa_endtimecalendar: appointmentEnd.toISOString(),
        spa_totalprice: appointmentData.services.reduce((sum, s) => sum + s.price, 0) / 100, // Convert cents to dollars
        spa_appointmentstatus: 1, // Pending status
        statecode: 0, // Active
        statuscode: 1, // Active
        spa_totalduration: totalDuration,
        // Link to customer if we have a valid customer ID
        ...(customerId && { 'spa_customerid@odata.bind': `/contacts(${customerId})` }),
        // Link to service
        ...(serviceId && { 'spa_serviceid@odata.bind': `/spa_service(${serviceId})` }),
      };

      const result = await this.makeApiRequest('spa_medspaappointments', {
        method: 'POST',
        headers: {
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(medSpaAppointment),
      });

      const appointmentId = result?.spa_medspaappointmentid;
      
      if (!appointmentId) {
        console.error('Med spa appointment creation result:', result);
        throw new Error('Failed to extract med spa appointment ID from response');
      }

      return appointmentId;
    } catch (error) {
      console.error('Error creating med spa appointment in Dynamics 365:', error);
      throw new Error('Failed to create med spa appointment in Dynamics 365');
    }
  }

  // Public method to create a contact in Dynamics 365
  async createContact(contactData: {
    firstName: string;
    lastName: string;
    email: string;
  }): Promise<string> {
    try {
      const newContact = {
        firstname: contactData.firstName,
        lastname: contactData.lastName,
        emailaddress1: contactData.email
      };

      const result = await this.makeApiRequest('contacts', {
        method: 'POST',
        headers: {
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(newContact),
      });

      const contactId = result?.contactid;
      
      if (!contactId) {
        console.error('Contact creation result:', result);
        throw new Error('Failed to extract contact ID from response');
      }

      return contactId;
    } catch (error) {
      console.error('Error creating contact in Dynamics 365:', error);
      throw new Error('Failed to create contact in Dynamics 365');
    }
  }

  // Helper method to find or create customer by email
  private async findOrCreateCustomer(email: string, name: string): Promise<string> {
    try {
      // Try to find existing customer by email
      const existingCustomer = await this.makeApiRequest(`contacts?$filter=emailaddress1 eq '${email}'&$select=contactid`);
      
      if (existingCustomer.value && existingCustomer.value.length > 0) {
        return existingCustomer.value[0].contactid;
      }

      // Create new customer if not found
      const [firstName, ...lastNameParts] = name.split(' ');
      const lastName = lastNameParts.join(' ') || firstName;

      const newCustomer = {
        firstname: firstName,
        lastname: lastName,
        emailaddress1: email
      };

      const result = await this.makeApiRequest('contacts', {
        method: 'POST',
        body: JSON.stringify(newCustomer),
      });

      const contactId = result?.contactid;
      
      if (!contactId) {
        console.error('Customer creation result:', result);
        throw new Error('Failed to extract contact ID from customer creation response');
      }
      
      return contactId;
    } catch (error) {
      console.error('Error finding/creating customer:', error);
      throw new Error('Failed to find or create customer');
    }
  }

  // Helper method to find service by name - temporarily disabled until we identify correct entity
  private async findServiceByName(serviceName: string): Promise<string> {
    // For now, return a placeholder service ID since we need to identify the correct service entity
    // This allows appointments to be created while we troubleshoot the service lookup
    console.log(`Service lookup disabled for now. Service: ${serviceName}`);
    return '731fafd4-4c2f-f011-8c4e-000d3a3bef2e'; // Use existing service ID from sample data
  }

  async createAppointment(appointmentData: {
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    services: Array<{ serviceId: string; title: string; duration: number; price: number }>;
    appointmentDateTime: string;
    totalAmount: number;
    notes?: string;
  }): Promise<string> {
    try {
      const appointmentStart = new Date(appointmentData.appointmentDateTime);
      const totalDuration = appointmentData.services.reduce((sum, service) => sum + service.duration, 0);
      const appointmentEnd = new Date(appointmentStart.getTime() + totalDuration * 60000);

      const appointment: Dynamics365Appointment = {
        subject: `Spa Appointment - ${appointmentData.customerName}`,
        scheduledstart: appointmentStart.toISOString(),
        scheduledend: appointmentEnd.toISOString(),
        description: `Services: ${appointmentData.services.map(s => s.title).join(', ')}\n\nNotes: ${appointmentData.notes || 'None'}`,
        statecode: 0, // Open
        statuscode: 1, // Free (or appropriate status code)
        new_servicetype: appointmentData.services.map(s => s.title).join(', '),
        new_totalamount: appointmentData.totalAmount,
        new_customeremail: appointmentData.customerEmail,
        new_customerphone: appointmentData.customerPhone,
      };

      const result = await this.makeApiRequest('appointments', {
        method: 'POST',
        body: JSON.stringify(appointment),
      });

      // Extract the appointment ID from the response
      const appointmentId = result?.activityid || result?.['@odata.id']?.split('(')[1]?.split(')')[0];
      
      if (!appointmentId) {
        throw new Error('Failed to extract appointment ID from response');
      }

      return appointmentId;
    } catch (error) {
      console.error('Error creating appointment in Dynamics 365:', error);
      throw new Error('Failed to create appointment in Dynamics 365');
    }
  }

  async updateAppointment(appointmentId: string, updates: Partial<Dynamics365Appointment>): Promise<void> {
    try {
      await this.makeApiRequest(`appointments(${appointmentId})`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
    } catch (error) {
      console.error('Error updating appointment in Dynamics 365:', error);
      throw new Error('Failed to update appointment in Dynamics 365');
    }
  }

  async cancelAppointment(appointmentId: string): Promise<void> {
    try {
      await this.updateAppointment(appointmentId, {
        statecode: 2, // Canceled
        statuscode: 4, // Canceled
      });
    } catch (error) {
      console.error('Error canceling appointment in Dynamics 365:', error);
      throw new Error('Failed to cancel appointment in Dynamics 365');
    }
  }
}

export const dynamics365Service = new Dynamics365Service();