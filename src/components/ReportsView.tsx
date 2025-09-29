// import React from 'react';
import { BarChart3, Clock, Calendar } from 'lucide-react';
import { Button } from './ui/button';
// import { Shop, Delivery } from '../App';

interface ReportsViewProps {
  onShowDailyReports?: () => void;
}

export function ReportsView({ onShowDailyReports }: ReportsViewProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
            <BarChart3 size={16} className="text-muted-foreground" />
          </div>
          <h2 className="text-lg font-semibold">Reports</h2>
        </div>

        {/* Daily Reports Button */}
        {onShowDailyReports && (
          <div className="mb-6">
            <Button
              onClick={onShowDailyReports}
              className="w-full h-12"
              size="lg"
            >
              <Calendar className="h-4 w-4 mr-2" />
              View Daily Reports
            </Button>
          </div>
        )}

        {/* Coming Soon Content */}
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <Clock size={24} className="text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Advanced Reports Coming Soon</h3>
          <p className="text-muted-foreground max-w-sm">
            More analytics and reporting features are under development. 
            You'll soon be able to view detailed analytics, 
            route performance, and business insights.
          </p>
        </div>
      </div>

      {/* Bottom padding for navigation */}
      <div className="h-20"></div>
    </div>
  );
}