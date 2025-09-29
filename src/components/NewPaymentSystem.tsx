import React, { useState, useMemo } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { formatCurrency } from '../utils/formatters';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface PaymentSystemProps {
  shop: any;
  deliveries: any[];
  selectedDate: string;
  onUpdatePayment: (deliveryId: string, status: 'paid' | 'partial' | 'pending', amount: number) => void;
}

export function NewPaymentSystem({ shop, deliveries, selectedDate, onUpdatePayment }: PaymentSystemProps) {
  const [paymentAmount, setPaymentAmount] = useState('');

  // Calculate shop's payment status
  const shopPaymentStatus = useMemo(() => {
    const shopDeliveries = deliveries.filter(d => d.shop_id === shop.id);
    
    // Group by date
    const deliveriesByDate = shopDeliveries.reduce((acc, delivery) => {
      const date = delivery.delivery_date;
      if (!acc[date]) acc[date] = [];
      acc[date].push(delivery);
      return acc;
    }, {} as Record<string, any[]>);

    // Calculate status for each date
    const dateStatuses = Object.entries(deliveriesByDate).map(([date, dateDeliveries]) => {
      const totalDelivered = dateDeliveries.reduce((sum, d) => sum + d.total_amount, 0);
      const totalPaid = dateDeliveries.reduce((sum, d) => sum + (d.payment_amount || 0), 0);
      
      return {
        date,
        totalDelivered,
        totalPaid,
        remaining: totalDelivered - totalPaid,
        status: totalPaid >= totalDelivered ? 'paid' : totalPaid > 0 ? 'partial' : 'pending'
      };
    });

    // Calculate overall status
    const totalDelivered = dateStatuses.reduce((sum, d) => sum + d.totalDelivered, 0);
    const totalPaid = dateStatuses.reduce((sum, d) => sum + d.totalPaid, 0);
    const totalRemaining = totalDelivered - totalPaid;

    return {
      totalDelivered,
      totalPaid,
      totalRemaining,
      dateStatuses,
      overallStatus: totalPaid >= totalDelivered ? 'paid' : totalPaid > 0 ? 'partial' : 'pending'
    };
  }, [deliveries, shop.id]);

  const handlePayment = () => {
    const amount = parseFloat(paymentAmount);
    if (amount <= 0) return;

    // Process payment chronologically (oldest first)
    let remainingAmount = amount;
    const pendingDeliveries = deliveries
      .filter(d => d.shop_id === shop.id && d.payment_status !== 'paid')
      .sort((a, b) => new Date(a.delivery_date).getTime() - new Date(b.delivery_date).getTime());

    for (const delivery of pendingDeliveries) {
      if (remainingAmount <= 0) break;

      const deliveryRemaining = delivery.payment_status === 'pending' 
        ? delivery.total_amount 
        : delivery.total_amount - delivery.payment_amount;

      if (remainingAmount >= deliveryRemaining) {
        // Full payment for this delivery
        onUpdatePayment(delivery.id, 'paid', delivery.total_amount);
        remainingAmount -= deliveryRemaining;
      } else {
        // Partial payment for this delivery
        const newPaymentAmount = (delivery.payment_amount || 0) + remainingAmount;
        onUpdatePayment(delivery.id, 'partial', newPaymentAmount);
        remainingAmount = 0;
      }
    }

    setPaymentAmount('');
  };

  return (
    <div className="space-y-4">
      {/* Payment Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Payment Summary</span>
            <Badge variant={shopPaymentStatus.overallStatus === 'paid' ? 'default' : 
                           shopPaymentStatus.overallStatus === 'partial' ? 'secondary' : 'destructive'}>
              {shopPaymentStatus.overallStatus === 'paid' ? 'Fully Paid' :
               shopPaymentStatus.overallStatus === 'partial' ? 'Partially Paid' : 'Pending'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">{formatCurrency(shopPaymentStatus.totalDelivered)}</div>
              <div className="text-sm text-muted-foreground">Total Delivered</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-success">{formatCurrency(shopPaymentStatus.totalPaid)}</div>
              <div className="text-sm text-muted-foreground">Total Paid</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-destructive">{formatCurrency(shopPaymentStatus.totalRemaining)}</div>
              <div className="text-sm text-muted-foreground">Remaining</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment by Date */}
      <Card>
        <CardHeader>
          <CardTitle>Payment by Date</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {shopPaymentStatus.dateStatuses.map((dateStatus) => (
              <div key={dateStatus.date} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    dateStatus.status === 'paid' ? 'bg-success/10' :
                    dateStatus.status === 'partial' ? 'bg-warning/10' : 'bg-destructive/10'
                  }`}>
                    {dateStatus.status === 'paid' ? (
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    ) : dateStatus.status === 'partial' ? (
                      <Clock className="h-4 w-4 text-warning" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-destructive" />
                    )}
                  </div>
                  <div>
                    <div className="font-medium">{new Date(dateStatus.date).toLocaleDateString()}</div>
                    <div className="text-sm text-muted-foreground">
                      {dateStatus.status === 'paid' ? 'Fully Paid' :
                       dateStatus.status === 'partial' ? 'Partially Paid' : 'Pending'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatCurrency(dateStatus.totalDelivered)}</div>
                  {dateStatus.status === 'partial' && (
                    <div className="text-sm text-muted-foreground">
                      Paid: {formatCurrency(dateStatus.totalPaid)}
                    </div>
                  )}
                  {dateStatus.remaining > 0 && (
                    <div className="text-sm text-destructive">
                      Due: {formatCurrency(dateStatus.remaining)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Payment Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <Button
              variant="default"
              className="w-full bg-primary text-primary-foreground"
            >
              Collect Payment
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Payment Amount</Label>
            <Input
              id="amount"
              type="number"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="Enter amount"
            />
            
            {/* Live Calculation Display */}
            {paymentAmount && parseFloat(paymentAmount) > 0 && (
              <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                <div className="text-sm font-medium text-foreground">Payment Breakdown:</div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount Entered:</span>
                    <span className="font-medium">{formatCurrency(parseFloat(paymentAmount))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Due:</span>
                    <span className="font-medium">{formatCurrency(shopPaymentStatus.totalRemaining)}</span>
                  </div>
                </div>
                
                {parseFloat(paymentAmount) < shopPaymentStatus.totalRemaining ? (
                  <div className="mt-2 p-2 bg-warning/10 rounded text-warning text-sm">
                    <div className="flex justify-between">
                      <span>Will be Collected:</span>
                      <span className="font-medium">{formatCurrency(parseFloat(paymentAmount))}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Will remain Pending:</span>
                      <span className="font-medium">{formatCurrency(shopPaymentStatus.totalRemaining - parseFloat(paymentAmount))}</span>
                    </div>
                  </div>
                ) : parseFloat(paymentAmount) === shopPaymentStatus.totalRemaining ? (
                  <div className="mt-2 p-2 bg-success/10 rounded text-success text-sm">
                    <div className="flex justify-between">
                      <span>Full Payment - All will be Collected:</span>
                      <span className="font-medium">{formatCurrency(parseFloat(paymentAmount))}</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 p-2 bg-info/10 rounded text-info text-sm">
                    <div className="flex justify-between">
                      <span>Overpayment:</span>
                      <span className="font-medium">{formatCurrency(parseFloat(paymentAmount) - shopPaymentStatus.totalRemaining)}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      All pending amounts will be cleared
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handlePayment}
              disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
              className="flex-1"
            >
              Process Payment
            </Button>
            <Button
              onClick={() => setPaymentAmount(shopPaymentStatus.totalRemaining.toString())}
              variant="outline"
            >
              Full Amount
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
