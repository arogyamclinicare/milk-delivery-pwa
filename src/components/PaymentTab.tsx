import { useState, useMemo } from 'react';
import { Shop, Delivery } from '../App';
import { formatCurrency } from '../utils/formatters';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
// import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { AlertCircle, CheckCircle2, Clock, Calendar, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { PendingNotesDialog } from './PendingNotesDialog';

interface PaymentTabProps {
  shop: Shop;
  deliveries: Delivery[];
  selectedDate: string;
  onUpdatePayment: (deliveryId: string, paymentStatus: 'paid' | 'pending' | 'partial', paymentAmount: number) => void;
  onSavePendingNote?: (shopId: string, deliveryId: string, amount: number, note: string) => void;
  pendingNotes?: any[];
}

export function PaymentTab({ 
  shop, 
  deliveries, 
  selectedDate,
  onUpdatePayment,
  onSavePendingNote,
  pendingNotes = []
}: PaymentTabProps) {
  const [amount, setAmount] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'paid' | 'pending'>('paid');
  const [pendingDate, setPendingDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [showPendingNotes, setShowPendingNotes] = useState(false);

  // Calculate today's delivered amount
  const todayDelivered = useMemo(() => {
    return deliveries
      .filter(d => d.delivery_date === selectedDate && d.shop_id === shop.id)
      .reduce((sum, delivery) => sum + delivery.total_amount, 0);
  }, [deliveries, selectedDate, shop.id]);

  // Calculate today's collected amount
  const todayCollected = useMemo(() => {
    return deliveries
      .filter(d => d.delivery_date === selectedDate && d.shop_id === shop.id && d.payment_status === 'paid')
      .reduce((sum, delivery) => sum + delivery.payment_amount, 0);
  }, [deliveries, selectedDate, shop.id]);

  const parsedAmount = useMemo(() => {
    const num = parseFloat(amount);
    return isNaN(num) || num <= 0 ? 0 : num;
  }, [amount]);

  const pendingAfter = useMemo(() => {
    return Math.max(0, todayDelivered - todayCollected - parsedAmount);
  }, [todayDelivered, todayCollected, parsedAmount]);

  const handleQuickAmount = (quickAmount: number) => {
    setAmount(quickAmount.toString());
    setShowPreview(true);
  };

  // Calculate today's delivered amount for this shop
  const todayDeliveredAmount = useMemo(() => {
    return deliveries
      .filter(d => d.delivery_date === selectedDate && d.shop_id === shop.id)
      .reduce((sum, d) => sum + d.total_amount, 0);
  }, [deliveries, selectedDate, shop.id]);

  // Calculate all previous pending amounts for this shop (from all days)
  const previousPendingAmount = useMemo(() => {
    return deliveries
      .filter(d => d.shop_id === shop.id && d.delivery_date !== selectedDate && (d.payment_status === 'pending' || d.payment_status === 'partial'))
      .reduce((sum, d) => {
        if (d.payment_status === 'pending') {
          return sum + d.total_amount;
        } else if (d.payment_status === 'partial') {
          return sum + (d.total_amount - d.payment_amount);
        }
        return sum;
      }, 0);
  }, [deliveries, selectedDate, shop.id]);

  // Calculate today's pending amount (today's delivery - today's payments)
  const todayPendingAmount = useMemo(() => {
    const todayDeliveries = deliveries.filter(d => 
      d.delivery_date === selectedDate && d.shop_id === shop.id
    );
    const totalDelivered = todayDeliveries.reduce((sum, d) => sum + d.total_amount, 0);
    const totalPaid = todayDeliveries.reduce((sum, d) => sum + (d.payment_amount || 0), 0);
    return totalDelivered - totalPaid;
  }, [deliveries, selectedDate, shop.id]);

  // Total amount due (today's pending + previous pending)
  const totalAmountDue = useMemo(() => {
    return todayPendingAmount + previousPendingAmount;
  }, [todayPendingAmount, previousPendingAmount]);

  // Payment validation calculations
  const maxPayment = totalAmountDue;
  const isValidPayment = parsedAmount > 0 && parsedAmount <= maxPayment;
  const isOverPayment = parsedAmount > maxPayment;

  const handleFullPayment = () => {
    setAmount(totalAmountDue.toString());
    setShowPreview(true);
  };

  const handleHalfPayment = () => {
    const half = totalAmountDue / 2;
    setAmount(half.toFixed(2));
    setShowPreview(true);
  };

  const handleSave = () => {
    if (isValidPayment) {
      if (paymentMode === 'paid') {
        // Handle payment - need to update multiple deliveries if needed
        let remainingAmount = parsedAmount;
        
        // Get all pending deliveries for this shop (oldest first)
        const pendingDeliveries = deliveries
          .filter(d => d.shop_id === shop.id && (d.payment_status === 'pending' || d.payment_status === 'partial'))
          .sort((a, b) => new Date(a.delivery_date).getTime() - new Date(b.delivery_date).getTime());
        
        // Process payments starting from oldest pending
        for (const delivery of pendingDeliveries) {
          if (remainingAmount <= 0) break;
          
          const deliveryPendingAmount = delivery.payment_status === 'pending' 
            ? delivery.total_amount 
            : delivery.total_amount - delivery.payment_amount;
          
          if (remainingAmount >= deliveryPendingAmount) {
            // Full payment for this delivery
            onUpdatePayment(delivery.id, 'paid', delivery.total_amount);
            remainingAmount -= deliveryPendingAmount;
          } else {
            // Partial payment for this delivery
            const newPaymentAmount = delivery.payment_amount + remainingAmount;
            onUpdatePayment(delivery.id, 'partial', newPaymentAmount);
            remainingAmount = 0;
          }
        }
        
        if (remainingAmount > 0) {
          toast.success(`✅ Payment of ${formatCurrency(parsedAmount)} recorded! (₹${formatCurrency(remainingAmount)} overpaid)`);
        } else {
          toast.success(`✅ Payment of ${formatCurrency(parsedAmount)} recorded!`);
        }
      } else {
        // Mark as pending - create a new pending entry for today
        const todayDelivery = deliveries.find(d => 
          d.delivery_date === selectedDate && d.shop_id === shop.id
        );
        
        if (todayDelivery) {
          onUpdatePayment(todayDelivery.id, 'pending', parsedAmount);
          toast.success(`⏰ Payment of ${formatCurrency(parsedAmount)} marked as pending for ${pendingDate}`);
        }
      }
      setAmount('');
      setShowPreview(false);
    }
  };

  const handleAmountChange = (value: string) => {
    // Allow only numbers and decimal point
    const cleanValue = value.replace(/[^0-9.]/g, '');
    setAmount(cleanValue);
    setShowPreview(cleanValue.length > 0);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-gradient-to-b from-background to-payment-light/20">
      {/* Shop Status Header */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 border-b border-primary/20 p-4">
        <div className="text-center space-y-2">
          <h3 className="font-semibold text-primary">{shop.name}</h3>
          <p className="text-xs text-muted-foreground">Shop ID: {shop.id}</p>
          
          {/* Status Grid */}
          <div className="grid grid-cols-3 gap-3 mt-3">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Today's Delivery</p>
              <p className="font-bold text-success">{formatCurrency(todayDeliveredAmount)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Collected</p>
              <p className="font-bold text-primary">{formatCurrency(todayCollected)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Total Due</p>
              <p className="font-bold text-warning">{formatCurrency(totalAmountDue)}</p>
            </div>
          </div>
          
          {/* Breakdown */}
          {previousPendingAmount > 0 && (
            <div className="bg-warning/10 border border-warning/20 rounded-lg p-3 mt-3">
              <div className="text-center space-y-1">
                <p className="text-xs text-warning font-medium">Amount Breakdown</p>
                <div className="flex justify-between text-xs">
                  <span>Today's Delivery:</span>
                  <span className="font-medium">{formatCurrency(todayDeliveredAmount)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Previous Pending:</span>
                  <span className="font-medium">{formatCurrency(previousPendingAmount)}</span>
                </div>
                <div className="border-t border-warning/20 pt-1 mt-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Total Due:</span>
                    <span>{formatCurrency(totalAmountDue)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="p-3 space-y-3">
          {/* Payment Mode Toggle */}
          <div className="flex bg-muted/50 rounded-lg p-1">
            <Button
              variant={paymentMode === 'paid' ? 'default' : 'ghost'}
              onClick={() => setPaymentMode('paid')}
              className="flex-1 h-8 text-xs"
              size="sm"
            >
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Mark as Paid
            </Button>
            <Button
              variant={paymentMode === 'pending' ? 'default' : 'ghost'}
              onClick={() => setPaymentMode('pending')}
              className="flex-1 h-8 text-xs"
              size="sm"
            >
              <Clock className="h-3 w-3 mr-1" />
              Mark as Pending
            </Button>
          </div>

          {/* Payment Amount Input - Compact */}
          <Card className="border-0 shadow-sm bg-card/95 backdrop-blur-sm">
            <CardContent className="p-3 space-y-3">
              <div>
                <label className="block text-xs font-medium mb-2 text-muted-foreground">
                  {paymentMode === 'paid' ? 'Payment Amount' : 'Pending Amount'}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground text-lg">₹</span>
                  <Input
                    type="text"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    className="pl-8 text-xl font-bold h-12 border-2 focus:border-payment"
                    inputMode="decimal"
                  />
                </div>
                
                {/* Validation Messages */}
                {isOverPayment && (
                  <div className="flex items-center space-x-2 mt-2 text-xs text-destructive bg-destructive-50 p-2 rounded-lg">
                    <AlertCircle className="h-3 w-3 flex-shrink-0" />
                    <span>Amount exceeds outstanding balance</span>
                  </div>
                )}
              </div>

              {/* Pending Date Selection */}
              {paymentMode === 'pending' && (
                <div>
                  <label className="block text-xs font-medium mb-2 text-muted-foreground">Payment Due Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="date"
                      value={pendingDate}
                      onChange={(e) => setPendingDate(e.target.value)}
                      className="pl-10 h-10"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>
              )}

              {/* Quick Payment Chips - Compact Grid */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Quick Amounts</p>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <Button
                    variant="outline"
                    onClick={handleFullPayment}
                    disabled={totalAmountDue <= 0}
                    className="h-10 p-2 flex flex-col items-center border-payment/20 hover:bg-payment-light"
                  >
                    <span className="text-xs font-medium">Full</span>
                    <span className="text-xs text-muted-foreground">
                      {formatCurrency(totalAmountDue)}
                    </span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleHalfPayment}
                    disabled={totalAmountDue <= 0}
                    className="h-10 p-2 flex flex-col items-center border-payment/20 hover:bg-payment-light"
                  >
                    <span className="text-xs font-medium">Half</span>
                    <span className="text-xs text-muted-foreground">
                      {formatCurrency(totalAmountDue / 2)}
                    </span>
                  </Button>
                </div>
                
                {/* Custom amount chips - Single row */}
                <div className="grid grid-cols-3 gap-2">
                  {[100, 500, 1000].map((quickAmount) => (
                    <Button
                      key={quickAmount}
                      variant="ghost"
                      size="sm"
                      onClick={() => handleQuickAmount(quickAmount)}
                      className="h-8 text-xs bg-primary-50 hover:bg-primary-100 text-primary"
                    >
                      ₹{quickAmount}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Preview - Inline Compact */}
          {showPreview && parsedAmount > 0 && (
            <Card className={`border-0 shadow-sm ${
              isValidPayment 
                ? 'bg-gradient-to-r from-payment-light to-success-50 border-l-4 border-l-payment' 
                : 'bg-gradient-to-r from-destructive-50 to-destructive-100 border-l-4 border-l-destructive'
            }`}>
              <CardContent className="p-3">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Outstanding</p>
                    <p className="text-sm font-bold text-pending">{formatCurrency(totalAmountDue)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {paymentMode === 'paid' ? 'Payment' : 'Pending'}
                    </p>
                    <p className={`text-sm font-bold ${isOverPayment ? 'text-destructive' : 'text-payment'}`}>
                      {formatCurrency(parsedAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Remaining</p>
                    <p className={`text-sm font-bold ${pendingAfter === 0 ? 'text-completed' : 'text-pending'}`}>
                      {formatCurrency(pendingAfter)}
                    </p>
                  </div>
                </div>
                {paymentMode === 'pending' && (
                  <div className="mt-2 text-center">
                    <Badge variant="outline" className="text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      Due: {pendingDate}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Compact Action Button */}
      <div className="p-3 bg-card border-t border-border/50">
        <Button
          onClick={handleSave}
          disabled={!isValidPayment}
          className={`w-full h-12 font-semibold ${
            isValidPayment 
              ? paymentMode === 'paid'
                ? 'bg-gradient-to-r from-payment to-payment-hover hover:from-payment-hover hover:to-payment shadow-lg'
                : 'bg-gradient-to-r from-warning to-warning-600 hover:from-warning-600 hover:to-warning shadow-lg text-white'
              : ''
          }`}
        >
          {paymentMode === 'paid' ? (
            <>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Save Payment
            </>
          ) : (
            <>
              <Clock className="h-4 w-4 mr-2" />
              Mark as Pending
            </>
          )}
        </Button>
        
        {/* Pending Notes Button */}
        {onSavePendingNote && (
          <div className="mt-2">
            <Button
              variant="outline"
              onClick={() => setShowPendingNotes(true)}
              className="w-full h-10"
            >
              <FileText className="h-4 w-4 mr-2" />
              Add Pending Note
            </Button>
          </div>
        )}
        
        {/* Safe area bottom padding */}
        <div className="safe-area-bottom" />
      </div>

      {/* Pending Notes Dialog */}
      {onSavePendingNote && (
        <PendingNotesDialog
          isOpen={showPendingNotes}
          onClose={() => setShowPendingNotes(false)}
          shopId={shop.id}
          shopName={shop.name}
          onSaveNote={async (amount, note) => {
            if (onSavePendingNote) {
              // Find the current delivery for this shop
              const currentDelivery = deliveries.find(d => 
                d.shop_id === shop.id && d.delivery_date === selectedDate
              );
              
              if (currentDelivery) {
                await onSavePendingNote(shop.id, currentDelivery.id, amount, note);
                setShowPendingNotes(false);
                toast.success('Pending note added successfully');
              } else {
                toast.error('No delivery found for this shop today');
              }
            }
          }}
          pendingNotes={pendingNotes}
        />
      )}
    </div>
  );
}