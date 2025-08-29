import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ServiceCard from "@/components/service-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Search, Clock, DollarSign } from "lucide-react";
import type { Service } from "@shared/schema";

export default function Services() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("all");

  const { data: services, isLoading } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  // Extract unique categories and subcategories from services
  const categoryData = services ? services.reduce((acc, service) => {
    const category = service.category;
    if (!acc[category]) {
      acc[category] = new Set();
    }
    // Add subcategory if it exists and is different from category
    if (service.subcategory && service.subcategory !== category) {
      acc[category].add(service.subcategory);
    }
    return acc;
  }, {} as Record<string, Set<string>>) : {};

  const categories = services ? ["all", ...Object.keys(categoryData).sort()] : ["all"];
  const subcategories = selectedCategory !== "all" && categoryData[selectedCategory] 
    ? ["all", ...Array.from(categoryData[selectedCategory]).sort()] 
    : ["all"];

  const filteredServices = services?.filter((service) => {
    const matchesSearch = service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (service.shortDescription || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (service.longDescription || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || service.category === selectedCategory;
    const matchesSubcategory = selectedSubcategory === "all" || service.subcategory === selectedSubcategory;
    return matchesSearch && matchesCategory && matchesSubcategory;
  });

  // Reset subcategory when category changes
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSelectedSubcategory("all");
  };

  // Get services count by category for badges
  const getCategoryCount = (category: string) => {
    if (category === "all") return services?.length || 0;
    return services?.filter(service => service.category === category).length || 0;
  };

  // Get services by category for display
  const getServicesByCategory = (category: string) => {
    if (category === "all") return services || [];
    return services?.filter(service => service.category === category) || [];
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="bg-card py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6" data-testid="text-services-page-title">
              Our Wellness Services
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Discover our comprehensive range of regenerative and functional healthcare solutions designed to optimize your health and well-being
            </p>
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <section className="py-6 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-services"
              />
            </div>
            
            {(searchTerm || selectedCategory !== "all" || selectedSubcategory !== "all") && (
              <Button
                variant="ghost"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("all");
                  setSelectedSubcategory("all");
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Category Navigation & Services */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="bg-card rounded-xl border border-border p-6 animate-pulse">
                  <div className="w-full h-48 bg-muted rounded-lg mb-4"></div>
                  <div className="h-6 bg-muted rounded mb-3"></div>
                  <div className="h-4 bg-muted rounded mb-2"></div>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : (
            <Tabs value={selectedCategory} onValueChange={handleCategoryChange} className="w-full">
              <TabsList className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 h-auto p-4 bg-gradient-to-r from-primary/5 to-secondary/5 border border-primary/20 rounded-xl">
                {categories.map((category) => {
                  const count = getCategoryCount(category);
                  const isActive = selectedCategory === category;
                  return (
                    <TabsTrigger 
                      key={category} 
                      value={category} 
                      className={`
                        flex flex-col items-center gap-2 p-4 rounded-lg transition-all duration-200 
                        border-2 min-h-[80px] shadow-sm hover:shadow-md transform hover:scale-[1.02]
                        ${isActive 
                          ? 'bg-primary text-primary-foreground border-primary shadow-lg scale-[1.02]' 
                          : 'bg-background/80 hover:bg-card border-border hover:border-primary/30'
                        }
                      `}
                      data-testid={`tab-category-${category.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <span className={`text-sm font-semibold text-center leading-tight ${
                        isActive ? 'text-primary-foreground' : 'text-foreground'
                      }`}>
                        {category === "all" ? "All Services" : category.replace(/EVEXIPEL/g, "").trim()}
                      </span>
                      <Badge 
                        variant={isActive ? "secondary" : "outline"} 
                        className={`text-xs px-2 py-1 font-medium ${
                          isActive 
                            ? 'bg-primary-foreground/20 text-primary-foreground border-primary-foreground/30' 
                            : 'bg-primary/10 text-primary border-primary/30'
                        }`}
                      >
                        {count} service{count !== 1 ? 's' : ''}
                      </Badge>
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {categories.map((category) => (
                <TabsContent key={category} value={category} className="mt-8">
                  {/* Subcategory Filter */}
                  {category !== "all" && subcategories.length > 1 && (
                    <div className="mb-8">
                      <h3 className="text-lg font-semibold mb-4 text-primary">Filter by Subcategory:</h3>
                      <div className="flex flex-wrap gap-3">
                        {subcategories.map((subcategory) => {
                          const isSelected = selectedSubcategory === subcategory;
                          return (
                            <Button
                              key={subcategory}
                              variant={isSelected ? "default" : "outline"}
                              size="sm"
                              onClick={() => setSelectedSubcategory(subcategory)}
                              className={`
                                transition-all duration-200 px-4 py-2 font-medium
                                ${isSelected 
                                  ? 'bg-primary text-primary-foreground shadow-md transform scale-[1.02]' 
                                  : 'border-primary/30 text-primary hover:bg-primary/10 hover:border-primary hover:shadow-sm'
                                }
                              `}
                              data-testid={`button-subcategory-${subcategory.toLowerCase().replace(/\s+/g, '-')}`}
                            >
                              {subcategory === "all" ? "All" : subcategory}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Results Count */}
                  <div className="mb-6">
                    <p className="text-muted-foreground" data-testid="text-results-count">
                      Showing {filteredServices?.length || 0} service{(filteredServices?.length || 0) !== 1 ? 's' : ''}
                      {selectedCategory !== "all" && ` in ${selectedCategory}`}
                      {selectedSubcategory !== "all" && ` > ${selectedSubcategory}`}
                      {searchTerm && ` matching "${searchTerm}"`}
                    </p>
                  </div>

                  {/* Services Grid */}
                  {filteredServices && filteredServices.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {filteredServices.map((service) => (
                        <ServiceCard 
                          key={service.id} 
                          service={service} 
                          featured={service.featured === "true"} 
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16">
                      <h3 className="text-2xl font-semibold mb-4" data-testid="text-no-results-title">
                        No services found
                      </h3>
                      <p className="text-muted-foreground mb-8">
                        {searchTerm 
                          ? "Try adjusting your search terms or explore other categories" 
                          : "No services available in this category"}
                      </p>
                      {searchTerm && (
                        <Button
                          onClick={() => {
                            setSearchTerm("");
                            setSelectedSubcategory("all");
                          }}
                          data-testid="button-reset-search"
                        >
                          Clear Search
                        </Button>
                      )}
                    </div>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Begin Your Wellness Journey?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Our team of experienced healthcare professionals is here to help you achieve your health and wellness goals
          </p>
          <Button 
            onClick={() => window.open("https://infusezen.zenoti.com/webstorenew/services", "_blank")}
            className="cta-button text-primary-foreground px-8 py-4 text-lg"
            data-testid="button-schedule-consultation"
          >
            Schedule Your Consultation
          </Button>
        </div>
      </section>
    </div>
  );
}
