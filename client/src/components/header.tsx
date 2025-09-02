import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, User, LogOut, Calendar } from "lucide-react";
import logoUrl from "@assets/generated_images/Med_spa_logo_design_7c09dd53.png";
import { CartToggle } from "@/components/Cart";
import { useAuth } from "@/hooks/useAuth";

export default function Header() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, user, isLoading } = useAuth();

  const navigationItems = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  const serviceCategories = [
    {
      title: "Regenerative Medicine",
      items: [
        { href: "/services/iv-nutritional-therapy", label: "IV Nutritional Therapy" },
        { href: "/services/prp-therapy", label: "PRP Therapy" },
        { href: "/services/ozone-therapy", label: "Ozone Therapy" },
      ]
    },
    {
      title: "Hormone & Mental Health",
      items: [
        { href: "/services/bioidentical-hormone-replacement", label: "Hormone Replacement" },
        { href: "/services/ketamine-therapy", label: "Ketamine Therapy" },
      ]
    },
    {
      title: "Aesthetic Medicine",
      items: [
        { href: "/services/morpheus8", label: "Morpheus8" },
        { href: "/services/microneedling", label: "Microneedling" },
      ]
    },
  ];

  const handleBookNow = () => {
    // TODO: Integrate with Power Pages booking portal
    window.open("https://infusezenbooking.powerappsportals.com/AllServices/?locationId=null&activeCategoryId=e7c4474a-b32a-f011-8c4e-000d3a36c3c3", "_blank");
  };

  return (
    <header className="bg-card shadow-sm sticky top-0 z-50">
      <nav className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" data-testid="link-home">
          <div className="flex items-center space-x-3">
            <img 
              src={logoUrl} 
              alt="Infuse Zen Med Spa" 
              className="h-12 w-auto" 
            />
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center space-x-8">
          <NavigationMenu>
            <NavigationMenuList>
              {navigationItems.map((item) => (
                <NavigationMenuItem key={item.href}>
                  <NavigationMenuLink
                    href={item.href}
                    className={`text-muted-foreground hover:text-primary transition-colors px-3 py-2 ${
                      location === item.href ? "text-primary" : ""
                    }`}
                    data-testid={`link-${item.label.toLowerCase()}`}
                  >
                    {item.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
              
              <NavigationMenuItem>
                <NavigationMenuTrigger data-testid="button-services-menu">Services</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-[600px] p-4">
                    <div className="grid grid-cols-3 gap-6">
                      {serviceCategories.map((category) => (
                        <div key={category.title}>
                          <h4 className="font-semibold mb-3 text-sm">{category.title}</h4>
                          <ul className="space-y-2">
                            {category.items.map((service) => (
                              <li key={service.href}>
                                <NavigationMenuLink 
                                  href={service.href}
                                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                                  data-testid={`link-service-${service.label.toLowerCase().replace(/\s+/g, '-')}`}
                                >
                                  {service.label}
                                </NavigationMenuLink>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 pt-4 border-t">
                      <NavigationMenuLink 
                        href="/services"
                        className="text-sm font-medium text-primary hover:text-accent transition-colors"
                        data-testid="link-all-services"
                      >
                        View All Services Ã¢Â†Â’
                      </NavigationMenuLink>
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <div className="flex items-center space-x-4">
          <CartToggle />
          
          {/* Auth Menu */}
          {!isLoading && (
            <>
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2" data-testid="button-user-menu">
                      {user?.profileImageUrl ? (
                        <img 
                          src={user.profileImageUrl} 
                          alt="Profile" 
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      ) : (
                        <User className="h-5 w-5" />
                      )}
                      <span className="hidden md:inline">
                        {user?.firstName || 'Account'}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>
                      {user?.firstName && user?.lastName 
                        ? `${user.firstName} ${user.lastName}`
                        : user?.email || 'My Account'
                      }
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/appointments" data-testid="link-my-appointments">
                        <Calendar className="h-4 w-4 mr-2" />
                        My Appointments
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={async () => {
                        try {
                          await fetch("/api/logout", { method: "POST" });
                          window.location.reload();
                        } catch (error) {
                          console.error("Logout failed:", error);
                        }
                      }}
                      data-testid="link-logout"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Log Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button 
                  asChild
                  variant="outline" 
                  className="hidden md:flex"
                  data-testid="button-login-header"
                >
                  <Link href="/auth">Log In</Link>
                </Button>
              )}
            </>
          )}
          
          <Button 
            onClick={handleBookNow}
            className="cta-button text-primary-foreground"
            data-testid="button-book-now"
          >
            Book Now
          </Button>
          
          {/* Mobile Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <div className="flex flex-col space-y-6 mt-8">
                {navigationItems.map((item) => (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    data-testid={`mobile-link-${item.label.toLowerCase()}`}
                  >
                    <span className={`text-lg ${location === item.href ? "text-primary font-semibold" : "text-muted-foreground"} hover:text-primary transition-colors`}>
                      {item.label}
                    </span>
                  </Link>
                ))}
                
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg">Services</h4>
                  {serviceCategories.map((category) => (
                    <div key={category.title} className="space-y-2">
                      <h5 className="font-medium text-sm text-muted-foreground">{category.title}</h5>
                      {category.items.map((service) => (
                        <Link 
                          key={service.href} 
                          href={service.href}
                          onClick={() => setIsOpen(false)}
                          data-testid={`mobile-link-service-${service.label.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <span className="block text-sm text-muted-foreground hover:text-primary transition-colors ml-4">
                            {service.label}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ))}
                  <Link 
                    href="/services"
                    onClick={() => setIsOpen(false)}
                    data-testid="mobile-link-all-services"
                  >
                    <span className="text-sm font-medium text-primary hover:text-accent transition-colors">
                      View All Services Ã¢Â†Â’
                    </span>
                  </Link>
                </div>
                
                {/* Mobile Auth */}
                {!isLoading && (
                  <>
                    {isAuthenticated ? (
                      <div className="border-t pt-4 space-y-3">
                        <div className="text-sm text-muted-foreground">
                          {user?.firstName && user?.lastName 
                            ? `${user.firstName} ${user.lastName}`
                            : user?.email || 'Account'
                          }
                        </div>
                        <Link 
                          href="/appointments"
                          onClick={() => setIsOpen(false)}
                          data-testid="mobile-link-appointments"
                        >
                          <span className="text-sm text-muted-foreground hover:text-primary transition-colors">
                            My Appointments
                          </span>
                        </Link>
                        <button 
                          onClick={async () => {
                            try {
                              await fetch("/api/logout", { method: "POST" });
                              window.location.reload();
                            } catch (error) {
                              console.error("Logout failed:", error);
                            }
                          }}
                          className="text-sm text-muted-foreground hover:text-primary transition-colors text-left"
                          data-testid="mobile-link-logout"
                        >
                          Log Out
                        </button>
                      </div>
                    ) : (
                      <Button 
                        asChild
                        variant="outline" 
                        className="w-full"
                        onClick={() => setIsOpen(false)}
                        data-testid="mobile-button-login"
                      >
                        <Link href="/auth">Log In</Link>
                      </Button>
                    )}
                  </>
                )}

                <Button 
                  onClick={() => { handleBookNow(); setIsOpen(false); }}
                  className="w-full cta-button text-primary-foreground"
                  data-testid="mobile-button-book-now"
                >
                  Book Now
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
