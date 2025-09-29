import React, { useMemo, useState, memo } from 'react';
import { Clock, Store, CheckCircle2, AlertCircle, Plus, Eye, DollarSign, List } from 'lucide-react';
import { Shop, Delivery } from '../App';
import { formatCurrency } from '../utils/formatters';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';

interface MobileCollectionViewProps {
  shops: Shop[];
  deliveries: Delivery[];
  selectedDate: string;
  onNavigateToShop: (shop: Shop, defaultTab?: 'delivery' | 'payment' | 'notes' | 'history') => void;
  allDeliveries?: Delivery[];
  pendingPayments?: any[];
  onAddPendingNote?: (shopId: string, amount: number, reason: string, notes: string) => void;
}

export const MobileCollectionView = memo(function MobileCollectionView({ 
  shops, 
  deliveries,
  selectedDate,
  onNavigateToShop,
  allDeliveries,
  pendingPayments = [],
  onAddPendingNote
}: MobileCollectionViewProps) {
  const [showAddPending, setShowAddPending] = useState(false);
  const [showPendingList, setShowPendingList] = useState(false);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [pendingAmount, setPendingAmount] = useState('');
  const [pendingReason, setPendingReason] = useState('');
  const [pendingNotes, setPendingNotes] = useState('');

  // Calculate comprehensive shop data (today + pending)
  const shopData = useMemo(() => {
    const allDeliveriesToUse = allDeliveries || deliveries;
    
    return shops.map(shop => {
      // Today's data
      const todayDeliveries = deliveries.filter(d => 
        d.delivery_date === selectedDate && d.shop_id === shop.id
      );
      const todayDelivered = todayDeliveries.reduce((sum, d) => sum + d.total_amount, 0);
      const todayPaid = todayDeliveries.reduce((sum, d) => sum + (d.payment_amount || 0), 0);
      const todayRemaining = todayDelivered - todayPaid;

      // All pending data (from all dates)
      const allShopDeliveries = allDeliveriesToUse.filter(d => d.shop_id === shop.id);
      const pendingDeliveries = allShopDeliveries.filter(d => {
        if (d.payment_status === 'pending') return true;
        if (d.payment_status === 'partial') return (d.total_amount - d.payment_amount) > 0;
        return false;
      });

      const totalPending = pendingDeliveries.reduce((sum, d) => {
        if (d.payment_status === 'pending') {
          return sum + d.total_amount;
        } else if (d.payment_status === 'partial') {
          return sum + (d.total_amount - d.payment_amount);
        }
        return sum;
      }, 0);

      // Add pending payments from tracking table
      const trackingPending = pendingPayments
        .filter(p => p.shop_id === shop.id)
        .reduce((sum, p) => sum + parseFloat(p.pending_amount || 0), 0);

      const totalPendingWithTracking = totalPending + trackingPending;

      // Calculate priority score (higher pending = higher priority)
      const priorityScore = totalPending + (todayRemaining * 2); // Today's remaining gets double weight

      return {
        shop,
        todayDelivered,
        todayPaid,
        todayRemaining,
        totalPending: totalPendingWithTracking,
        priorityScore: totalPendingWithTracking + (todayRemaining * 2),
        hasTodayDelivery: todayDeliveries.length > 0,
        hasPending: totalPendingWithTracking > 0,
        status: todayRemaining === 0 && totalPendingWithTracking === 0 ? 'clear' :
                todayRemaining > 0 ? 'today-pending' : 'old-pending'
      };
    }).filter(item => item.hasTodayDelivery || item.hasPending)
      .sort((a, b) => b.priorityScore - a.priorityScore); // Sort by priority (highest first)
  }, [shops, deliveries, selectedDate, allDeliveries, pendingPayments]);

  const handleAddPending = () => {
    if (selectedShop && pendingAmount && pendingReason) {
      onAddPendingNote?.(selectedShop.id, parseFloat(pendingAmount), pendingReason, pendingNotes);
      setShowAddPending(false);
      setSelectedShop(null);
      setPendingAmount('');
      setPendingReason('');
      setPendingNotes('');
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Header */}
      <div className="p-4 bg-primary text-primary-foreground">
        <h1 className="text-xl font-bold">Collection Management</h1>
        <p className="text-sm opacity-90">Today: {new Date(selectedDate).toLocaleDateString()}</p>
      </div>

      {/* Summary Cards */}
      <div className="p-4 bg-muted/30">
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-success/10 border-success/20">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <div>
                  <div className="text-lg font-bold text-success">
                    {formatCurrency(shopData.reduce((sum, s) => sum + s.todayPaid, 0))}
                  </div>
                  <div className="text-xs text-success/80">Collected Today</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-destructive/10 border-destructive/20">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                <div>
                  <div className="text-lg font-bold text-destructive">
                    {formatCurrency(shopData.reduce((sum, s) => sum + s.totalPending, 0))}
                  </div>
                  <div className="text-xs text-destructive/80">Total Pending</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Pending Button */}
      <div className="p-4">
        {/* Show Pending List Button */}
        <Button 
          onClick={() => setShowPendingList(true)}
          className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 mb-3"
        >
          <List className="h-4 w-4 mr-2" />
          Show Pending List
        </Button>

        <Dialog open={showAddPending} onOpenChange={setShowAddPending}>
          <DialogTrigger asChild>
            <Button className="w-full bg-warning text-warning-foreground" type="button">
              <Plus className="h-4 w-4 mr-2" />
              Add Pending Payment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle>Add Pending Payment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="shop-select">Select Shop</Label>
                <select 
                  id="shop-select"
                  className="w-full p-2 border rounded-md"
                  value={selectedShop?.id || ''}
                  onChange={(e) => {
                    const shop = shops.find(s => s.id === e.target.value);
                    setSelectedShop(shop || null);
                  }}
                >
                  <option value="">Choose shop...</option>
                  {shops.map(shop => (
                    <option key={shop.id} value={shop.id}>{shop.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  value={pendingAmount}
                  onChange={(e) => setPendingAmount(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>

              <div>
                <Label htmlFor="reason">Reason</Label>
                <Input
                  id="reason"
                  value={pendingReason}
                  onChange={(e) => setPendingReason(e.target.value)}
                  placeholder="Why is this pending?"
                />
              </div>

              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={pendingNotes}
                  onChange={(e) => setPendingNotes(e.target.value)}
                  placeholder="Additional notes..."
                  rows={3}
                />
              </div>

              <div className="flex space-x-2">
                <Button onClick={handleAddPending} className="flex-1">
                  Add Pending
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowAddPending(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Shop List */}
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {shopData.length > 0 ? (
          shopData.map((item) => (
            <Card key={item.shop.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                {/* Shop Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      item.status === 'clear' ? 'bg-success/10' :
                      item.status === 'today-pending' ? 'bg-warning/10' : 'bg-destructive/10'
                    }`}>
                      {item.status === 'clear' ? (
                        <CheckCircle2 className="h-5 w-5 text-success" />
                      ) : item.status === 'today-pending' ? (
                        <Clock className="h-5 w-5 text-warning" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-destructive" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{item.shop.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.shop.phone && `📞 ${item.shop.phone}`}
                      </p>
                    </div>
                  </div>
                  <Badge 
                    variant={item.status === 'clear' ? 'default' : 
                             item.status === 'today-pending' ? 'secondary' : 'destructive'}
                    className="text-xs"
                  >
                    {item.status === 'clear' ? 'All Clear' :
                     item.status === 'today-pending' ? 'Today Due' : 'Has Pending'}
                  </Badge>
                </div>

                {/* Today's Payment */}
                {item.hasTodayDelivery && (
                  <div className="bg-primary/5 rounded-lg p-3 mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-primary">Today's Payment</span>
                      <span className="text-sm text-muted-foreground">
                        {new Date(selectedDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Delivered:</span>
                        <span className="ml-2 font-medium">{formatCurrency(item.todayDelivered)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Paid:</span>
                        <span className="ml-2 font-medium text-success">{formatCurrency(item.todayPaid)}</span>
                      </div>
                    </div>
                    {item.todayRemaining > 0 && (
                      <div className="mt-2 p-2 bg-warning/10 rounded text-warning text-sm">
                        <strong>Due Today: {formatCurrency(item.todayRemaining)}</strong>
                      </div>
                    )}
                  </div>
                )}

                {/* Pending Payments */}
                {item.hasPending && (
                  <div className="bg-destructive/5 rounded-lg p-3 mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-destructive">Pending Payments</span>
                      <span className="text-sm text-muted-foreground">From previous days</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Total Pending:</span>
                      <span className="ml-2 font-bold text-destructive">{formatCurrency(item.totalPending)}</span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <Button
                    onClick={() => onNavigateToShop(item.shop, 'payment')}
                    className="flex-1"
                    size="sm"
                  >
                    <DollarSign className="h-4 w-4 mr-2" />
                    Manage Payment
                  </Button>
                  <Button
                    onClick={() => onNavigateToShop(item.shop, 'delivery')}
                    variant="outline"
                    size="sm"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Store className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No payments to manage</p>
            <p className="text-sm">All shops are up to date!</p>
          </div>
        )}
      </div>

      {/* Pending List Dialog */}
      <Dialog open={showPendingList} onOpenChange={setShowPendingList}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <List className="h-5 w-5" />
              All Pending Payments
            </DialogTitle>
            <DialogDescription>
              Complete list of all shops with pending payments from all dates
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto">
            {shopData.filter(item => item.totalPending > 0).length > 0 ? (
              <div className="space-y-3">
                {shopData
                  .filter(item => item.totalPending > 0)
                  .sort((a, b) => b.totalPending - a.totalPending) // Sort by highest pending amount
                  .map((item) => (
                    <Card key={item.shop.id} data-testid="pending-item" className="border-l-4 border-l-destructive">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Store className="h-4 w-4 text-muted-foreground" />
                              <h3 className="font-semibold">{item.shop.name}</h3>
                              <Badge variant="destructive" className="text-xs">
                                {formatCurrency(item.totalPending)} Pending
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                              <div>
                                <span className="font-medium">Today's Status:</span>
                                <div className="flex items-center gap-1 mt-1">
                                  {item.todayRemaining > 0 ? (
                                    <Badge variant="outline" className="text-warning border-warning">
                                      {formatCurrency(item.todayRemaining)} Due Today
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-success border-success">
                                      Today Paid
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              
                              <div>
                                <span className="font-medium">Previous Days:</span>
                                <div className="mt-1">
                                  <Badge variant="destructive" className="text-xs">
                                    {formatCurrency(item.totalPending - item.todayRemaining)} From Past
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 ml-4">
                            <Button
                              onClick={() => {
                                setShowPendingList(false);
                                onNavigateToShop(item.shop, 'payment');
                              }}
                              size="sm"
                            >
                              <DollarSign className="h-4 w-4 mr-1" />
                              Collect
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-success opacity-50" />
                <p className="text-lg">No Pending Payments!</p>
                <p className="text-sm">All shops are up to date</p>
              </div>
            )}
          </div>
          
          <div className="flex justify-end pt-4 border-t">
            <Button onClick={() => setShowPendingList(false)} variant="outline">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
});
