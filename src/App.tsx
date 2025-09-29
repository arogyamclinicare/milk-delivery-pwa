import { useState, useEffect, useMemo, useCallback } from 'react';
import './styles/globals.css';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { ShopsDrawer } from './components/ShopsDrawer';
import { ShopDetail } from './components/ShopDetail';
import { QuickReports } from './components/QuickReports';
import { BottomNavigation } from './components/BottomNavigation';
import { DeliveryListView } from './components/DeliveryListView';
import { MobileCollectionView } from './components/MobileCollectionView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import { SupabaseService, type Shop, type DeliveryBoy, type Delivery, type DailyNote } from './utils/supabase';
import { WhatsAppDialog } from './components/WhatsAppDialog';
import { generateWhatsAppMessage, type WhatsAppMessage } from './utils/whatsapp';
import { formatCurrency } from './utils/formatters';
import { AutoReset } from './utils/autoReset';
import { DailyReports } from './components/DailyReports';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingOverlay } from './components/LoadingSpinner';
import { ChatInterface } from './components/ChatInterface';

// Legacy types for backward compatibility
export interface Product {
  id: string;
  name: string;
  price: number;
}

export interface DeliveryItem {
  milkTypeId: string;
  quantity: number;
  pricePerPacket: number;
}

export interface Payment {
  id: string;
  shopId: string;
  date: string;
  amount: number;
  timestamp: string;
  type?: 'paid' | 'pending';
  dueDate?: string;
}

export interface Note {
  id: string;
  shopId: string;
  text: string;
  timestamp: string;
}


export interface DailyStats {
  delivered: number;
  collected: number;
  pending: number;
  shopsVisited: number;
  totalShops: number;
}

// Re-export types from supabase
export type { Shop, DeliveryBoy, Delivery, DailyNote } from './utils/supabase';

