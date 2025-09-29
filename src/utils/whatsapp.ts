import { Shop, DeliveryItem, Product } from '../App';
import { formatCurrency } from './formatters';

export interface WhatsAppMessage {
  phone: string;
  message: string;
  isValid: boolean;
}

export function generateWhatsAppMessage(
  shop: Shop, 
  items: DeliveryItem[], 
  products: Product[], 
  total: number,
  deliveryDate: string
): WhatsAppMessage {
  // Check if shop has a valid phone number
  if (!shop.phone || shop.phone.trim() === '') {
    return {
      phone: '',
      message: '',
      isValid: false
    };
  }

  // Clean phone number (remove spaces, dashes, etc.)
  const cleanPhone = shop.phone.replace(/[\s\-\(\)]/g, '');
  
  // Check if phone number is valid (should be 10 digits for Indian numbers)
  if (!/^\d{10}$/.test(cleanPhone)) {
    return {
      phone: '',
      message: '',
      isValid: false
    };
  }

  // Format date
  const formattedDate = new Date(deliveryDate).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Generate message
  let message = `Hello ${shop.owner_name || shop.name},\n\n`;
  message += `Your today's order (${formattedDate}):\n\n`;
  
  // Add milk packets info
  items.forEach(item => {
    const product = products.find(p => p.id === item.milkTypeId);
    if (product) {
      message += `• ${product.name} - ${item.quantity} packets × ₹${product.price} = ₹${formatCurrency(item.quantity * product.price)}\n`;
    }
  });
  
  message += `\nTotal Amount: ₹${formatCurrency(total)}\n`;
  message += `To be paid: ₹${formatCurrency(total)}\n\n`;
  message += `Thank you for your business! 🥛`;

  return {
    phone: cleanPhone,
    message,
    isValid: true
  };
}

export function openWhatsApp(phone: string, message: string): void {
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${phone}?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank');
}
