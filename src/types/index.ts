export type UserRole = 'customer' | 'manager' | 'admin';

export type OrderStatus =
  | 'Pending'
  | 'Confirm'
  | 'Processing'
  | 'Ready for Delivery'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'COD' | 'STRIPE' | 'SSLCOMMERZ';
export type PaymentStatus = 'Paid' | 'Unpaid';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  photoUrl?: string;
  photoURL?: string;
  storeId?: string;
  storeName?: string;
  isActive?: boolean;
  createdAt?: string;
}

export interface IProduct {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  discountedPrice?: number | null;
  unit: string;
  stock: number;
  imageUrl: string;
  storeId: string;
  storeName: string;
  createdAt?: string;
}

export interface ICartItem {
  productId: IProduct | string;
  name: string;
  imageUrl: string;
  unit: string;
  price: number;
  quantity: number;
  storeId: string;
  storeName: string;
}

export interface IOrder {
  _id: string;
  orderNumber: string;
  customerId: string | IUser;
  customerName?: string;
  storeId: string;
  storeName: string;
  items: ICartItem[];
  subtotal?: number;
  discount?: number;
  deliveryCharge?: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  orderStatus: OrderStatus;
  transactionId?: string;
  deliveryInfo: {
    name: string;
    contactNumber: string;
    address: string;
  };
  createdAt: string;
}

export interface ITransaction {
  _id: string;
  transactionId: string;
  orderId: {
    _id: string;
    orderNumber: string;
    totalAmount: number;
    orderStatus: string;
  } | string;
  customerId: {
    _id: string;
    name: string;
    email: string;
  } | string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface IAdminStats {
  totalCustomers: number;
  totalManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
}

export interface IManagerStats {
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
}

export interface ICustomerStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  recentOrders: IOrder[];
}