export default function App() {
  // Core state
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [deliveryBoys, setDeliveryBoys] = useState<DeliveryBoy[]>([]);
  const [dailyNotes, setDailyNotes] = useState<DailyNote[]>([]);
  
  // UI state
  const [currentView, setCurrentView] = useState<'home' | 'delivery' | 'collection' | 'reports' | 'settings' | 'shops' | 'shop-detail' | 'chat'>('home');
  const [previousView, setPreviousView] = useState<'home' | 'delivery' | 'collection' | 'reports' | 'settings' | 'shops' | 'chat'>('home');
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [selectedShopDefaultTab, setSelectedShopDefaultTab] = useState<'delivery' | 'payment' | 'notes' | 'history'>('delivery');
  const [showReports, setShowReports] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedDeliveryBoy, setSelectedDeliveryBoy] = useState<DeliveryBoy | null>(null);

  // Legacy products for backward compatibility
  const [products, setProducts] = useState<Product[]>([]);

  // WhatsApp state
  const [showWhatsAppDialog, setShowWhatsAppDialog] = useState(false);
  const [whatsappData, setWhatsappData] = useState<WhatsAppMessage>({ phone: '', message: '', isValid: false });
  const [lastSavedShop, setLastSavedShop] = useState<Shop | null>(null);
  const [pendingNotes, setPendingNotes] = useState<any[]>([]);
  const [pendingPayments, setPendingPayments] = useState<any[]>([]);
  const [showDailyReports, setShowDailyReports] = useState(false);
  const [allDeliveries, setAllDeliveries] = useState<Delivery[]>([]);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      try {
        setIsLoading(true);
        
        // Load data from Supabase
        const [shopsData, deliveryBoysData, milkTypesData] = await Promise.all([
          SupabaseService.fetchShops(),
          SupabaseService.fetchDeliveryBoys(),
          SupabaseService.fetchMilkTypes()
        ]);
        
        setShops(shopsData);
        setDeliveryBoys(deliveryBoysData);
        // setMilkTypes(milkTypesData);
        
        // Set first delivery boy as default
        if (deliveryBoysData.length > 0) {
          setSelectedDeliveryBoy(deliveryBoysData[0]);
        }
        
        // Convert milk types to products for backward compatibility
        const productsData = milkTypesData.map(milkType => ({
          id: milkType.id,
          name: milkType.name,
          price: milkType.price_per_packet
        }));
        setProducts(productsData);
        
        // Load today's data
        await loadTodayData();
        
        // Load all deliveries for pending payments
        await loadAllDeliveries();
        
        // Load pending payments from tracking table
        await loadPendingPayments();
        
        setIsLoading(false);
      } catch {
        // console.error('Failed to initialize data:', error);
        toast.error('Failed to load data from database');
        setIsLoading(false);
      }
    };

    initializeData();
  }, []);

  // Load today's data
  const loadTodayData = useCallback(async () => {
    try {
      // Load today's deliveries for the main app
      const todayDeliveries = await SupabaseService.fetchDeliveries(undefined, selectedDate);
      setDeliveries(todayDeliveries);
      
      const todayNotes = await SupabaseService.fetchDailyNotes(selectedDeliveryBoy?.id, selectedDate);
      setDailyNotes(todayNotes);
      
      // Load pending notes
      const pendingNotesData = await SupabaseService.fetchPendingNotes();
      setPendingNotes(pendingNotesData);
    } catch {
      // console.error('Failed to load today data:', error);
      toast.error('Failed to load today data');
    }
  }, [selectedDate, selectedDeliveryBoy]);

  // Load all deliveries for pending payments calculation
  const loadAllDeliveries = useCallback(async () => {
    try {
      const allDeliveriesData = await SupabaseService.fetchDeliveries();
      setAllDeliveries(allDeliveriesData);
    } catch {
      // console.error('Failed to load all deliveries:', error);
      toast.error('Failed to load deliveries');
    }
  }, []);

  // Load pending payments from tracking table
  const loadPendingPayments = useCallback(async () => {
    try {
      const pendingPaymentsData = await SupabaseService.fetchPendingPayments();
      setPendingPayments(pendingPaymentsData);
    } catch {
      // console.error('Failed to load pending payments:', error);
      toast.error('Failed to load pending payments');
    }
  }, []);

  // Reload data when date or delivery boy changes
  useEffect(() => {
    if (selectedDeliveryBoy) {
      loadTodayData();
    }
  }, [selectedDate, selectedDeliveryBoy, loadTodayData]);

  // Auto-reset at midnight
  useEffect(() => {
    // Start auto-reset service
    AutoReset.start();
    
    // Listen for midnight reset event
    const handleMidnightReset = () => {
      console.log('🔄 Midnight reset triggered');
      // Reload data to refresh collection sections
      loadTodayData();
      toast.success('Daily collection reset completed');
    };
    
    window.addEventListener('midnight-reset', handleMidnightReset);
    
    return () => {
      AutoReset.stop();
      window.removeEventListener('midnight-reset', handleMidnightReset);
    };
  }, [loadTodayData]);

  // Calculate daily stats with memoization for performance
  const dailyStats = useMemo((): DailyStats => {
    const todayDeliveries = deliveries.filter(d => d.delivery_date === selectedDate);
    
    const delivered = todayDeliveries.reduce((sum, d) => sum + d.total_amount, 0);
    const collected = todayDeliveries
      .filter(d => d.payment_status === 'paid')
      .reduce((sum, d) => sum + d.payment_amount, 0);
    
    // Pending should include ALL pending amounts from ALL days for this delivery boy
    // This includes today's pending + all previous days' pending amounts
    const allPendingDeliveries = deliveries.filter(d => 
      d.payment_status === 'pending' || d.payment_status === 'partial'
    );
    
    const pending = allPendingDeliveries.reduce((sum, d) => {
      if (d.payment_status === 'pending') {
        return sum + d.total_amount; // Full amount pending
      } else if (d.payment_status === 'partial') {
        return sum + (d.total_amount - d.payment_amount); // Remaining amount pending
      }
      return sum;
    }, 0);
    
    const shopsVisited = new Set(todayDeliveries.map(d => d.shop_id)).size;
    const totalShops = shops.length;
    
    return {
      delivered,
      collected,
      pending,
      shopsVisited,
      totalShops
    };
  }, [deliveries, selectedDate, shops.length]);

  // Navigation handlers
  const handleNavigateToShop = useCallback((shop: Shop, defaultTab: 'delivery' | 'payment' | 'notes' | 'history' = 'delivery') => {
    // Only set previous view if current view is not 'shop-detail'
    if (currentView !== 'shop-detail') {
      setPreviousView(currentView as 'home' | 'delivery' | 'collection' | 'reports' | 'settings' | 'shops' | 'chat');
    }
    setSelectedShop(shop);
    setSelectedShopDefaultTab(defaultTab);
    setCurrentView('shop-detail');
    // setLastShopId(shop.id);
  }, [currentView]);

  const handleNavigateBack = useCallback(() => {
    if (currentView === 'shop-detail') {
      setCurrentView(previousView);
      setSelectedShop(null);
    } else if (currentView === 'shops') {
      setCurrentView('home');
    } else {
      setCurrentView('home');
    }
  }, [currentView, previousView]);

  const handleOpenShops = useCallback(() => {
    setCurrentView('shops');
  }, []);

  const handleShowReports = useCallback(() => {
    setShowReports(true);
  }, []);

  const handleCloseReports = useCallback(() => {
    setShowReports(false);
  }, []);

  // Delivery operations
  const handleSaveDelivery = useCallback(async (shopId: string, items: DeliveryItem[]) => {
    if (!selectedDeliveryBoy) {
      toast.error('Please select a delivery boy');
      return;
    }

    setIsSaving(true);
    try {
      const total = items.reduce((sum, item) => {
        const product = products.find(p => p.id === item.milkTypeId);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0);

      const delivery: Omit<Delivery, 'id' | 'created_at'> = {
        shop_id: shopId,
        delivery_boy_id: selectedDeliveryBoy.id,
        delivery_date: selectedDate,
        milk_type_id: items[0]?.milkTypeId || '',
        quantity: items.reduce((sum, item) => sum + item.quantity, 0),
        total_amount: total,
        payment_status: 'pending',
        payment_amount: 0,
        notes: ''
      };

      await SupabaseService.createDelivery(delivery);
      
      // Log activity
      const shop = shops.find(s => s.id === shopId);
      if (shop) {
        await SupabaseService.addActivityLog(
          shopId,
          selectedDeliveryBoy.id,
          'delivery_created',
          `Delivered milk to ${shop.name} - ${formatCurrency(total)}`,
          total,
          selectedDate
        );
      }
      
      // Reload today's data
      await loadTodayData();
      
      // Find the shop for WhatsApp
      if (shop) {
        setLastSavedShop(shop);
        
        // Generate WhatsApp message
        const whatsappMessage = generateWhatsAppMessage(shop, items, products, total, selectedDate);
        setWhatsappData(whatsappMessage);
        
        // Show WhatsApp dialog
        setShowWhatsAppDialog(true);
      }
      
      toast.success('Delivery saved successfully');
    } catch {
      // console.error('Failed to save delivery:', error);
      toast.error('Failed to save delivery');
    } finally {
      setIsSaving(false);
    }
  }, [selectedDeliveryBoy, selectedDate, products, shops, loadTodayData]);

  // Payment operations
  const handleUpdatePayment = useCallback(async (deliveryId: string, paymentStatus: 'paid' | 'pending' | 'partial', paymentAmount: number) => {
    try {
      await SupabaseService.updateDeliveryPayment(deliveryId, paymentStatus, paymentAmount);
      
      // Log activity
      const delivery = deliveries.find(d => d.id === deliveryId);
      const shop = shops.find(s => s.id === delivery?.shop_id);
      if (delivery && shop && selectedDeliveryBoy) {
        let activityType: 'payment_collected' | 'payment_partial' | 'payment_pending';
        let message: string;
        
        if (paymentStatus === 'paid') {
          activityType = 'payment_collected';
          message = `Collected full payment from ${shop.name} - ${formatCurrency(paymentAmount)}`;
        } else if (paymentStatus === 'partial') {
          activityType = 'payment_partial';
          message = `Collected partial payment from ${shop.name} - ${formatCurrency(paymentAmount)}`;
        } else {
          activityType = 'payment_pending';
          message = `Marked payment as pending for ${shop.name} - ${formatCurrency(paymentAmount)}`;
        }
        
        await SupabaseService.addActivityLog(
          delivery.shop_id,
          selectedDeliveryBoy.id,
          activityType,
          message,
          paymentAmount,
          delivery.delivery_date
        );
      }
      
      await loadTodayData();
      toast.success('Payment updated successfully');
    } catch {
      // console.error('Failed to update payment:', error);
      toast.error('Failed to update payment');
    }
  }, [loadTodayData, deliveries, shops, selectedDeliveryBoy]);

  // Notes operations
  const handleSaveNote = useCallback(async (note: string) => {
    if (!selectedDeliveryBoy) {
      toast.error('Please select a delivery boy');
      return;
    }

    try {
      await SupabaseService.createDailyNote({
        delivery_boy_id: selectedDeliveryBoy.id,
        note_date: selectedDate,
        note
      });
      
      // Log activity
      await SupabaseService.addActivityLog(
        '', // No specific shop for daily notes
        selectedDeliveryBoy.id,
        'note_added',
        `Added daily note: ${note}`,
        0,
        selectedDate
      );
      
      await loadTodayData();
      toast.success('Note saved successfully');
    } catch {
      // console.error('Failed to save note:', error);
      toast.error('Failed to save note');
    }
  }, [selectedDeliveryBoy, selectedDate, loadTodayData]);

  // Pending Notes operations
  const handleSavePendingNote = useCallback(async (shopId: string, amount: number, reason: string, notes: string, deliveryId?: string) => {
    try {
      await SupabaseService.addPendingPayment(shopId, amount, reason, notes, deliveryId);
      await loadTodayData();
      await loadAllDeliveries();
      await loadPendingPayments();
      toast.success('Pending payment added successfully');
    } catch {
      // console.error('Failed to save pending note:', error);
      toast.error('Failed to save pending payment');
    }
  }, [loadTodayData, loadAllDeliveries, loadPendingPayments]);

  // Reset daily data
  const handleResetDaily = useCallback(async () => {
    try {
      if (!selectedDeliveryBoy) {
        toast.error('Please select a delivery boy first');
        return;
      }

      // Get all today's deliveries (regardless of delivery boy for complete reset)
      const todayDeliveries = deliveries.filter(d => 
        d.delivery_date === selectedDate
      );

      // Delete all today's deliveries (this clears today's data)
      for (const delivery of todayDeliveries) {
        await SupabaseService.deleteDelivery(delivery.id);
      }

      // Reload data to refresh the UI
      await loadTodayData();
      await loadAllDeliveries();
      
      toast.success(`Daily data reset successfully! Cleared ${todayDeliveries.length} deliveries for today.`);
    } catch (error) {
      console.error('Failed to reset daily data:', error);
      toast.error('Failed to reset daily data');
    }
  }, [selectedDeliveryBoy, selectedDate, deliveries, loadTodayData, loadAllDeliveries]);


  // Memoize the current view renderer for performance
  const renderCurrentView = useCallback(() => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading data...</p>
          </div>
        </div>
      );
    }

    switch (currentView) {
      case 'home':
        return (
          <HomeScreen
            selectedDate={selectedDate}
            onNavigateToShop={handleNavigateToShop}
            onShowReports={handleShowReports}
            onOpenShops={handleOpenShops}
            onResetDaily={handleResetDaily}
            dailyStats={dailyStats}
          />
        );
      
      case 'delivery':
        return (
          <DeliveryListView
            shops={shops}
            deliveries={deliveries}
            selectedDate={selectedDate}
            onNavigateToShop={handleNavigateToShop}
          />
        );
      
      case 'collection':
        return (
          <MobileCollectionView
            shops={shops}
            deliveries={deliveries}
            selectedDate={selectedDate}
            onNavigateToShop={handleNavigateToShop}
            allDeliveries={allDeliveries}
            pendingPayments={pendingPayments}
            onAddPendingNote={handleSavePendingNote}
          />
        );
      
      case 'chat':
        return (
          <ChatInterface
            selectedDate={selectedDate}
            deliveryBoyId={selectedDeliveryBoy?.id}
          />
        );
      
      case 'reports':
        return showDailyReports ? (
          <DailyReports onClose={() => setShowDailyReports(false)} />
        ) : (
          <ReportsView onShowDailyReports={() => setShowDailyReports(true)} />
        );
      
      case 'settings':
        return (
          <SettingsView
            shops={shops}
            deliveryBoys={deliveryBoys}
            selectedDeliveryBoy={selectedDeliveryBoy}
            onDeliveryBoyChange={setSelectedDeliveryBoy}
            onResetDaily={handleResetDaily}
            onShopsChange={setShops}
          />
        );
      
      case 'shops':
        return (
          <ShopsDrawer
            shops={shops}
            onShopSelect={handleNavigateToShop}
            onClose={() => setCurrentView('home')}
          />
        );
      
      case 'shop-detail':
        return selectedShop ? (
          <ShopDetail
            shop={selectedShop}
            defaultTab={selectedShopDefaultTab}
            deliveries={deliveries.filter(d => d.shop_id === selectedShop.id)}
            dailyNotes={dailyNotes}
            products={products}
            selectedDate={selectedDate}
            onSaveDelivery={handleSaveDelivery}
            onUpdatePayment={handleUpdatePayment}
            onSaveNote={handleSaveNote}
            onNavigateBack={handleNavigateBack}
            onSavePendingNote={handleSavePendingNote}
            pendingNotes={pendingNotes}
          />
        ) : null;
      
      default:
        return null;
    }
  }, [
    isLoading, 
    currentView, 
    shops, 
    deliveries, 
    dailyNotes, 
    selectedShop, 
    selectedShopDefaultTab, 
    dailyStats, 
    selectedDate, 
    showDailyReports, 
    pendingNotes, 
    allDeliveries,
    handleNavigateToShop, 
    handleSaveDelivery, 
    handleUpdatePayment, 
    handleSavePendingNote, 
    setShops, 
    setShowDailyReports
  ]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <Header
          currentView={currentView}
          selectedDate={selectedDate}
          shopName={selectedShop?.name}
          onNavigateBack={handleNavigateBack}
          onShowReports={handleShowReports}
          onOpenShops={handleOpenShops}
          onDateChange={setSelectedDate}
        />
        
        <main className="pb-20">
          {renderCurrentView()}
        </main>
        
        <BottomNavigation
          currentView={currentView}
          onNavigate={setCurrentView}
        />
        
        {showReports && (
          <QuickReports
            deliveries={deliveries}
            selectedDate={selectedDate}
            onClose={handleCloseReports}
          />
        )}
        
        <WhatsAppDialog
          isOpen={showWhatsAppDialog}
          onClose={() => setShowWhatsAppDialog(false)}
          whatsappData={whatsappData}
          shopName={lastSavedShop?.name || ''}
        />
        
        <Toaster />
      </div>
      
      {/* Loading Overlay */}
      {isSaving && <LoadingOverlay text="Saving delivery..." />}
    </ErrorBoundary>
  );
}