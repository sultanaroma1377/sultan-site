export type Product = {
  id: string;
  name: string;
  price: number;
  buyingPrice?: number;
  sizeImage?: string;
  inStock?: boolean;
  image?: string;
  description?: string;
  category?: string;
  parentId?: string;
  baseName?: string;
  variantLabel?: string;
};

export type Address = {
  id: string;
  line1: string; // flat no, building, area
  pincode: string;
  state: string;
  city: string;
  country?: string; // legacy addresses are normalized to India at checkout
};

export type Customer = {
  id: string;
  username: string;
  password: string;
  authManaged?: boolean;
  favorites: string[];
  cart: { productId: string; qty: number; savedForLater?: boolean }[];
  addresses: Address[];
};

export type Coupon = {
  id: string;
  code: string;
  minAmount: number;
  discount: number; // rupees off, or percent off when kind is 'percent'
  kind?: 'amount' | 'percent'; // missing means amount
};

export type ConfirmedOrder = {
  id: string;
  customerId: string;
  items: { productId: string; name: string; price: number; qty: number; buyingPrice?: number }[];
  total: number;
  shippingCharge?: number;
  gatewayFee?: number; // 2.36% payment gateway fee, only on orders placed while Razorpay was on
  paymentStatus?: 'pending_verification' | 'paid'; // 'paid' after the Razorpay popup reported success; 'pending_verification' on older payment-link orders
  paymentId?: string; // razorpay_payment_id returned by the Razorpay popup
  subtotal?: number;
  discountAmount?: number;
  coupon?: { code: string; kind: 'amount' | 'percent'; value: number };
  address: Address;
  receiverName: string;
  receiverPhone: string;
  receiverWhatsapp?: string;
  status: "pending" | "accepted" | "rejected" | "dispatched";
  createdAt: number;
  orderNo?: string;
  acceptedAt?: number;
  rejectedAt?: number;
  dispatchedAt?: number;
  courierName?: string;
  courierNo?: string;
  ratings?: Record<string, number>;
  reviews?: Record<string, { stars: number; text: string; createdAt: number; username?: string }>;
};

export type Admin = { username: string; password: string };

export type CarouselSlide = {
  id: string;
  image?: string; // dataURL or url
  productId?: string; // if set, clicking opens product details
  caption?: string;
};

export type SiteSettings = {
  name: string;
  nameLine2?: string; // optional second line of the business name, shown at half size
  about?: string; // About us page text, typed in Admin
  aboutStyles?: import("./about-formatting").AboutStyle[]; // safe font/size ranges within About us text
  logo?: string; // dataURL
  tagline: string;
  social: { instagram?: string; facebook?: string; twitter?: string };
  website?: string;
  locationLink?: string;
  address: string;
  phone?: string;
  calendarImage?: string; // picture displayed on the calendar page linked from the home floating box
  theme?: 'new' | 'old'; // whole-site design chosen in Admin; missing means new
  razorpayEnabled?: boolean; // Admin Payment tab: take payment in the Razorpay popup and add the gateway fee
  razorpayLink?: string; // DEPRECATED: earlier payment-link setting, no longer used
  bottleDesign?: 'existing' | 'republic'; // home 3D design chosen in Admin
};
