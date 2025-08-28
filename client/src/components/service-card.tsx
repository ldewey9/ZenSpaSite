import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import type { Service } from "@shared/schema";

interface ServiceCardProps {
  service: Service;
  featured?: boolean;
}

export default function ServiceCard({ service, featured = false }: ServiceCardProps) {
  return (
    <Card className={`service-card bg-background border-border ${featured ? 'border-primary/20' : ''}`}>
      <CardContent className="p-0">
        <div className="relative">
          <img 
            src={service.image} 
            alt={service.title}
            className="w-full h-48 object-cover rounded-t-lg"
          />
          {featured && (
            <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
              Featured
            </Badge>
          )}
          {service.specialOffer && (
            <Badge className="absolute top-4 left-4 bg-accent text-accent-foreground">
              Special Offer
            </Badge>
          )}
        </div>
        
        <div className="p-6">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-xl font-semibold" data-testid={`text-service-title-${service.id}`}>
              {service.title}
            </h3>
            {service.price && (
              <span className="text-lg font-bold text-primary" data-testid={`text-service-price-${service.id}`}>
                ${service.price}
              </span>
            )}
          </div>
          
          <p className="text-muted-foreground mb-4" data-testid={`text-service-description-${service.id}`}>
            {service.shortDescription}
          </p>
          
          {service.specialOffer && (
            <div className="bg-accent/10 p-3 rounded-lg mb-4">
              <p className="text-sm text-accent font-medium" data-testid={`text-service-offer-${service.id}`}>
                {service.specialOffer}
              </p>
            </div>
          )}
          
          <div className="flex justify-between items-center">
            <Link href={`/services/${service.id}`} data-testid={`link-service-detail-${service.id}`}>
              <Button variant="ghost" className="text-primary hover:text-accent p-0">
                Learn More <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            
            <Button 
              onClick={() => window.open(service.bookingUrl || "https://infusezen.zenoti.com/webstorenew/services", "_blank")}
              size="sm"
              className="cta-button text-primary-foreground"
              data-testid={`button-book-service-${service.id}`}
            >
              Book Now
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
