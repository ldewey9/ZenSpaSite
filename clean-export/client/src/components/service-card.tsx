import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, DollarSign, ShoppingCart } from "lucide-react";
import type { Service } from "@shared/schema";
import { useCart } from "@/contexts/CartContext";

interface ServiceCardProps {
  service: Service;
  featured?: boolean;
}

export default function ServiceCard({ service, featured = false }: ServiceCardProps) {
  const { addToCart } = useCart();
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
            {service.price && service.price > 0 && (
              <span className="text-lg font-bold text-primary" data-testid={`text-service-price-${service.id}`}>
                ${service.price}
              </span>
            )}
          </div>
          
          {/* Category and Duration Info */}
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge variant="outline" className="text-xs">
              {service.category}
            </Badge>
            {service.subcategory && service.subcategory !== service.category && (
              <Badge variant="secondary" className="text-xs">
                {service.subcategory}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
            {service.duration && service.duration > 0 && (
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{service.duration} min</span>
              </div>
            )}
            {service.price && service.price > 0 && (
              <div className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                <span>${service.price}</span>
              </div>
            )}
          </div>
          
          <p className="text-muted-foreground mb-4" data-testid={`text-service-description-${service.id}`}>
            {service.shortDescription || service.longDescription || "Professional healthcare service"}
          </p>
          
          {service.specialOffer && (
            <div className="bg-accent/10 p-3 rounded-lg mb-4">
              <p className="text-sm text-accent font-medium" data-testid={`text-service-offer-${service.id}`}>
                {service.specialOffer}
              </p>
            </div>
          )}
          
          <div className="space-y-3">
            <Link href={`/services/${service.id}`} data-testid={`link-service-detail-${service.id}`}>
              <Button variant="ghost" className="text-primary hover:text-accent p-0 w-full justify-center">
                Learn More <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            
            <div className="flex gap-2">
              <Button 
                onClick={() => addToCart(service.id)}
                variant="outline"
                size="sm"
                className="flex-1 border-teal-600 text-teal-600 hover:bg-teal-50"
                data-testid={`button-add-to-cart-${service.id}`}
              >
                <ShoppingCart className="w-4 h-4 mr-1" />
                Add to Cart
              </Button>
              
              <Button 
                onClick={() => window.open(service.bookingUrl || "https://infusezen.zenoti.com/webstorenew/services", "_blank")}
                size="sm"
                className="flex-1 cta-button text-primary-foreground"
                data-testid={`button-book-service-${service.id}`}
              >
                Book Now
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
