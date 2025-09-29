// import { useState } from 'react';
import { Shop, Product, Delivery, DailyNote, DeliveryItem } from '../App';
import { formatCurrency } from '../utils/formatters';
// import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { DeliveryTab } from './DeliveryTab';
import { PaymentTab } from './PaymentTab';
import { NewPaymentSystem } from './NewPaymentSystem';
import { HistoryTab } from './HistoryTab';
import { NotesTab } from './NotesTab';
import { MapPin, Clock, TrendingUp, DollarSign, Phone, User, Route } from 'lucide-react';

interface ShopDetailProps {
  shop: Shop;
  defaultTab: 'delivery' | 'payment' | 'notes' | 'history';
  deliveries: Delivery[];
  dailyNotes: DailyNote[];
  products: Product[];
  selectedDate: string;
  onSaveDelivery: (shopId: string, items: DeliveryItem[], total: number) => void;
  onUpdatePayment: (deliveryId: string, paymentStatus: 'paid' | 'pending' | 'partial', paymentAmount: number) => void;
  onSaveNote: (note: string) => void;
  onNavigateBack: () => void;
  onSavePendingNote?: (shopId: string, amount: number, reason: string, notes: string, deliveryId?: string) => void;
  pendingNotes?: any[];
}

export function ShopDetail({
  shop,
  defaultTab,
  deliveries,
  dailyNotes,
  products,
  selectedDate,
  onSaveDelivery,
  onUpdatePayment,
  onSaveNote,
  onNavigateBack,
  onSavePendingNote,
  pendingNotes = []
}: ShopDetailProps) {
  // const [activeTab, setActiveTab] = useState(defaultTab);

  // Calculate today's stats for this shop
  const todayDeliveries = deliveries.filter(d => d.delivery_date === selectedDate && d.shop_id === shop.id);
  const todayDelivered = todayDeliveries.reduce((sum, d) => sum + d.total_amount, 0);
  const todayCollected = todayDeliveries
    .filter(d => d.payment_status === 'paid' || d.payment_status === 'partial')
    .reduce((sum, d) => sum + (d.payment_amount || 0), 0);
  const todayPending = todayDelivered - todayCollected;

  // Filter data for this shop
  const shopDeliveries = deliveries.filter(d => d.shop_id === shop.id);
  const shopNotes = dailyNotes.filter(n => n.delivery_boy_id); // Filter by delivery boy for now

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Shop Header */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-4 pt-3 pb-3 shadow-lg">
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <MapPin className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-bold text-lg">{shop.name}</h2>
            <p className="text-xs text-primary-100">{shop.address || 'No address'}</p>
            <p className="text-xs text-primary-200 mt-1">
              <Clock className="h-3 w-3 inline mr-1" />
              {new Date(selectedDate).toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
        
        {/* Shop Information */}
        <div className="bg-white/10 rounded-lg p-3 mb-3 backdrop-blur-sm">
          <div className="grid grid-cols-1 gap-2 text-xs">
            <div className="flex items-center">
              <MapPin className="h-3 w-3 mr-2 text-primary-200" />
              <span className="text-primary-100">Address:</span>
              <span className="ml-2 text-white">{shop.address || 'Not provided'}</span>
            </div>
            <div className="flex items-center">
              <Phone className="h-3 w-3 mr-2 text-primary-200" />
              <span className="text-primary-100">Phone:</span>
              <span className="ml-2 text-white">{shop.phone || 'Not provided'}</span>
            </div>
            <div className="flex items-center">
              <User className="h-3 w-3 mr-2 text-primary-200" />
              <span className="text-primary-100">Owner:</span>
              <span className="ml-2 text-white">{shop.owner_name || 'Not provided'}</span>
            </div>
            <div className="flex items-center">
              <Route className="h-3 w-3 mr-2 text-primary-200" />
              <span className="text-primary-100">Route:</span>
              <span className="ml-2 text-white">{shop.route_number || 'Not assigned'}</span>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center bg-white/10 rounded-lg p-2 backdrop-blur-sm">
            <div className="flex items-center justify-center mb-1">
              <TrendingUp className="h-3 w-3 text-white mr-1" />
              <p className="text-xs text-primary-100">Delivered</p>
            </div>
            <p className="text-sm font-bold text-white">{formatCurrency(todayDelivered)}</p>
          </div>
          <div className="text-center bg-white/10 rounded-lg p-2 backdrop-blur-sm">
            <div className="flex items-center justify-center mb-1">
              <DollarSign className="h-3 w-3 text-white mr-1" />
              <p className="text-xs text-primary-100">Collected</p>
            </div>
            <p className="text-sm font-bold text-white">{formatCurrency(todayCollected)}</p>
          </div>
          <div className="text-center bg-white/10 rounded-lg p-2 backdrop-blur-sm">
            <div className="flex items-center justify-center mb-1">
              <Clock className="h-3 w-3 text-white mr-1" />
              <p className="text-xs text-primary-100">Pending</p>
            </div>
            <p className="text-sm font-bold text-white">{formatCurrency(todayPending)}</p>
          </div>
        </div>
        
        {/* Milk Packets Bought Today */}
        {todayDeliveries.length > 0 && (
          <div className="bg-white/10 rounded-lg p-3 mt-3 backdrop-blur-sm">
            <h4 className="text-sm font-semibold text-white mb-2">Milk Packets Bought Today</h4>
            <div className="space-y-2">
              {todayDeliveries.map((delivery, index) => {
                const product = products.find(p => p.id === delivery.milk_type_id);
                return (
                  <div key={delivery.id || index} className="flex justify-between items-center text-xs">
                    <div className="flex items-center">
                      <span className="text-primary-200">•</span>
                      <span className="ml-2 text-white">
                        {product ? `${product.name} (${delivery.quantity} packets)` : 'Unknown Product'}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-medium">{formatCurrency(delivery.total_amount)}</div>
                      {delivery.payment_status === 'partial' && (
                        <div className="text-primary-200 text-xs">
                          Paid: {formatCurrency(delivery.payment_amount || 0)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <Tabs defaultValue={defaultTab} className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="grid w-full grid-cols-4 bg-background border-b border-border rounded-none h-auto">
          <TabsTrigger 
            value="delivery" 
            className="py-3 text-xs font-medium data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-primary/5 rounded-none"
          >
            Delivery
          </TabsTrigger>
          <TabsTrigger 
            value="payment" 
            className="py-3 text-xs font-medium data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-primary/5 rounded-none"
          >
            Payment
          </TabsTrigger>
          <TabsTrigger 
            value="notes" 
            className="py-3 text-xs font-medium data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-primary/5 rounded-none"
          >
            Notes
          </TabsTrigger>
          <TabsTrigger 
            value="history" 
            className="py-3 text-xs font-medium data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-primary/5 rounded-none"
          >
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="delivery" className="flex-1 overflow-hidden mt-0">
          <DeliveryTab
            shop={shop}
            products={products}
            onSave={onSaveDelivery}
          />
        </TabsContent>

        <TabsContent value="payment" className="flex-1 overflow-hidden mt-0">
          <NewPaymentSystem
            shop={shop}
            deliveries={shopDeliveries}
            selectedDate={selectedDate}
            onUpdatePayment={onUpdatePayment}
          />
        </TabsContent>

        <TabsContent value="notes" className="flex-1 overflow-hidden mt-0">
          <NotesTab
            shop={shop}
            dailyNotes={shopNotes}
            onSaveNote={onSaveNote}
          />
        </TabsContent>

        <TabsContent value="history" className="flex-1 overflow-hidden mt-0">
          <HistoryTab
            shop={shop}
            products={products}
            deliveries={shopDeliveries}
            dailyNotes={shopNotes}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}