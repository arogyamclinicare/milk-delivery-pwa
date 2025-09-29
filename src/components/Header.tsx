import { ArrowLeft, Calendar, BarChart3 } from 'lucide-react';
import { Button } from './ui/button';
import { formatDate } from '../utils/formatters';

interface HeaderProps {
  currentView: 'home' | 'delivery' | 'collection' | 'reports' | 'settings' | 'shops' | 'shop-detail' | 'chat';
  selectedDate: string;
  shopName?: string;
  onNavigateBack: () => void;
  onShowReports: () => void;
  onOpenShops: () => void;
  onDateChange: (date: string) => void;
}

export function Header({
  currentView,
  selectedDate,
  shopName,
  onNavigateBack,
  onShowReports,
  onDateChange
}: HeaderProps) {
  const getTitle = () => {
    switch (currentView) {
      case 'home':
        return 'BrainGrid Milk';
      case 'delivery':
        return 'Delivery Route';
      case 'collection':
        return 'Collection';
      case 'reports':
        return 'Reports';
      case 'settings':
        return 'Settings';
      case 'shops':
        return 'Select Shop';
      case 'shop-detail':
        return 'Shop Details';
      default:
        return 'BrainGrid Milk';
    }
  };

  const getSubtitle = () => {
    if (['home', 'delivery', 'collection'].includes(currentView)) {
      return formatDate(selectedDate);
    }
    return null;
  };

  return (
    <header className="bg-card border-b border-border safe-area-top">
      <div className="flex items-center justify-between p-4 min-h-[64px]">
        {/* Left side */}
        <div className="flex items-center space-x-3">
          {!['home', 'delivery', 'collection', 'reports', 'settings'].includes(currentView) && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onNavigateBack}
              className="touch-target shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold truncate">{getTitle()}</h1>
            {getSubtitle() && (
              <p className="text-sm text-muted-foreground">{getSubtitle()}</p>
            )}
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-2">
          {['home', 'delivery', 'collection'].includes(currentView) && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'date';
                input.value = selectedDate;
                input.onchange = (e) => onDateChange((e.target as HTMLInputElement).value);
                input.click();
              }}
              className="touch-target"
            >
              <Calendar className="h-5 w-5" />
            </Button>
          )}
          
          {currentView === 'home' && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={onShowReports}
                className="touch-target"
              >
                <BarChart3 className="h-5 w-5" />
              </Button>
              

            </>
          )}
          
          {currentView === 'shop-detail' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onShowReports}
              className="touch-target"
            >
              <BarChart3 className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}