import React, { useState, useEffect, useMemo, memo } from 'react';
import { MessageCircle, Clock, DollarSign, Truck, CheckCircle2, AlertCircle, Plus, Calendar, Store } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { SupabaseService } from '../utils/supabase';

interface ActivityLog {
  id: string;
  shop_id: string;
  shop_name?: string;
  delivery_boy_id: string;
  activity_type: 'delivery_created' | 'delivery_updated' | 'payment_collected' | 'payment_partial' | 'payment_pending' | 'note_added' | 'reset_daily';
  message: string;
  amount: number;
  delivery_date: string;
  created_at: string;
}

interface ChatInterfaceProps {
  selectedDate: string;
  deliveryBoyId?: string;
}

export const ChatInterface = memo(function ChatInterface({ 
  selectedDate, 
  deliveryBoyId 
}: ChatInterfaceProps) {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'delivery' | 'payment' | 'notes'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Load activities for the selected date
  useEffect(() => {
    const loadActivities = async () => {
      try {
        setIsLoading(true);
        const activitiesData = await SupabaseService.fetchActivityLog(selectedDate, deliveryBoyId);
        setActivities(activitiesData);
      } catch (error) {
        console.error('Failed to load activities:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadActivities();
  }, [selectedDate, deliveryBoyId]);

  // Filter and search activities
  const filteredActivities = useMemo(() => {
    let filtered = activities;

    // Filter by type
    if (filter !== 'all') {
      const typeMap = {
        delivery: ['delivery_created', 'delivery_updated'],
        payment: ['payment_collected', 'payment_partial', 'payment_pending'],
        notes: ['note_added']
      };
      filtered = filtered.filter(activity => 
        typeMap[filter].includes(activity.activity_type)
      );
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(activity => 
        activity.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.shop_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [activities, filter, searchTerm]);

  // Get activity icon and color
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'delivery_created':
      case 'delivery_updated':
        return <Truck className="h-4 w-4 text-blue-500" />;
      case 'payment_collected':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'payment_partial':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'payment_pending':
        return <Clock className="h-4 w-4 text-orange-500" />;
      case 'note_added':
        return <MessageCircle className="h-4 w-4 text-purple-500" />;
      case 'reset_daily':
        return <Calendar className="h-4 w-4 text-gray-500" />;
      default:
        return <MessageCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  // Get activity color
  const getActivityColor = (type: string) => {
    switch (type) {
      case 'delivery_created':
      case 'delivery_updated':
        return 'bg-blue-50 border-blue-200';
      case 'payment_collected':
        return 'bg-green-50 border-green-200';
      case 'payment_partial':
        return 'bg-yellow-50 border-yellow-200';
      case 'payment_pending':
        return 'bg-orange-50 border-orange-200';
      case 'note_added':
        return 'bg-purple-50 border-purple-200';
      case 'reset_daily':
        return 'bg-gray-50 border-gray-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  // Format time
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading activities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Header */}
      <div className="p-4 bg-primary text-primary-foreground">
        <div className="flex items-center gap-2 mb-2">
          <MessageCircle className="h-5 w-5" />
          <h1 className="text-xl font-bold">Daily Activities</h1>
        </div>
        <p className="text-sm opacity-90">
          {formatDate(selectedDate)} • {activities.length} activities
        </p>
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-border">
        <div className="flex gap-2 mb-3">
          {(['all', 'delivery', 'payment', 'notes'] as const).map((filterType) => (
            <Button
              key={filterType}
              onClick={() => setFilter(filterType)}
              variant={filter === filterType ? 'default' : 'outline'}
              size="sm"
              className="capitalize"
            >
              {filterType === 'all' ? 'All' : filterType}
            </Button>
          ))}
        </div>
        
        <Input
          placeholder="Search activities..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Activities List */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {filteredActivities.length > 0 ? (
            filteredActivities.map((activity) => (
              <Card 
                key={activity.id}
                data-testid="activity-item"
                className={`border-l-4 ${getActivityColor(activity.activity_type)}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getActivityIcon(activity.activity_type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {activity.shop_name && (
                          <Badge variant="outline" className="text-xs">
                            <Store className="h-3 w-3 mr-1" />
                            {activity.shop_name}
                          </Badge>
                        )}
                        <Badge variant="secondary" className="text-xs">
                          {formatTime(activity.created_at)}
                        </Badge>
                      </div>
                      
                      <p className="text-sm font-medium text-foreground mb-1">
                        {activity.message}
                      </p>
                      
                      {activity.amount > 0 && (
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm font-semibold text-primary">
                            {formatCurrency(activity.amount)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No activities found</p>
              <p className="text-sm">
                {searchTerm ? 'Try adjusting your search terms' : 'Activities will appear here as you work'}
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
});
