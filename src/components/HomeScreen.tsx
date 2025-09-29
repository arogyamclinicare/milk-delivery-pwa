import { useMemo, useState, memo } from 'react';
import { DailyStats, Shop } from '../App';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { 
  TrendingUp, 
  DollarSign, 
  Clock, 
  Store, 
  RefreshCw,
  History,
  BarChart3
} from 'lucide-react';

interface HomeScreenProps {
  selectedDate: string;
  onNavigateToShop: (shop: Shop, defaultTab?: 'delivery' | 'payment' | 'notes' | 'history') => void;
  onShowReports: () => void;
  onOpenShops: () => void;
  onResetDaily: () => void;
  dailyStats: DailyStats;
}

interface HistoryStats {
  daily: { date: string; delivered: number; collected: number; pending: number }[];
  weekly: { delivered: number; collected: number; pending: number };
  monthly: { delivered: number; collected: number; pending: number };
}

export const HomeScreen = memo(function HomeScreen({
  selectedDate,
  onShowReports,
  onOpenShops,
  onResetDaily,
  dailyStats
}: HomeScreenProps) {
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [historyPeriod, setHistoryPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Calculate history statistics (empty for clean start)
  const historyStats = useMemo((): HistoryStats => {
    return { 
      daily: [], 
      weekly: { delivered: 0, collected: 0, pending: 0 }, 
      monthly: { delivered: 0, collected: 0, pending: 0 } 
    };
  }, []);

  // Today's route progress
  const routeProgress = useMemo(() => {
    return {
      completed: dailyStats.shopsVisited,
      total: dailyStats.totalShops,
      percentage: dailyStats.totalShops > 0 ? Math.round((dailyStats.shopsVisited / dailyStats.totalShops) * 100) : 0
    };
  }, [dailyStats]);


  return (
    <div className="space-y-6 p-4">

      {/* Today's Route Card */}
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Today's Route</h2>
            <Badge variant="secondary" className="text-xs">
              {formatDate(selectedDate)}
            </Badge>
          </div>
          
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="flex items-center justify-center w-8 h-8 bg-success/10 rounded-lg mb-2 mx-auto">
                <TrendingUp className="h-4 w-4 text-success" />
              </div>
              <p className="text-sm font-medium text-foreground">Delivered</p>
              <p className="text-lg font-bold text-success">{formatCurrency(dailyStats.delivered)}</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center w-8 h-8 bg-payment/10 rounded-lg mb-2 mx-auto">
                <DollarSign className="h-4 w-4 text-payment" />
              </div>
              <p className="text-sm font-medium text-foreground">Collected</p>
              <p className="text-lg font-bold text-payment">{formatCurrency(dailyStats.collected)}</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center w-8 h-8 bg-pending/10 rounded-lg mb-2 mx-auto">
                <Clock className="h-4 w-4 text-pending" />
              </div>
              <p className="text-sm font-medium text-foreground">Pending</p>
              <p className="text-lg font-bold text-pending">{formatCurrency(dailyStats.pending)}</p>
            </div>
          </div>

          {/* Route Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Route Progress</span>
              </div>
              <span className="text-sm text-muted-foreground">
                {routeProgress.completed}/{routeProgress.total} Shops
              </span>
            </div>
            
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${routeProgress.percentage}%` }}
              />
            </div>
            
            <p className="text-xs text-muted-foreground text-center">
              {routeProgress.percentage}% Complete
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <Button
          onClick={onOpenShops}
          className="h-12 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <Store className="h-4 w-4 mr-2" />
          Start Route
        </Button>
        
        <Button
          variant="outline"
          onClick={onResetDaily}
          className="h-12"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Reset Daily
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Quick Actions</h3>
        
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            onClick={() => setShowHistoryDialog(true)}
            className="h-10 justify-start"
          >
            <History className="h-4 w-4 mr-2" />
            View History
          </Button>
          
          <Button
            variant="outline"
            onClick={onShowReports}
            className="h-10 justify-start"
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Reports
          </Button>
        </div>
      </div>

      {/* History Dialog */}
      <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delivery History</DialogTitle>
            <DialogDescription>
              View your delivery performance over time
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex gap-2">
              <Button
                variant={historyPeriod === 'daily' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHistoryPeriod('daily')}
              >
                Daily
              </Button>
              <Button
                variant={historyPeriod === 'weekly' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHistoryPeriod('weekly')}
              >
                Weekly
              </Button>
              <Button
                variant={historyPeriod === 'monthly' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHistoryPeriod('monthly')}
              >
                Monthly
              </Button>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <span className="text-sm font-medium">Delivered</span>
                <span className="font-bold text-success">
                  {formatCurrency(historyPeriod === 'daily' ? 0 : historyStats[historyPeriod].delivered)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <span className="text-sm font-medium">Collected</span>
                <span className="font-bold text-payment">
                  {formatCurrency(historyPeriod === 'daily' ? 0 : historyStats[historyPeriod].collected)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <span className="text-sm font-medium">Pending</span>
                <span className="font-bold text-pending">
                  {formatCurrency(historyPeriod === 'daily' ? 0 : historyStats[historyPeriod].pending)}
                </span>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
});