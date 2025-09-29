import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Calendar, Store, Clock, CheckCircle2, DollarSign, Package } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { SupabaseService } from '../utils/supabase';

interface DailyShopData {
  id: string;
  date: string;
  shop_id: string;
  delivery_boy_id: string;
  total_delivered: number;
  total_collected: number;
  total_pending: number;
  delivery_count: number;
  payment_count: number;
  notes?: string;
  shops: {
    name: string;
    address?: string;
    phone?: string;
    owner_name?: string;
    route_number?: string;
  };
}

interface DailyReportsProps {
  onClose: () => void;
}

export function DailyReports({ onClose }: DailyReportsProps) {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [dailyData, setDailyData] = useState<DailyShopData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedShop, setSelectedShop] = useState<DailyShopData | null>(null);
  const [shopDeliveries, setShopDeliveries] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  // Load products
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const productsData = await SupabaseService.fetchMilkTypes();
        setProducts(productsData);
      } catch (error) {
        console.error('Failed to load products:', error);
      }
    };
    loadProducts();
  }, []);

  // Load shop deliveries when shop is selected
  const loadShopDeliveries = async (shopId: string) => {
    try {
      const deliveries = await SupabaseService.fetchDeliveries(undefined, selectedDate);
      const shopDeliveriesData = deliveries.filter(d => d.shop_id === shopId);
      setShopDeliveries(shopDeliveriesData);
    } catch (error) {
      console.error('Failed to load shop deliveries:', error);
    }
  };

  // Load daily data for selected date
  const loadDailyData = async () => {
    setIsLoading(true);
    try {
      // Fetch deliveries for the selected date
      const deliveries = await SupabaseService.fetchDeliveries(undefined, selectedDate);
      
      // Fetch shops data
      const shops = await SupabaseService.fetchShops();
      
      // Group deliveries by shop and calculate stats
      const shopStats = new Map();
      
      deliveries.forEach(delivery => {
        const shopId = delivery.shop_id;
        if (!shopStats.has(shopId)) {
          shopStats.set(shopId, {
            shop_id: shopId,
            total_delivered: 0,
            total_collected: 0,
            total_pending: 0,
            delivery_count: 0,
            payment_count: 0
          });
        }
        
        const stats = shopStats.get(shopId);
        stats.total_delivered += delivery.total_amount;
        stats.delivery_count += 1;
        
        if (delivery.payment_status === 'paid') {
          stats.total_collected += delivery.payment_amount;
          stats.payment_count += 1;
        } else if (delivery.payment_status === 'partial') {
          stats.total_collected += delivery.payment_amount;
          stats.total_pending += (delivery.total_amount - delivery.payment_amount);
          stats.payment_count += 1;
        } else if (delivery.payment_status === 'pending') {
          stats.total_pending += delivery.total_amount;
        }
      });
      
      // Convert to array and add shop details
      const dailyData = Array.from(shopStats.values()).map(shopStat => {
        const shop = shops.find(s => s.id === shopStat.shop_id);
        return {
          ...shopStat,
          shops: shop ? {
            name: shop.name,
            address: shop.address,
            phone: shop.phone,
            owner_name: shop.owner_name,
            route_number: shop.route_number
          } : null
        };
      });
      
      setDailyData(dailyData);
    } catch (error) {
      console.error('Failed to load daily data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDailyData();
  }, [selectedDate]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const totalDelivered = dailyData.reduce((sum, shop) => sum + (shop.total_delivered || 0), 0);
    const totalCollected = dailyData.reduce((sum, shop) => sum + (shop.total_collected || 0), 0);
    const totalPending = dailyData.reduce((sum, shop) => sum + (shop.total_pending || 0), 0);
    const totalShops = dailyData.length;
    const paidShops = dailyData.filter(shop => shop.total_pending === 0).length;
    const pendingShops = totalShops - paidShops;

    return {
      totalDelivered,
      totalCollected,
      totalPending,
      totalShops,
      paidShops,
      pendingShops
    };
  }, [dailyData]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">Daily Reports</h1>
            <p className="text-sm text-muted-foreground">View historical data for any date</p>
          </div>
          <Button variant="outline" onClick={onClose} size="sm">
            Close
          </Button>
        </div>
      </div>

      {/* Date Selection */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="date-select">Select Date:</Label>
          </div>
          <Input
            id="date-select"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-48"
          />
          <Button onClick={loadDailyData} disabled={isLoading} size="sm">
            {isLoading ? 'Loading...' : 'Load Data'}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          {formatDate(selectedDate)}
        </p>
      </div>

      {/* Summary Stats */}
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground mb-4">Summary for {formatDate(selectedDate)}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-lg mb-2 mx-auto">
                <Store className="h-4 w-4 text-primary" />
              </div>
              <p className="text-sm font-medium text-foreground">Total Shops</p>
              <p className="text-lg font-bold text-primary">{summaryStats.totalShops}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center w-8 h-8 bg-success/10 rounded-lg mb-2 mx-auto">
                <CheckCircle2 className="h-4 w-4 text-success" />
              </div>
              <p className="text-sm font-medium text-foreground">Paid Shops</p>
              <p className="text-lg font-bold text-success">{summaryStats.paidShops}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center w-8 h-8 bg-warning/10 rounded-lg mb-2 mx-auto">
                <Clock className="h-4 w-4 text-warning" />
              </div>
              <p className="text-sm font-medium text-foreground">Pending Shops</p>
              <p className="text-lg font-bold text-warning">{summaryStats.pendingShops}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center w-8 h-8 bg-payment/10 rounded-lg mb-2 mx-auto">
                <DollarSign className="h-4 w-4 text-payment" />
              </div>
              <p className="text-sm font-medium text-foreground">Total Collected</p>
              <p className="text-lg font-bold text-payment">{formatCurrency(summaryStats.totalCollected)}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Shop List */}
      <div className="flex-1 overflow-auto p-4">
        <h2 className="text-lg font-semibold text-foreground mb-4">Shop Details</h2>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Loading daily data...</p>
          </div>
        ) : dailyData.length > 0 ? (
          <div className="space-y-3">
            {dailyData.map((shop, index) => (
              <Card
                key={shop.id || `shop-${index}`}
                className="hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => {
                  setSelectedShop(shop);
                  loadShopDeliveries(shop.shop_id);
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        shop.total_pending === 0 ? 'bg-success/10' : 'bg-warning/10'
                      }`}>
                        {shop.total_pending === 0 ? (
                          <CheckCircle2 className="h-5 w-5 text-success" />
                        ) : (
                          <Clock className="h-5 w-5 text-warning" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{shop.shops.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {shop.shops.route_number && `Route: ${shop.shops.route_number}`}
                          {shop.shops.phone && ` • ${shop.shops.phone}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge variant={shop.total_pending === 0 ? "default" : "secondary"}>
                          {shop.total_pending === 0 ? 'Paid' : 'Pending'}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {shop.delivery_count} deliveries
                        </span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm">
                          <span className="text-muted-foreground">Delivered:</span> {formatCurrency(shop.total_delivered)}
                        </p>
                        <p className="text-sm">
                          <span className="text-muted-foreground">Collected:</span> {formatCurrency(shop.total_collected)}
                        </p>
                        {shop.total_pending > 0 && (
                          <p className="text-sm text-warning">
                            <span className="text-muted-foreground">Pending:</span> {formatCurrency(shop.total_pending)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No data found for {formatDate(selectedDate)}</p>
            <p className="text-sm">Try selecting a different date</p>
          </div>
        )}
      </div>

      {/* Shop Detail Modal */}
      {selectedShop && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <CardHeader className="flex-shrink-0">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Store className="h-5 w-5 text-primary" />
                  <span>{selectedShop.shops.name}</span>
                </CardTitle>
                <Button variant="outline" onClick={() => setSelectedShop(null)} size="sm">
                  Close
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Shop Information</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-muted-foreground">Address:</span> {selectedShop.shops.address || 'N/A'}</p>
                      <p><span className="text-muted-foreground">Phone:</span> {selectedShop.shops.phone || 'N/A'}</p>
                      <p><span className="text-muted-foreground">Owner:</span> {selectedShop.shops.owner_name || 'N/A'}</p>
                      <p><span className="text-muted-foreground">Route:</span> {selectedShop.shops.route_number || 'N/A'}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Payment Summary</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-muted-foreground">Delivered:</span> {formatCurrency(selectedShop.total_delivered)}</p>
                      <p><span className="text-muted-foreground">Collected:</span> {formatCurrency(selectedShop.total_collected)}</p>
                      <p><span className="text-muted-foreground">Pending:</span> {formatCurrency(selectedShop.total_pending)}</p>
                      <p><span className="text-muted-foreground">Deliveries:</span> {selectedShop.delivery_count}</p>
                      <p><span className="text-muted-foreground">Payments:</span> {selectedShop.payment_count}</p>
                    </div>
                  </div>
                </div>
                {/* Milk Packets Bought */}
                {shopDeliveries.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Milk Packets Bought</h4>
                    <div className="space-y-2">
                      {shopDeliveries.map((delivery, index) => {
                        const product = products.find(p => p.id === delivery.milk_type_id);
                        return (
                          <div key={delivery.id || index} className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                                <Package className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium text-foreground">
                                  {product ? product.name : 'Unknown Product'}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {delivery.quantity} packets
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-medium text-foreground">
                                {formatCurrency(delivery.total_amount)}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {delivery.payment_status === 'paid' ? 'Paid' : 
                                 delivery.payment_status === 'partial' ? 'Partial' : 'Pending'}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                
                {selectedShop.notes && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Notes</h4>
                    <p className="text-sm text-muted-foreground">{selectedShop.notes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
