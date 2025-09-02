import { Link } from "wouter";
import { Sparkles, Instagram, Facebook, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-foreground text-background py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">Infuse Zen Med Spa</span>
            </div>
            <p className="text-background/80 mb-4 max-w-md">
              Harmonizing regenerative and functional wellness with the beauty of nature. Creating transformative, personalized healthcare solutions for holistic well-being.
            </p>
            <div className="flex space-x-4">
              <a 
                href="https://www.instagram.com/infusezenmedspa" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground hover:bg-accent transition-colors"
                data-testid="link-instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a 
                href="#" 
                className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground hover:bg-accent transition-colors"
                data-testid="link-facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a 
                href="#" 
                className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground hover:bg-accent transition-colors"
                data-testid="link-youtube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Services</h4>
            <ul className="space-y-2 text-background/80">
              <li><Link href="/services/iv-nutritional-therapy" data-testid="footer-link-iv-therapy"><span className="hover:text-primary transition-colors">IV Therapy</span></Link></li>
              <li><Link href="/services/bioidentical-hormone-replacement" data-testid="footer-link-hormone-replacement"><span className="hover:text-primary transition-colors">Hormone Replacement</span></Link></li>
              <li><Link href="/services/ketamine-therapy" data-testid="footer-link-ketamine-therapy"><span className="hover:text-primary transition-colors">Ketamine Therapy</span></Link></li>
              <li><Link href="/services/morpheus8" data-testid="footer-link-morpheus8"><span className="hover:text-primary transition-colors">Morpheus8</span></Link></li>
              <li><Link href="/services/medical-weight-loss" data-testid="footer-link-weight-loss"><span className="hover:text-primary transition-colors">Weight Loss</span></Link></li>
              <li><Link href="/services" data-testid="footer-link-all-services"><span className="hover:text-primary transition-colors">All Services</span></Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-background/80">
              <li><Link href="/about" data-testid="footer-link-about"><span className="hover:text-primary transition-colors">About Us</span></Link></li>
              <li><Link href="/about" data-testid="footer-link-mission"><span className="hover:text-primary transition-colors">Our Mission</span></Link></li>
              <li><Link href="/contact" data-testid="footer-link-contact"><span className="hover:text-primary transition-colors">Contact</span></Link></li>
              <li><a href="#" className="hover:text-primary transition-colors" data-testid="footer-link-privacy">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary transition-colors" data-testid="footer-link-terms">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-background/20 mt-8 pt-8 text-center">
          <p className="text-background/60">
            Ã‚Â© 2024 Infuse Zen Med Spa. All rights reserved. | Saratoga Springs, Utah
          </p>
        </div>
      </div>
    </footer>
  );
}
