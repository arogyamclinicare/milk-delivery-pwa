import { useState } from 'react';
import { 
  Settings, 
  Store, 
  Edit3, 
  Plus, 
  Trash2, 
  Save,
  X,
  User,
  RefreshCw
} from 'lucide-react';
import { Shop, DeliveryBoy } from '../App';
import { SupabaseService } from '../utils/supabase';
import { toast } from 'sonner';
// import { formatCurrency } from '../utils/formatters';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface SettingsViewProps {
  shops: Shop[];
  deliveryBoys: DeliveryBoy[];
  selectedDeliveryBoy: DeliveryBoy | null;
  onDeliveryBoyChange: (boy: DeliveryBoy) => void;
  onResetDaily: () => void;
  onShopsChange: (shops: Shop[]) => void;
}

export function SettingsView({
  shops,
  deliveryBoys,
  selectedDeliveryBoy,
  onDeliveryBoyChange,
  onResetDaily,
  onShopsChange
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<'delivery-boys' | 'shops' | 'system'>('delivery-boys');
  const [editingShop, setEditingShop] = useState<string | null>(null);
  const [newShopData, setNewShopData] = useState({
    name: '',
    address: '',
    phone: '',
    owner_name: '',
    route_number: ''
  });
  const [showAddShop, setShowAddShop] = useState(false);

  const [editShopData, setEditShopData] = useState<{name: string; address: string; phone: string; owner_name: string; route_number: string}>({
    name: '',
    address: '',
    phone: '',
    owner_name: '',
    route_number: ''
  });

  const handleEditShop = (shop: Shop) => {
    setEditingShop(shop.id);
    setEditShopData({
      name: shop.name,
      address: shop.address || '',
      phone: shop.phone || '',
      owner_name: shop.owner_name || '',
      route_number: shop.route_number || ''
    });
  };

  const handleSaveShop = async () => {
    if (editingShop && editShopData.name.trim()) {
      try {
        await SupabaseService.updateShop(editingShop, {
          name: editShopData.name.trim(),
          address: editShopData.address.trim(),
          phone: editShopData.phone.trim(),
          owner_name: editShopData.owner_name.trim(),
          route_number: editShopData.route_number.trim()
        });
        
        // Update the shops list
        const updatedShops = shops.map(shop => 
          shop.id === editingShop 
            ? { ...shop, name: editShopData.name.trim(), address: editShopData.address.trim(), phone: editShopData.phone.trim(), owner_name: editShopData.owner_name.trim(), route_number: editShopData.route_number.trim() }
            : shop
        );
        onShopsChange(updatedShops);
        
        setEditingShop(null);
        setEditShopData({ name: '', address: '', phone: '', owner_name: '', route_number: '' });
        toast.success('Shop updated successfully');
      } catch (error) {
        toast.error('Failed to update shop');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingShop(null);
    setEditShopData({ name: '', address: '', phone: '', owner_name: '' });
  };

  const handleAddShop = async () => {
    if (newShopData.name.trim()) {
      try {
        const newShop = await SupabaseService.createShop({
          name: newShopData.name.trim(),
          address: newShopData.address.trim(),
          phone: newShopData.phone.trim(),
          owner_name: newShopData.owner_name.trim(),
          route_number: newShopData.route_number.trim()
        });
        
        // Add the new shop to the shops list
        onShopsChange([...shops, newShop]);
        
        setNewShopData({ name: '', address: '', phone: '', owner_name: '', route_number: '' });
        setShowAddShop(false);
        toast.success('Shop added successfully');
      } catch (error) {
        toast.error('Failed to add shop');
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your app configuration</p>
      </div>

      {/* Tab Navigation */}
      <div className="p-4 border-b border-border">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('delivery-boys')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'delivery-boys'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            <User className="h-4 w-4 mr-2 inline" />
            Delivery Boys
          </button>
          <button
            onClick={() => setActiveTab('shops')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'shops'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            <Store className="h-4 w-4 mr-2 inline" />
            Shops
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'system'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            <Settings className="h-4 w-4 mr-2 inline" />
            System
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto overscroll-contain">
        {/* Delivery Boys Tab */}
        {activeTab === 'delivery-boys' && (
          <div className="p-4 space-y-4">
            <h3 className="font-medium text-foreground">Delivery Boys</h3>
            <div className="space-y-3">
              {deliveryBoys.map((boy) => (
                <div
                  key={boy.id}
                  className={`bg-card border border-border rounded-lg p-4 cursor-pointer transition-colors ${
                    selectedDeliveryBoy?.id === boy.id
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-muted/50'
                  }`}
                  onClick={() => onDeliveryBoyChange(boy)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">{boy.name}</h4>
                        <p className="text-sm text-muted-foreground">{boy.phone || 'No phone'}</p>
                      </div>
                    </div>
                    {selectedDeliveryBoy?.id === boy.id && (
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shops Tab */}
        {activeTab === 'shops' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-foreground">Shops</h3>
              <Button
                onClick={() => setShowAddShop(true)}
                size="sm"
                className="h-8"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Shop
              </Button>
            </div>

            {/* Add Shop Form */}
            {showAddShop && (
              <div className="bg-card border border-border rounded-lg p-4 space-y-3">
                <h4 className="font-medium text-foreground">Add New Shop</h4>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="new-shop-name">Shop Name *</Label>
                    <Input
                      id="new-shop-name"
                      value={newShopData.name}
                      onChange={(e) => setNewShopData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter shop name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="new-shop-address">Address</Label>
                    <Input
                      id="new-shop-address"
                      value={newShopData.address}
                      onChange={(e) => setNewShopData(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="Enter shop address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="new-shop-phone">Phone</Label>
                    <Input
                      id="new-shop-phone"
                      value={newShopData.phone}
                      onChange={(e) => setNewShopData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="new-shop-owner">Owner Name</Label>
                    <Input
                      id="new-shop-owner"
                      value={newShopData.owner_name}
                      onChange={(e) => setNewShopData(prev => ({ ...prev, owner_name: e.target.value }))}
                      placeholder="Enter owner name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="new-shop-route">Route Number</Label>
                    <Input
                      id="new-shop-route"
                      value={newShopData.route_number}
                      onChange={(e) => setNewShopData(prev => ({ ...prev, route_number: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddShop();
                        }
                      }}
                      placeholder="Enter route number (e.g., Route 1, Route A)"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleAddShop} size="sm" type="button">
                      <Save className="h-4 w-4 mr-2" />
                      Add
                    </Button>
                    <Button onClick={() => setShowAddShop(false)} variant="outline" size="sm" type="button">
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Shops List */}
            <div className="space-y-3">
              {shops.map((shop) => (
                <div
                  key={shop.id}
                  className="bg-card border border-border rounded-lg p-4"
                >
                  {editingShop === shop.id ? (
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor={`name-${shop.id}`}>Shop Name</Label>
                        <Input
                          id={`name-${shop.id}`}
                          value={editShopData.name}
                          onChange={(e) => setEditShopData(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`address-${shop.id}`}>Address</Label>
                        <Input
                          id={`address-${shop.id}`}
                          value={editShopData.address}
                          onChange={(e) => setEditShopData(prev => ({ ...prev, address: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`phone-${shop.id}`}>Phone</Label>
                        <Input
                          id={`phone-${shop.id}`}
                          value={editShopData.phone}
                          onChange={(e) => setEditShopData(prev => ({ ...prev, phone: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`owner-${shop.id}`}>Owner Name</Label>
                        <Input
                          id={`owner-${shop.id}`}
                          value={editShopData.owner_name}
                          onChange={(e) => setEditShopData(prev => ({ ...prev, owner_name: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`route-${shop.id}`}>Route Number</Label>
                        <Input
                          id={`route-${shop.id}`}
                          value={editShopData.route_number}
                          onChange={(e) => setEditShopData(prev => ({ ...prev, route_number: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveShop();
                            }
                          }}
                          placeholder="Enter route number"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handleSaveShop} size="sm" type="button">
                          <Save className="h-4 w-4 mr-2" />
                          Save
                        </Button>
                        <Button onClick={handleCancelEdit} variant="outline" size="sm" type="button">
                          <X className="h-4 w-4 mr-2" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Store className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-foreground">{shop.name}</h4>
                          <p className="text-sm text-muted-foreground">{shop.address || 'No address'}</p>
                          <p className="text-sm text-muted-foreground">{shop.phone || 'No phone'}</p>
                          <p className="text-sm text-muted-foreground">{shop.owner_name || 'No owner name'}</p>
                          <p className="text-sm text-muted-foreground">{shop.route_number || 'No route number'}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleEditShop(shop)}
                          variant="outline"
                          size="sm"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* System Tab */}
        {activeTab === 'system' && (
          <div className="p-4 space-y-4">
            <h3 className="font-medium text-foreground">System Settings</h3>
            
            <div className="space-y-4">
              <div className="bg-card border border-border rounded-lg p-4">
                <h4 className="font-medium text-foreground mb-2">Daily Reset</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Reset all daily data to start fresh for a new day
                </p>
                <Button
                  onClick={onResetDaily}
                  variant="outline"
                  className="w-full"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reset Daily Data
                </Button>
              </div>

              <div className="bg-card border border-border rounded-lg p-4">
                <h4 className="font-medium text-foreground mb-2">App Information</h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>Version: 1.0.0</p>
                  <p>Database: Supabase</p>
                  <p>Shops: {shops.length}</p>
                  <p>Delivery Boys: {deliveryBoys.length}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}