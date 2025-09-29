import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL as string || 'https://vcamqgivukjvhpgpqskr.supabase.co';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjYW1xZ2l2dWtqdmhwZ3Bxc2tyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4MTI1NDIsImV4cCI6MjA3NDM4ODU0Mn0.2M1YAVadbGAyiZIxmAr4tLBzrTNQPyfBmQzi4IOkVxY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// New database types based on our Supabase schema
export interface DatabaseShop {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  owner_name?: string;
  route_number?: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseDeliveryBoy {
  id: string;
  name: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseMilkType {
  id: string;
  name: string;
  price_per_packet: number;
  created_at: string;
}

export interface DatabaseDelivery {
  id: string;
  shop_id: string;
  delivery_boy_id: string;
  delivery_date: string;
  milk_type_id: string | null;
  quantity: number;
  total_amount: number;
  payment_status: 'paid' | 'pending' | 'partial';
  payment_amount: number;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DatabaseDailyNote {
  id: string;
  delivery_boy_id: string;
  note_date: string;
  note: string;
  created_at: string;
  updated_at: string;
}

// Frontend types (simplified for the app)
export interface Shop {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  owner_name?: string;
  route_number?: string;
}

export interface DeliveryBoy {
  id: string;
  name: string;
  phone?: string;
}

export interface MilkType {
  id: string;
  name: string;
  price_per_packet: number;
}

export interface Delivery {
  id: string;
  shop_id: string;
  delivery_boy_id: string;
  delivery_date: string;
  milk_type_id: string;
  quantity: number;
  total_amount: number;
  payment_status: 'paid' | 'pending' | 'partial';
  payment_amount: number;
  notes?: string;
  created_at: string;
}

export interface DailyNote {
  id: string;
  delivery_boy_id: string;
  note_date: string;
  note: string;
  created_at: string;
}

// Data transformation utilities
export const transformShop = (dbShop: DatabaseShop): Shop => ({
  id: dbShop.id,
  name: dbShop.name,
  address: dbShop.address,
  phone: dbShop.phone,
  owner_name: dbShop.owner_name,
  route_number: dbShop.route_number
});

export const transformDeliveryBoy = (dbBoy: DatabaseDeliveryBoy): DeliveryBoy => ({
  id: dbBoy.id,
  name: dbBoy.name,
  phone: dbBoy.phone
});

export const transformMilkType = (dbType: DatabaseMilkType): MilkType => ({
  id: dbType.id,
  name: dbType.name,
  price_per_packet: dbType.price_per_packet
});

export const transformDelivery = (dbDelivery: DatabaseDelivery): Delivery => ({
  id: dbDelivery.id,
  shop_id: dbDelivery.shop_id,
  delivery_boy_id: dbDelivery.delivery_boy_id,
  delivery_date: dbDelivery.delivery_date,
  milk_type_id: dbDelivery.milk_type_id || '',
  quantity: dbDelivery.quantity,
  total_amount: dbDelivery.total_amount,
  payment_status: dbDelivery.payment_status,
  payment_amount: dbDelivery.payment_amount,
  notes: dbDelivery.notes || '',
  created_at: dbDelivery.created_at
});

export const transformDailyNote = (dbNote: DatabaseDailyNote): DailyNote => ({
  id: dbNote.id,
  delivery_boy_id: dbNote.delivery_boy_id,
  note_date: dbNote.note_date,
  note: dbNote.note,
  created_at: dbNote.created_at
});

// Database operations
export class SupabaseService {
  // Shops
  static async fetchShops(): Promise<Shop[]> {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .order('name');
    
    if (error) throw error;
    return data.map(transformShop);
  }

  static async createShop(shop: Omit<Shop, 'id'>): Promise<Shop> {
    const { data, error } = await supabase
      .from('shops')
      .insert([{
        name: shop.name,
        address: shop.address,
        phone: shop.phone,
        owner_name: shop.owner_name,
        route_number: shop.route_number
      }])
      .select()
      .single();
    
    if (error) throw error;
    return transformShop(data);
  }

  static async updateShop(id: string, shop: Partial<Omit<Shop, 'id'>>): Promise<Shop> {
    const { data, error } = await supabase
      .from('shops')
      .update({
        name: shop.name,
        address: shop.address,
        phone: shop.phone,
        owner_name: shop.owner_name,
        route_number: shop.route_number,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return transformShop(data);
  }

  // Delivery Boys
  static async fetchDeliveryBoys(): Promise<DeliveryBoy[]> {
    const { data, error } = await supabase
      .from('delivery_boys')
      .select('*')
      .order('name');
    
    if (error) throw error;
    return data.map(transformDeliveryBoy);
  }

  // Milk Types
  static async fetchMilkTypes(): Promise<MilkType[]> {
    const { data, error } = await supabase
      .from('milk_types')
      .select('*')
      .order('name');
    
    if (error) throw error;
    return data.map(transformMilkType);
  }

  // Deliveries
  static async fetchDeliveries(shopId?: string, date?: string): Promise<Delivery[]> {
    let query = supabase.from('deliveries').select('*');
    
    if (shopId) query = query.eq('shop_id', shopId);
    if (date) query = query.eq('delivery_date', date);
    
    const { data, error } = await query.order('created_at', { ascending: false });
    
    if (error) throw error;
    return data.map(transformDelivery);
  }

  static async createDelivery(delivery: Omit<Delivery, 'id' | 'created_at'>): Promise<Delivery> {
    const { data, error } = await supabase
      .from('deliveries')
      .insert([{
        shop_id: delivery.shop_id,
        delivery_boy_id: delivery.delivery_boy_id,
        delivery_date: delivery.delivery_date,
        milk_type_id: delivery.milk_type_id,
        quantity: delivery.quantity,
        total_amount: delivery.total_amount,
        payment_status: delivery.payment_status,
        payment_amount: delivery.payment_amount,
        notes: delivery.notes
      }])
      .select()
      .single();
    
    if (error) throw error;
    return transformDelivery(data);
  }

  static async updateDeliveryPayment(id: string, paymentStatus: 'paid' | 'pending' | 'partial', paymentAmount: number): Promise<Delivery> {
    const { data, error } = await supabase
      .from('deliveries')
      .update({
        payment_status: paymentStatus,
        payment_amount: paymentAmount,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return transformDelivery(data);
  }

  // Daily Notes
  static async fetchDailyNotes(deliveryBoyId?: string, date?: string): Promise<DailyNote[]> {
    let query = supabase.from('daily_notes').select('*');
    
    if (deliveryBoyId) query = query.eq('delivery_boy_id', deliveryBoyId);
    if (date) query = query.eq('note_date', date);
    
    const { data, error } = await query.order('created_at', { ascending: false });
    
    if (error) throw error;
    return data.map(transformDailyNote);
  }

  static async createDailyNote(note: Omit<DailyNote, 'id' | 'created_at'>): Promise<DailyNote> {
    const { data, error } = await supabase
      .from('daily_notes')
      .insert([{
        delivery_boy_id: note.delivery_boy_id,
        note_date: note.note_date,
        note: note.note
      }])
      .select()
      .single();
    
    if (error) throw error;
    return transformDailyNote(data);
  }

  // Utility methods
  static async getShopDeliveries(shopId: string, startDate?: string, endDate?: string) {
    let query = supabase
      .from('deliveries')
      .select(`
        *,
        shops!inner(name),
        milk_types!inner(name, price_per_packet),
        delivery_boys!inner(name)
      `)
      .eq('shop_id', shopId);
    
    if (startDate) query = query.gte('delivery_date', startDate);
    if (endDate) query = query.lte('delivery_date', endDate);
    
    const { data, error } = await query.order('delivery_date', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  static async getDailyStats(date: string) {
    const { data, error } = await supabase
      .from('deliveries')
      .select(`
        *,
        shops!inner(name),
        milk_types!inner(name, price_per_packet),
        delivery_boys!inner(name)
      `)
      .eq('delivery_date', date);
    
    if (error) throw error;
    return data;
  }

  // Delete a delivery
  static async deleteDelivery(id: string): Promise<void> {
    const { error } = await supabase
      .from('deliveries')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  // Pending Notes
  static async createPendingNote(shopId: string, deliveryId: string, amount: number, note: string): Promise<any> {
    const { data, error } = await supabase
      .from('pending_notes')
      .insert([{
        shop_id: shopId,
        delivery_id: deliveryId,
        amount: amount,
        note: note
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Pending Payments Tracking
  static async addPendingPayment(shopId: string, amount: number, reason: string, notes: string, deliveryId?: string): Promise<any> {
    const { data, error } = await supabase
      .from('pending_payments_tracking')
      .insert({
        shop_id: shopId,
        delivery_id: deliveryId,
        pending_amount: amount,
        added_reason: reason,
        notes,
        added_date: new Date().toISOString().split('T')[0]
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async fetchPendingPayments(shopId?: string): Promise<any[]> {
    let query = supabase
      .from('pending_payments_tracking')
      .select(`
        *,
        shops(name, phone)
      `)
      .order('added_date', { ascending: false });

    if (shopId) {
      query = query.eq('shop_id', shopId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  static async fetchPendingNotes(shopId?: string): Promise<any[]> {
    let query = supabase.from('pending_notes').select('*');
    
    if (shopId) {
      query = query.eq('shop_id', shopId);
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  // Daily Shop Data
  static async createDailyShopData(date: string, shopId: string, deliveryBoyId: string, data: any): Promise<any> {
    const { data: result, error } = await supabase
      .from('daily_shop_data')
      .upsert([{
        date: date,
        shop_id: shopId,
        delivery_boy_id: deliveryBoyId,
        ...data
      }], {
        onConflict: 'date,shop_id'
      })
      .select()
      .single();
    
    if (error) throw error;
    return result;
  }

  static async fetchDailyShopData(date: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('daily_shop_data')
      .select(`
        *,
        shops:shop_id(name, address, phone, owner_name, route_number)
      `)
      .eq('date', date)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  // Activity log methods
  static async addActivityLog(
    shopId: string,
    deliveryBoyId: string,
    activityType: 'delivery_created' | 'delivery_updated' | 'payment_collected' | 'payment_partial' | 'payment_pending' | 'note_added' | 'reset_daily',
    message: string,
    amount: number = 0,
    deliveryDate?: string
  ): Promise<void> {
    const { error } = await supabase
      .from('activity_log')
      .insert({
        shop_id: shopId,
        delivery_boy_id: deliveryBoyId,
        activity_type: activityType,
        message,
        amount,
        delivery_date: deliveryDate || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString()
      });
    
    if (error) throw error;
  }

  static async fetchActivityLog(date?: string, deliveryBoyId?: string): Promise<any[]> {
    let query = supabase
      .from('activity_log')
      .select(`
        *,
        shops!inner(name)
      `)
      .order('created_at', { ascending: false });

    if (date) {
      query = query.eq('delivery_date', date);
    }

    if (deliveryBoyId) {
      query = query.eq('delivery_boy_id', deliveryBoyId);
    }

    const { data, error } = await query;
    
    if (error) throw error;
    
    return (data || []).map(item => ({
      ...item,
      shop_name: item.shops?.name
    }));
  }
}

// Hook for checking Supabase connection
export const useSupabaseConnection = () => {
  const isConfigured = !!(supabaseUrl && supabaseAnonKey);
  const isValidUrl = supabaseUrl?.includes('supabase.co');
  
  return {
    isConfigured,
    isValidUrl,
    isReady: isConfigured && isValidUrl
  };
};