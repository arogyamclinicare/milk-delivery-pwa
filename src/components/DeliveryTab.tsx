import { useState, useMemo, useEffect } from 'react';
import { Shop, Product, DeliveryItem } from '../App';
import { formatCurrency } from '../utils/formatters';
import { Button } from './ui/button';
// import { Card, CardContent } from './ui/card';
// import { Separator } from './ui/separator';
// import { Badge } from './ui/badge';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

interface DeliveryTabProps {
  shop: Shop;
  products: Product[];
  onSave: (shopId: string, items: DeliveryItem[], total: number) => void;
}

interface QuantityStepperProps {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
}

function QuantityStepper({ value, onValueChange, min = 0, max = 500 }: QuantityStepperProps) {
  const [inputValue, setInputValue] = useState(value.toString());
  
  useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputVal = e.target.value;
    setInputValue(inputVal);
    
    const newValue = parseInt(inputVal) || 0;
    if (newValue >= min && newValue <= max) {
      onValueChange(newValue);
    } else if (inputVal === '') {
      onValueChange(0);
    }
  };

  const handleInputBlur = () => {
    if (inputValue === '' || parseInt(inputValue) < min) {
      setInputValue(value.toString());
    }
  };

  return (
    <div className="flex items-center space-x-1">
      <Button
        variant="outline"
        size="icon"
        className="h-7 w-7 shrink-0 border-primary/20 hover:bg-primary-50 hover:border-primary/40"
        onClick={() => onValueChange(Math.max(min, value - 1))}
        disabled={value <= min}
      >
        <Minus className="h-3 w-3 text-primary" />
      </Button>
      
      <div className="w-12 text-center">
        <input
          type="number"
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          className="w-full text-center border border-border rounded bg-background font-semibold text-sm focus:outline-none focus:border-primary text-primary p-1"
          min={min}
          max={max}
          placeholder="0"
        />
      </div>
      
      <Button
        variant="outline"
        size="icon"
        className="h-7 w-7 shrink-0 border-primary/20 hover:bg-primary-50 hover:border-primary/40"
        onClick={() => onValueChange(Math.min(max, value + 1))}
        disabled={value >= max}
      >
        <Plus className="h-3 w-3 text-primary" />
      </Button>
    </div>
  );
}

export function DeliveryTab({ shop, products, onSave }: DeliveryTabProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>(
    Object.fromEntries(products.map(p => [p.id, 0]))
  );


  const { grandTotal, hasItems } = useMemo(() => {
    const subtotal = products.reduce((sum, product) => {
      const quantity = quantities[product.id] || 0;
      return sum + (product.price * quantity);
    }, 0);
    
    const hasItems = Object.values(quantities).some(q => q > 0);
    
    return {
      grandTotal: subtotal,
      hasItems
    };
  }, [quantities, products]);

  const updateQuantity = (milkTypeId: string, quantity: number) => {
    setQuantities(prev => ({
      ...prev,
      [milkTypeId]: quantity
    }));
  };

  const clearAll = () => {
    setQuantities(Object.fromEntries(products.map(p => [p.id, 0])));
  };

  const handleSave = () => {
    const items: DeliveryItem[] = Object.entries(quantities)
      .filter(([, quantity]) => quantity > 0)
      .map(([milkTypeId, quantity]) => ({ 
        milkTypeId, 
        quantity,
        pricePerPacket: products.find(p => p.id === milkTypeId)?.price || 0
      }));
    
    if (items.length > 0) {
      // Save the delivery
      onSave(shop.id, items, grandTotal);
      toast.success(`✅ Delivery saved for ${shop.name}!`);
      clearAll();
    }
  };


  return (
    <>
      <div className="h-full flex flex-col">
        {/* Product List - Ultra Compact & Scrollable */}
        <div className="flex-1 overflow-y-auto px-3">
          <div className="space-y-1">
            {products.map((product) => {
              const quantity = quantities[product.id] || 0;
              
              return (
                <div 
                  key={product.id} 
                  className={`flex items-center justify-between py-2 px-3 border rounded-lg transition-all duration-200 ${
                    quantity > 0 
                      ? 'border-delivery/40 bg-gradient-to-r from-delivery-light/50 to-delivery-light/30 shadow-sm' 
                      : 'border-border bg-card hover:bg-muted/20'
                  }`}
                >
                  {/* Product Info - Left */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">{product.name}</h3>
                    <p className="text-xs text-muted-foreground">{formatCurrency(product.price)} each</p>
                  </div>
                  
                  {/* Quantity Stepper - Right */}
                  <div className="ml-3 shrink-0">
                    <QuantityStepper
                      value={quantity}
                      onValueChange={(value) => updateQuantity(product.id, value)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Enhanced Save Button Section */}
        <div className="px-3 pb-3 pt-2 bg-gradient-to-t from-card via-card to-transparent border-t border-border/50 space-y-2">
          {/* Current Total Display - Compact */}
          {hasItems && (
            <div className="bg-gradient-to-r from-delivery-light to-success-50 border border-delivery/20 rounded-lg p-3">
              <div className="text-center space-y-1">
                <span className="text-xs text-delivery font-medium">Total</span>
                <div className="text-xl font-bold text-delivery">{formatCurrency(grandTotal)}</div>
              </div>
            </div>
          )}
          
          {/* Save Button - Compact */}
          <Button
            onClick={handleSave}
            disabled={!hasItems}
            className={`w-full h-11 font-semibold transition-all duration-200 ${
              hasItems 
                ? 'bg-gradient-to-r from-delivery to-success-600 hover:from-success-600 hover:to-delivery shadow-lg' 
                : ''
            }`}
          >
            Save Delivery
          </Button>
          
          {/* Clear Button - Secondary */}
          {hasItems && (
            <Button
              variant="outline"
              onClick={clearAll}
              className="w-full h-8 border-destructive/20 text-destructive hover:bg-destructive-50 text-xs"
              size="sm"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </div>

  </>
  );
}