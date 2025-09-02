import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { X, ShoppingCart, Minus, Plus, Calendar } from "lucide-react";
import { Link } from "wouter";

export function Cart() {
  const { items, isOpen, setIsOpen, removeFromCart, totalAmount, totalItems, isLoading } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed left-0 top-0 h-full w-80 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 shadow-lg z-50">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-teal-600" />
            <h2 className="font-semibold text-lg">Booking Cart</h2>
            {totalItems > 0 && (
              <span className="bg-teal-600 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                {totalItems}
              </span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(false)}
            data-testid="button-close-cart"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="p-4 text-center text-gray-500">Loading cart...</div>
          ) : items.length === 0 ? (
            <div className="p-4 text-center">
              <ShoppingCart className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 mb-4">Your cart is empty</p>
              <p className="text-sm text-gray-400">
                Browse our services and add treatments to book an appointment
              </p>
            </div>
          ) : (
            <ScrollArea className="h-full">
              <div className="p-4 space-y-4">
                {items.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onRemove={() => removeFromCart(item.serviceId)}
                  />
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-700 p-4">
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold">Total:</span>
              <span className="font-bold text-lg text-teal-600">
                ${totalAmount.toFixed(2)}
              </span>
            </div>
            <Link href="/checkout">
              <Button 
                className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                data-testid="button-checkout"
                onClick={() => setIsOpen(false)}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Book Appointment
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

interface CartItemProps {
  item: {
    id: string;
    serviceId: string;
    quantity: number;
    service: {
      id: string;
      title: string;
      price: number;
      duration: number;
      image: string;
    };
  };
  onRemove: () => void;
}

function CartItem({ item, onRemove }: CartItemProps) {
  const { service } = item;

  return (
    <div className="flex gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg" data-testid={`cart-item-${service.id}`}>
      <img
        src={service.image}
        alt={service.title}
        className="w-16 h-16 object-cover rounded-md"
      />
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-sm leading-tight mb-1">{service.title}</h3>
        <p className="text-xs text-gray-500 mb-2">{service.duration || 0} minutes</p>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-teal-600">${service.price || 0}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
            data-testid={`button-remove-${service.id}`}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// Cart toggle button for the header
export function CartToggle() {
  const { setIsOpen, totalItems } = useCart();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setIsOpen(true)}
      className="relative"
      data-testid="button-open-cart"
    >
      <ShoppingCart className="h-5 w-5" />
      {totalItems > 0 && (
        <span className="absolute -top-2 -right-2 bg-teal-600 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
          {totalItems}
        </span>
      )}
    </Button>
  );
}