import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, Check, Star } from "lucide-react";
import { Link } from "wouter";
import type { Service } from "@shared/schema";

export default function ServiceDetail() {
  const { id } = useParams<{ id: string }>();
  
  const { data: service, isLoading, error } = useQuery<Service>({
    queryKey: ["/api/services", id],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-16">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-32 mb-8"></div>
            <div className="grid lg:grid-cols-2 gap-12">
              <div className="h-96 bg-muted rounded-xl"></div>
              <div className="space-y-4">
                <div className="h-8 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-32 bg-muted rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-bold text-destructive mb-4">Service Not Found</h1>
            <p className="text-muted-foreground mb-6">
              The service you're looking for doesn't exist or has been removed.
            </p>
            <Button asChild>
              <Link href="/services" data-testid="link-back-to-services">
                Back to Services
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-8">
        <Button asChild variant="ghost" className="mb-6">
          <Link href="/services" data-testid="link-back-to-services">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Services
          </Link>
        </Button>
      </div>

      {/* Service Details */}
      <section className="pb-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Image */}
            <div className="relative">
              <img 
                src={service.image} 
                alt={service.title}
                className="w-full h-96 lg:h-[500px] object-cover rounded-xl shadow-lg"
              />
              {service.featured === "true" && (
                <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                  <Star className="w-4 h-4 mr-1" />
                  Featured
                </Badge>
              )}
              {service.specialOffer && (
                <Badge className="absolute top-4 left-4 bg-accent text-accent-foreground">
                  Special Offer
                </Badge>
              )}
            </div>

            {/* Content */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl lg:text-4xl font-bold mb-2" data-testid="text-service-title">
                    {service.title}
                  </h1>
                  <Badge variant="secondary" className="text-sm">
                    {service.category}
                  </Badge>
                </div>
                {service.price && (
                  <div className="text-right">
                    <div className="text-3xl font-bold text-primary" data-testid="text-service-price">
                      ${service.price}
                    </div>
                    <p className="text-sm text-muted-foreground">Starting price</p>
                  </div>
                )}
              </div>

              <p className="text-lg text-muted-foreground mb-6" data-testid="text-service-short-description">
                {service.shortDescription}
              </p>

              {service.specialOffer && (
                <Card className="bg-accent/10 border-accent/20 mb-6">
                  <CardContent className="p-4">
                    <div className="flex items-center mb-2">
                      <Star className="w-5 h-5 text-accent mr-2" />
                      <span className="font-semibold text-accent">Special Offer</span>
                    </div>
                    <p className="text-accent" data-testid="text-service-special-offer">
                      {service.specialOffer}
                    </p>
                  </CardContent>
                </Card>
              )}

              <Separator className="my-6" />

              <div className="mb-6">
                <h2 className="text-2xl font-semibold mb-4">About This Treatment</h2>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-service-long-description">
                  {service.longDescription}
                </p>
              </div>

              {service.benefits && service.benefits.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold mb-4">Benefits</h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {service.benefits.map((benefit, index) => (
                      <div key={index} className="flex items-center">
                        <Check className="w-5 h-5 text-primary mr-3 flex-shrink-0" />
                        <span className="text-muted-foreground" data-testid={`text-benefit-${index}`}>
                          {benefit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => window.open(service.bookingUrl || "https://infusezen.zenoti.com/webstorenew/services", "_blank")}
                  className="cta-button text-primary-foreground flex-1"
                  data-testid="button-book-service"
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  Book This Service
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => window.open("tel:+1234567890", "_self")}
                  data-testid="button-call-consultation"
                >
                  Call for Consultation
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Services */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-16">Explore Other Services</h2>
          <div className="text-center">
            <Link href="/services" data-testid="link-view-all-services">
              <Button variant="outline" className="px-8 py-3">
                View All Services
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
