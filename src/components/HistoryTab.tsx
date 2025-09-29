import { useMemo, useState } from 'react';
import { Shop, Product, Delivery, DailyNote } from '../App';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
// import { Separator } from './ui/separator';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  History, 
  Package, 
  DollarSign, 
  StickyNote, 
  // Calendar,
  // TrendingUp,
  // TrendingDown,
  // ArrowRight
} from 'lucide-react';

interface HistoryTabProps {
  shop: Shop;
  products: Product[];
  deliveries: Delivery[];
  dailyNotes: DailyNote[];
}

interface TransactionItem {
  id: string;
  type: 'delivery' | 'payment' | 'note';
  date: string;
  timestamp: string;
  amount?: number;
  items?: Array<{ milkTypeId: string; quantity: number; product?: Product }>;
  text?: string;
}

export function HistoryTab({ shop, products, deliveries, dailyNotes }: HistoryTabProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('week');

  // Combine and sort all transactions
  const transactions = useMemo(() => {
    const combined: TransactionItem[] = [
      ...deliveries
        .filter(d => d.shop_id === shop.id)
        .map(d => ({
          id: d.id,
          type: 'delivery' as const,
          date: d.delivery_date,
          timestamp: d.created_at,
          amount: d.total_amount,
          items: [{
            milkTypeId: d.milk_type_id,
            quantity: d.quantity,
            product: products.find(p => p.id === d.milk_type_id)
          }]
        })),
      ...dailyNotes
        .filter(n => n.delivery_boy_id) // Filter by delivery boy for now
        .map(n => ({
          id: n.id,
          type: 'note' as const,
          date: n.note_date,
          timestamp: n.created_at,
          text: n.note
        }))
    ];

    return combined.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [shop.id, deliveries, dailyNotes, products]);

  // Filter transactions by period
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const cutoffDate = new Date();
    
    switch (selectedPeriod) {
      case 'week':
        cutoffDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        cutoffDate.setMonth(now.getMonth() - 1);
        break;
      case 'all':
        return transactions;
    }
    
    return transactions.filter(t => new Date(t.timestamp) >= cutoffDate);
  }, [transactions, selectedPeriod]);

  // Calculate summary statistics
  const summary = useMemo(() => {
    const shopDeliveries = deliveries.filter(d => d.shop_id === shop.id);
    
    const totalDelivered = shopDeliveries
      .reduce((sum, d) => sum + d.total_amount, 0);
    
    const totalPaid = shopDeliveries
      .filter(d => d.payment_status === 'paid')
      .reduce((sum, d) => sum + d.payment_amount, 0);

    const productSummary = shopDeliveries
      .map(d => ({
        milkTypeId: d.milk_type_id,
        quantity: d.quantity,
        product: products.find(p => p.id === d.milk_type_id)
      }))
      .reduce((acc, item) => {
        const existing = acc.find(p => p.milkTypeId === item.milkTypeId);
        if (existing) {
          existing.quantity += item.quantity;
        } else {
          acc.push(item);
        }
        return acc;
      }, [] as Array<{ milkTypeId: string; quantity: number; product?: Product }>);

    return {
      totalDelivered,
      totalPaid,
      currentPending: totalDelivered - totalPaid,
      productSummary
    };
  }, [shop.id, deliveries, dailyNotes, products]);

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'delivery':
        return <Package className="h-4 w-4 text-delivery" />;
      case 'payment':
        return <DollarSign className="h-4 w-4 text-payment" />;
      case 'note':
        return <StickyNote className="h-4 w-4 text-muted-foreground" />;
      default:
        return <History className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const formatTransactionTime = (timestamp: string) => {
    const date = new Date(timestamp);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    return date.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-auto">
        <div className="p-3 space-y-4">
          {/* Summary Stats */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center space-x-2">
                <History className="h-4 w-4 text-primary" />
                <span>Business Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Total Delivered</p>
                  <p className="font-bold text-delivery">{formatCurrency(summary.totalDelivered)}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Total Collected</p>
                  <p className="font-bold text-payment">{formatCurrency(summary.totalPaid)}</p>
                </div>
              </div>
              <div className="border-t border-border my-3" />
              <div className="text-center">
                <p className="text-xs text-muted-foreground">Current Outstanding</p>
                <p className="font-bold text-warning">{formatCurrency(summary.currentPending)}</p>
              </div>
            </CardContent>
          </Card>

          {/* Product Summary */}
          {summary.productSummary.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center space-x-2">
                  <Package className="h-4 w-4 text-delivery" />
                  <span>Products Delivered</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2">
                  {summary.productSummary.map((item) => (
                    <div key={item.milkTypeId} className="flex justify-between items-center">
                      <span className="text-sm">{item.product?.name || 'Unknown Product'}</span>
                      <Badge variant="outline" className="text-xs">
                        {item.quantity} units
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Period Filter */}
          <div className="flex justify-center">
            <div className="bg-muted/50 rounded-lg p-1 flex">
              {[
                { key: 'week', label: '7 Days' },
                { key: 'month', label: '30 Days' },
                { key: 'all', label: 'All Time' }
              ].map((period) => (
                <Button
                  key={period.key}
                  variant={selectedPeriod === period.key ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedPeriod(period.key as 'week' | 'month' | 'all')}
                  className="h-8 px-3 text-xs"
                >
                  {period.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Transactions List */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center space-x-2">
                <History className="h-4 w-4 text-muted-foreground" />
                <span>Recent Transactions</span>
                <Badge variant="outline" className="text-xs ml-auto">
                  {filteredTransactions.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {filteredTransactions.length > 0 ? (
                <div className="space-y-3">
                  {filteredTransactions.map((transaction) => (
                    <div 
                      key={transaction.id}
                      className="flex items-start space-x-3 p-3 rounded-lg bg-muted/30 border border-border/50"
                    >
                      <div className="shrink-0 mt-1">
                        {getTransactionIcon(transaction.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium capitalize">
                            {transaction.type}
                          </span>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">
                              {formatDate(transaction.date)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatTransactionTime(transaction.timestamp)}
                            </p>
                          </div>
                        </div>
                        
                        {transaction.type === 'delivery' && transaction.items && (
                          <div className="mt-2">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs text-muted-foreground">Items:</span>
                              <span className="text-sm font-semibold text-delivery">
                                {formatCurrency(transaction.amount || 0)}
                              </span>
                            </div>
                            <div className="space-y-1">
                              {transaction.items.slice(0, 3).map((item, idx) => (
                                <div key={idx} className="flex justify-between text-xs">
                                  <span>{item.product?.name || 'Unknown'}</span>
                                  <span className="text-muted-foreground">×{item.quantity}</span>
                                </div>
                              ))}
                              {transaction.items.length > 3 && (
                                <p className="text-xs text-muted-foreground">
                                  +{transaction.items.length - 3} more items
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                        
                        {transaction.type === 'payment' && (
                          <div className="mt-1">
                            <span className="text-sm font-semibold text-payment">
                              {formatCurrency(transaction.amount || 0)}
                            </span>
                          </div>
                        )}
                        
                        {transaction.type === 'note' && (
                          <div className="mt-1">
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {transaction.text}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No transactions found for this period</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        {/* Safe area bottom padding */}
        <div className="safe-area-bottom" />
      </div>
    </div>
  );
}