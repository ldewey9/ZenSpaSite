import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Eye, Leaf, Sprout, Users, Award, Clock, MapPin } from "lucide-react";

export default function About() {
  const coreValues = [
    {
      icon: Heart,
      title: "Inclusivity",
      description: "Embracing and respecting the diversity of all individuals, creating a welcoming space where everyone feels valued and accepted."
    },
    {
      icon: Eye,
      title: "Transparency",
      description: "Fostering an environment of honesty, trust, and open communication in all our interactions and treatment approaches."
    },
    {
      icon: Leaf,
      title: "Sustainability",
      description: "Promoting practices that support the well-being of our planet and future generations through eco-conscious choices."
    },
    {
      icon: Sprout,
      title: "Natural",
      description: "Nurturing beauty and wellness through holistic, nature-inspired approaches that work in harmony with your body."
    }
  ];

  const teamHighlights = [
    {
      icon: Award,
      title: "Expert Care",
      description: "Dr. Lance Walker brings over 20 years of chiropractic experience to our wellness team."
    },
    {
      icon: Users,
      title: "Comprehensive Team",
      description: "Our multidisciplinary team includes medical professionals, wellness specialists, and support staff."
    },
    {
      icon: Clock,
      title: "Personalized Approach",
      description: "Every treatment plan is tailored to your unique health goals and wellness journey."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-card py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6" data-testid="text-about-title">
              About Infuse Zen Med Spa
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Dedicated to harmonizing regenerative and functional wellness with the beauty of nature, creating a space that is inclusive and open to all.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold mb-6" data-testid="text-mission-title">
                  Our Mission
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6" data-testid="text-mission-description">
                  At Infuse Zen Med Spa, we are dedicated to harmonizing regenerative and functional wellness with the beauty of nature, creating a space that is inclusive and open to all. Our mission is to provide transformative, personalized healthcare solutions that empower individuals to achieve holistic well-being and rejuvenation.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Through a fusion of advanced regenerative therapies, natural health practices, and a welcoming atmosphere, we strive to inspire inner balance and outward radiance for each and every guest. Driven by a commitment to integrity and excellence, we aim to cultivate a community where every individual can embark on a journey of self-discovery, renewal, and enduring vitality.
                </p>
              </div>
              <div>
                <img 
                  src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                  alt="Peaceful spa environment with natural elements" 
                  className="rounded-xl shadow-lg w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-6" data-testid="text-values-title">
              Our Core Values
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              These fundamental principles guide every aspect of our practice and shape the experience we create for our patients
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {coreValues.map((value, index) => {
              const Icon = value.icon;
              return (
                <Card key={index} className="border-border text-center">
                  <CardContent className="p-6">
                    <Icon className="w-12 h-12 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-3" data-testid={`text-value-title-${index}`}>
                      {value.title}
                    </h3>
                    <p className="text-muted-foreground" data-testid={`text-value-description-${index}`}>
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team & Expertise */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold mb-6" data-testid="text-team-title">
                Expert Care & Expertise
              </h2>
              <p className="text-xl text-muted-foreground">
                Our dedicated team brings together years of experience and specialized knowledge in regenerative medicine and functional wellness
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 mb-12">
              {teamHighlights.map((highlight, index) => {
                const Icon = highlight.icon;
                return (
                  <div key={index} className="text-center">
                    <Icon className="w-16 h-16 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-3" data-testid={`text-highlight-title-${index}`}>
                      {highlight.title}
                    </h3>
                    <p className="text-muted-foreground" data-testid={`text-highlight-description-${index}`}>
                      {highlight.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-8 text-center">
                <h3 className="text-2xl font-bold mb-4">Meet Dr. Lance Walker</h3>
                <p className="text-lg text-muted-foreground mb-6">
                  With over 20 years of experience in chiropractic care, Dr. Walker brings extensive expertise in spinal health and musculoskeletal wellness to our team. His patient-centered approach and commitment to holistic healing align perfectly with our mission of comprehensive wellness care.
                </p>
                <Button 
                  onClick={() => window.open("https://infusezen.zenoti.com/webstorenew/services", "_blank")}
                  className="cta-button text-primary-foreground"
                  data-testid="button-meet-dr-walker"
                >
                  Schedule with Dr. Walker
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Location & Community */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <img 
                  src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                  alt="Modern spa facility" 
                  className="rounded-xl shadow-lg w-full"
                />
              </div>
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold mb-6" data-testid="text-location-title">
                  Located in Saratoga Springs
                </h2>
                <div className="flex items-start mb-4">
                  <MapPin className="w-6 h-6 text-primary mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                      Our beautiful facility is conveniently located in Saratoga Springs, Utah, providing a peaceful and accessible environment for your wellness journey.
                    </p>
                    <p className="text-lg text-muted-foreground leading-relaxed">
                      We're committed to serving our local community and beyond, creating a space where individuals from all walks of life can access cutting-edge regenerative healthcare in a welcoming, inclusive environment.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">Ready to Begin Your Wellness Journey?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Experience the difference of personalized, holistic healthcare. Schedule your consultation today and discover how we can help you achieve optimal health and vitality.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => window.open("https://infusezen.zenoti.com/webstorenew/services", "_blank")}
              className="cta-button text-primary-foreground px-8 py-4 text-lg"
              data-testid="button-schedule-consultation"
            >
              Schedule Your Consultation
            </Button>
            <Button 
              variant="outline"
              onClick={() => window.location.href = "/contact"}
              className="px-8 py-4 text-lg"
              data-testid="button-contact-us"
            >
              Contact Us
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
