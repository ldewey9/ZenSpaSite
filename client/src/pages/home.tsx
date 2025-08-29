import { useQuery } from "@tanstack/react-query";
import HeroSection from "@/components/hero-section";
import ServiceCard from "@/components/service-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowRight, Heart, Eye, Leaf, Sprout, Syringe, Wind, Bone, PillBottle, Atom, Waves, Star } from "lucide-react";
import type { Service, SpecialOffer } from "@shared/schema";

export default function Home() {
  const { data: featuredServices, isLoading: servicesLoading } = useQuery<Service[]>({
    queryKey: ["/api/services/special-offers"],
  });

  const { data: specialOffers, isLoading: offersLoading } = useQuery<SpecialOffer[]>({
    queryKey: ["/api/special-offers/featured"],
  });

  const additionalServices = [
    { icon: Syringe, title: "PRP Therapy", description: "Platelet-rich plasma treatments for rejuvenation" },
    { icon: Leaf, title: "Microneedling", description: "Advanced skin renewal therapy" },
    { icon: Wind, title: "Oxygen Bar", description: "Pure oxygen therapy sessions" },
    { icon: Bone, title: "Chiropractic", description: "Dr. Lance Walker - 20+ years experience" },
    { icon: Heart, title: "Vaginal Rejuvenation", description: "Non-surgical pelvic floor restoration" },
    { icon: PillBottle, title: "Vitamin Injections", description: "Targeted nutritional supplementation" },
    { icon: Atom, title: "Ozone Therapy", description: "Advanced oxidative therapy" },
    { icon: Waves, title: "Facial Treatments", description: "HydraFacial and chemical peels" },
  ];

  const coreValues = [
    {
      icon: Heart,
      title: "Inclusivity",
      description: "Embracing and respecting the diversity of all individuals"
    },
    {
      icon: Eye,
      title: "Transparency",
      description: "Fostering an environment of honesty, trust, and open communication"
    },
    {
      icon: Leaf,
      title: "Sustainability",
      description: "Promoting practices that support the well-being of our planet"
    },
    {
      icon: Sprout,
      title: "Natural",
      description: "Nurturing beauty and wellness through holistic, nature-inspired approaches"
    }
  ];

  return (
    <div>
      <HeroSection />
      {/* Featured Services Section */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4" data-testid="text-services-title">
              Featured Services with Special Offers
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover our current promotions and special deals on wellness services
            </p>
          </div>
          <div className="text-center mt-12">
            <Button asChild variant="ghost" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 text-accent font-medium text-lg pt-[25px] pb-[25px]">
              <Link href="/services" data-testid="link-view-all-services">
                View All Services <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </div>


          {servicesLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-background rounded-xl border border-border p-6 animate-pulse">
                  <div className="w-full h-48 bg-muted rounded-lg mb-4"></div>
                  <div className="h-6 bg-muted rounded mb-3"></div>
                  <div className="h-4 bg-muted rounded mb-2"></div>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : featuredServices && featuredServices.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 pt-[25px] pb-[25px]">
              {featuredServices.map((service) => (
                <ServiceCard key={service.id} service={service} featured />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                No special offers currently available. Check back soon for amazing deals!
              </p>
            </div>
          )}


        </div>
      </section>
      {/* Additional Services */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl lg:text-4xl font-bold text-center mb-16" data-testid="text-additional-services-title">
            Additional Wellness Offerings
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {additionalServices.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card key={index} className="bg-card border-border hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <Icon className="w-8 h-8 text-primary mx-auto mb-4" />
                    <h3 className="font-semibold mb-2" data-testid={`text-additional-service-title-${index}`}>
                      {service.title}
                    </h3>
                    <p className="text-sm text-muted-foreground" data-testid={`text-additional-service-description-${index}`}>
                      {service.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
      {/* Mission & Values */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold mb-6" data-testid="text-mission-title">
                Our Mission & Values
              </h2>
              <p className="text-xl text-muted-foreground">
                Dedicated to harmonizing regenerative and functional wellness with the beauty of nature
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <img 
                  src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                  alt="Zen spa environment with natural elements" 
                  className="rounded-xl shadow-lg w-full"
                />
              </div>
              <div>
                <p className="text-lg text-muted-foreground mb-8" data-testid="text-mission-description">
                  At Infuse Zen Med Spa, we are dedicated to harmonizing regenerative and functional wellness with the beauty of nature, creating a space that is inclusive and open to all. Our mission is to provide transformative, personalized healthcare solutions that empower individuals to achieve holistic well-being and rejuvenation.
                </p>

                <h3 className="text-2xl font-semibold mb-6">Our Core Values</h3>
                <div className="space-y-4">
                  {coreValues.map((value, index) => {
                    const Icon = value.icon;
                    return (
                      <div key={index} className="flex items-start">
                        <Icon className="w-6 h-6 text-primary mr-3 mt-1 flex-shrink-0" />
                        <div>
                          <h4 className="font-semibold mb-1" data-testid={`text-value-title-${index}`}>
                            {value.title}
                          </h4>
                          <p className="text-muted-foreground" data-testid={`text-value-description-${index}`}>
                            {value.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Special Offers */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4" data-testid="text-specials-title">
              Current Specials
            </h2>
            <p className="text-xl text-muted-foreground">
              Limited time offers to help you begin your wellness journey
            </p>
          </div>

          {offersLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-card rounded-xl border border-border p-8 animate-pulse">
                  <div className="h-6 bg-muted rounded mb-4"></div>
                  <div className="h-4 bg-muted rounded mb-6"></div>
                  <div className="h-8 bg-muted rounded mb-4"></div>
                  <div className="h-10 bg-muted rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {specialOffers?.map((offer) => (
                <Card key={offer.id} className={`border-border relative overflow-hidden ${offer.id === 'stem-cell-treatment' ? 'bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20' : 'bg-card'}`}>
                  <CardContent className="p-8">
                    {offer.conditions && (
                      <Badge className="absolute top-4 right-4 bg-accent text-accent-foreground text-xs">
                        {offer.conditions}
                      </Badge>
                    )}
                    
                    {offer.id === 'stem-cell-treatment' && (
                      <div className="text-center mb-4">
                        <Star className="w-8 h-8 text-primary mx-auto" />
                      </div>
                    )}
                    
                    <h3 className="text-2xl font-bold mb-4" data-testid={`text-offer-title-${offer.id}`}>
                      {offer.title}
                    </h3>
                    
                    <p className="text-muted-foreground mb-6" data-testid={`text-offer-description-${offer.id}`}>
                      {offer.description}
                    </p>
                    
                    <div className="mb-4">
                      {offer.discountPrice && (
                        <div className="text-3xl font-bold text-primary" data-testid={`text-offer-price-${offer.id}`}>
                          ${offer.discountPrice}
                          {offer.originalPrice && (
                            <span className="text-lg text-muted-foreground line-through ml-2">
                              ${offer.originalPrice}
                            </span>
                          )}
                        </div>
                      )}
                      {offer.discountPercentage && !offer.discountPrice && (
                        <div className="text-4xl font-bold text-primary" data-testid={`text-offer-percentage-${offer.id}`}>
                          {offer.discountPercentage}% OFF
                        </div>
                      )}
                      {offer.conditions && (
                        <p className="text-sm text-muted-foreground mt-2">*{offer.conditions}</p>
                      )}
                    </div>
                    
                    <Button 
                      onClick={() => window.open("https://infusezen.zenoti.com/webstorenew/services", "_blank")}
                      className="w-full cta-button text-primary-foreground"
                      data-testid={`button-offer-book-${offer.id}`}
                    >
                      {offer.id === 'ketamine-package' ? 'Learn More' : 
                       offer.id === 'stem-cell-treatment' ? 'Schedule Consultation' : 'Book Now'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
