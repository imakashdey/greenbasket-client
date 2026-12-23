export type UserRole = 'customer' | 'manager' | 'admin';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  photoURL?: string;
  storeId?: string;
  storeName?: string;
  isActive?: boolean;
}

export interface IProduct {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  discountPrice?: number;
  unit: string;
  stock: number;
  image: string;
  storeId: string;
  storeName: string;
}

export interface ICartItem {
  productId: IProduct | string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  storeId: string;
  storeName: string;
}

export interface IOrder {
  _id: string;
  orderNumber: string;
  customerId: string | IUser;
  storeId: string;
  storeName: string;
  items: ICartItem[];
  totalAmount: number;
  paymentStatus: 'Paid' | 'Unpaid' | 'Failed';
  paymentMethod: 'COD' | 'Stripe';
  orderStatus: string;
  deliveryInfo: {
    name: string;
    contactNumber: string;
    address: string;
  };
  createdAt: string;
}
