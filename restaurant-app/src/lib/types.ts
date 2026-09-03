export interface MenuItem {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  tag: string | null;
  image: string;
  featured: boolean;
  veg: boolean;
  sortOrder: number;
}

export interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  partySize: number;
  date: string;
  time: string;
  notes: string;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

