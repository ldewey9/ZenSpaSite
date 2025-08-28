import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Calendar, Play } from "lucide-react";

export default function HeroSection() {
  const handleBookConsultation = () => {
    window.open("https://infusezen.zenoti.com/webstorenew/services", "_blank");
  };

  return (
    <section className="hero-bg py-20 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-6">
            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 mb-4">
              <Sparkles className="w-4 h-4 mr-2" />
              Find Your Zen
            </Badge>
          </div>
          
          <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight fade-in" data-testid="text-hero-title">
            Regenerative and <br />
            <span className="text-primary">Functional Healthcare</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto fade-in" data-testid="text-hero-subtitle">
            Harmonizing regenerative and functional wellness with the beauty of nature, creating transformative, personalized healthcare solutions.
          </p>
          
          {/* Special Offer Banner */}
          <div className="bg-accent/10 border border-accent/20 rounded-xl p-6 mb-8 fade-in">
            <div className="flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5 text-accent mr-2" />
              <span className="text-accent font-semibold" data-testid="text-offer-badge">Limited Time Offer</span>
            </div>
            <h3 className="text-2xl font-bold text-accent mb-2" data-testid="text-offer-title">
              Stem Cell Treatments Available
            </h3>
            <p className="text-lg font-semibold text-accent" data-testid="text-offer-discount">25% OFF*</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center fade-in">
            <Button 
              onClick={handleBookConsultation}
              className="cta-button text-primary-foreground px-8 py-4 text-lg"
              data-testid="button-book-consultation"
            >
              <Calendar className="w-5 h-5 mr-2" />
              Book Consultation
            </Button>
            <Button 
              variant="outline" 
              className="bg-card text-foreground border-border px-8 py-4 text-lg hover:bg-muted"
              data-testid="button-learn-more"
            >
              <Play className="w-5 h-5 mr-2" />
              Learn More
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
