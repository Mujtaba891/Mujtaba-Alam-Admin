import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type {
  ClientSummary,
  ContactMessageRecord,
  CouponRecord,
  OrderRecord,
  UpdateRequestRecord,
} from '../types';
import { getOrderTotal, parseFirestoreDate } from '../lib/format';
import { useAuth } from './AuthProvider';

interface CollectionErrorState {
  orders: string | null;
  updateRequests: string | null;
  coupons: string | null;
  messages: string | null;
}

interface DataContextValue {
  orders: OrderRecord[];
  updateRequests: UpdateRequestRecord[];
  coupons: CouponRecord[];
  messages: ContactMessageRecord[];
  clients: ClientSummary[];
  loading: {
    orders: boolean;
    updateRequests: boolean;
    coupons: boolean;
    messages: boolean;
  };
  errors: CollectionErrorState;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [updateRequests, setUpdateRequests] = useState<UpdateRequestRecord[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);

  const [loading, setLoading] = useState({
    orders: true,
    updateRequests: true,
    coupons: true,
    messages: true,
  });

  const [errors, setErrors] = useState<CollectionErrorState>({
    orders: null,
    updateRequests: null,
    coupons: null,
    messages: null,
  });

  useEffect(() => {
    if (!user) return;

    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc')
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<OrderRecord, 'id'>),
        }));
        setOrders(list);
        setLoading((prev) => ({ ...prev, orders: false }));
        setErrors((prev) => ({ ...prev, orders: null }));
      },
      (err) => {
        console.error('Error listening to orders:', err);
        setLoading((prev) => ({ ...prev, orders: false }));
        setErrors((prev) => ({
          ...prev,
          orders: err.message || 'Unable to load orders.',
        }));
      }
    );

    const updatesQuery = query(
      collection(db, 'update_requests'),
      orderBy('requestedAt', 'desc')
    );
    const unsubUpdates = onSnapshot(
      updatesQuery,
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<UpdateRequestRecord, 'id'>),
        }));
        setUpdateRequests(list);
        setLoading((prev) => ({ ...prev, updateRequests: false }));
        setErrors((prev) => ({ ...prev, updateRequests: null }));
      },
      (err) => {
        console.error('Error listening to update_requests:', err);
        setLoading((prev) => ({ ...prev, updateRequests: false }));
        setErrors((prev) => ({
          ...prev,
          updateRequests: err.message || 'Unable to load update requests.',
        }));
      }
    );

    const couponsQuery = query(
      collection(db, 'coupons'),
      orderBy('createdAt', 'desc')
    );
    const unsubCoupons = onSnapshot(
      couponsQuery,
      (snapshot) => {
        const list: CouponRecord[] = snapshot.docs.map((d) => {
          const data = d.data() as Partial<CouponRecord>;
          return {
            ...data,
            id: d.id,
            code: typeof data.code === 'string' ? data.code : '',
            type: typeof data.type === 'string' ? data.type : 'percentage',
            value: typeof data.value === 'number' ? data.value : Number(data.value ?? 0),
            isActive: Boolean(data.isActive),
          };
        });
        setCoupons(list);
        setLoading((prev) => ({ ...prev, coupons: false }));
        setErrors((prev) => ({ ...prev, coupons: null }));
      },
      (err) => {
        console.error('Error listening to coupons:', err);
        setLoading((prev) => ({ ...prev, coupons: false }));
        setErrors((prev) => ({
          ...prev,
          coupons: err.message || 'Unable to load coupons.',
        }));
      }
    );

    const messagesQuery = query(
      collection(db, 'contact_messages'),
      orderBy('timestamp', 'desc')
    );
    const unsubMessages = onSnapshot(
      messagesQuery,
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<ContactMessageRecord, 'id'>),
        }));
        setMessages(list);
        setLoading((prev) => ({ ...prev, messages: false }));
        setErrors((prev) => ({ ...prev, messages: null }));
      },
      (err) => {
        console.error('Error listening to contact_messages:', err);
        setLoading((prev) => ({ ...prev, messages: false }));
        setErrors((prev) => ({
          ...prev,
          messages: err.message || 'Unable to load contact messages.',
        }));
      }
    );

    return () => {
      unsubOrders();
      unsubUpdates();
      unsubCoupons();
      unsubMessages();
    };
  }, [user]);

  const clients = useMemo<ClientSummary[]>(() => {
    const map = new Map<string, ClientSummary>();

    for (const order of orders) {
      const rawEmail = order.contactDetails?.email?.trim();
      if (!rawEmail) continue;
      const key = rawEmail.toLowerCase();
      const orderDate = parseFirestoreDate(order.createdAt);
      const amount = order.status === 'Completed' ? getOrderTotal(order) : 0;
      const name = order.contactDetails?.name?.trim() || 'Unnamed Client';
      const whatsapp =
        order.contactDetails?.whatsapp?.trim() ||
        order.contactDetails?.phone?.trim() ||
        '';

      const existing = map.get(key);
      if (existing) {
        existing.totalOrders += 1;
        if (order.status === 'Completed') {
          existing.completedOrders += 1;
          existing.totalSpend += amount;
        }
        if (existing.name === 'Unnamed Client' && name !== 'Unnamed Client') {
          existing.name = name;
        }
        if (!existing.whatsapp && whatsapp) {
          existing.whatsapp = whatsapp;
        }
        if (
          orderDate &&
          (!existing.lastOrderDate || orderDate > existing.lastOrderDate)
        ) {
          existing.lastOrderDate = orderDate;
        }
      } else {
        map.set(key, {
          email: rawEmail,
          name,
          whatsapp,
          totalOrders: 1,
          completedOrders: order.status === 'Completed' ? 1 : 0,
          totalSpend: amount,
          lastOrderDate: orderDate,
        });
      }
    }

    return Array.from(map.values()).sort(
      (a, b) =>
        (b.lastOrderDate?.getTime() ?? 0) - (a.lastOrderDate?.getTime() ?? 0)
    );
  }, [orders]);

  const value = useMemo(
    () => ({
      orders,
      updateRequests,
      coupons,
      messages,
      clients,
      loading,
      errors,
    }),
    [orders, updateRequests, coupons, messages, clients, loading, errors]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used within DataProvider');
  }
  return ctx;
}
