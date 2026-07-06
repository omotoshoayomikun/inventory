"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ProductType, SaleType, StockMovementType, SaleItemType, ILoading, SalesItem } from "./types";
import { UseGetApi, UsePostApi, UsePutApi } from "../config/Action";
import { deleteSession, readSessionPayload, SessionPayload } from "../config/session";
import { RestockDialogProps } from "../components/RestockDialog";
import { CartLine } from "../app/(main)/sales/page";
import { AxiosErrorResponse, handleCatchError } from "../config/utils";
import { useRouter } from "next/navigation";



const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const now = () => new Date().toISOString();


type State = {
  products?: ProductType[] | null;
  sales: SaleType[];
  movements: StockMovementType[];
};

const STORAGE_KEY = "crateflow:v1";

type StoreCtx = {
  products: ProductType[] | null;
  loading: ILoading;
  sales: SaleType[];
  cart: CartLine[];
  userInfo: SessionPayload | null;
  setCart: React.Dispatch<React.SetStateAction<CartLine[]>>;
  addToCart: (p: ProductType, unit: "piece" | "crate") => void;
  addProduct: (p: Omit<ProductType, "_id" | "created_at" | "is_active">) => Promise<{ message: any; success: any; data: any; } | { message: any; success: any; data?: undefined; } | undefined>;
  updateProduct: (patch: Omit<ProductType, "created_at" | "is_active">) => Promise<{ message: any; success: any; data: any; } | { message: any; success: any; data?: undefined; } | undefined>;
  restockProduct: (restock: RestockDialogProps) => Promise<{ message: any; success: any; data: any; } | { message: any; success: any; data?: undefined; } | undefined>;
  recordSale: (input: { customer_name: string | null; payment_method: string; notes: string | null; items: SalesItem }) => Promise<{ message: any; success: any; data: any; } | { message: any; success: any; data?: undefined; } | undefined>;
  logoutUser: () => void;
};

const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  // const [state, setState] = useState<State>(() => loadInitial());

  const router = useRouter();

  const [products, setProducts] = useState<ProductType[] | null>(null);
  const [sales, setSales] = useState<SaleType[] | null>(null);
  const [userInfo, setUserInfo] = useState<SessionPayload | null>(null);
  const [loading, setLoading] = useState<ILoading>({ product: false, sales: false, restock: false, recordSale: false });
  const [updates, setUpdates] = useState({ product: false, sales: false });
  const [cart, setCart] = useState<CartLine[]>([]);

  useEffect(() => {
    const getUserInfo = async () => {
      const response = await readSessionPayload();
      setUserInfo(response);
    }

    getUserInfo();
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(s => ({ ...s, product: true }));

    const response = await UseGetApi("api/product");

    setLoading(s => ({ ...s, product: false }));

    if (response?.success) {
      setProducts(response.data);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const fetchSales = useCallback(async () => {
    setLoading(s => ({ ...s, sales: true }));
    const response = await UseGetApi("api/sale");
    setLoading(s => ({ ...s, sales: false }));
    if (response?.success) {
      setSales(response.data);
    }
  }, []);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);


  const addProduct = async (
    p: Omit<ProductType, "_id" | "created_at" | "is_active">
  ) => {
    setLoading(s => ({ ...s, product: true }));

    const response = await UsePostApi("api/product", {
      ...p,
      user_id: userInfo?.id,
    });

    setLoading(s => ({ ...s, product: false }));

    if (response?.success) {
      await fetchProducts();
    }

    return response;
  };

  const updateProduct = async (
    patch: Omit<ProductType, "created_at" | "is_active">
  ) => {
    setLoading(s => ({ ...s, product: true }));

    const response = await UsePutApi("api/product", {
      user_id: userInfo?.id,
      ...patch,
    });

    setLoading(s => ({ ...s, product: false }));

    if (response?.success) {
      await fetchProducts();
    }

    return response;
  };

  const restockProduct = async (
    restock: RestockDialogProps
  ) => {
    setLoading(s => ({ ...s, restock: true }));

    const response = await UsePutApi("api/product/restock", {
      user_id: userInfo?.id,
      ...restock,
    });

    setLoading(s => ({ ...s, restock: false }));

    if (response?.success) {
      await fetchProducts();
    }

    return response;
  };

  const recordSale = async (
    { customer_name, payment_method, notes, items }: { customer_name: string | null; payment_method: string; notes: string | null; items: SalesItem }
  ) => {

    setLoading(s => ({ ...s, recordSale: true }));

    const response = await UsePostApi("api/sale", {
      customer_name,
      payment_method,
      notes,
      items,
    });
    setLoading(s => ({ ...s, recordSale: false }));

    if (response?.success) {
      await fetchProducts();
      await fetchSales();
    }

    return response;
  }

  const addToCart = (p: ProductType, unit: "piece" | "crate") => {
    setCart(prev => {
      const idx = prev.findIndex(l => l.product_id === p._id && l.unit_type === unit);
      const line: CartLine = {
        product_id: p._id,
        product_name: p.name,
        unit_type: unit,
        unit_price: unit === "crate" ? Number(p.price_per_crate) : Number(p.price_per_piece),
        quantity: 1,
        pieces_per_crate: Number(p.pieces_per_crate),
        stock_pieces: Number(p.stock_pieces),
      };
      if (idx >= 0) {
        const copy = [...prev]; copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 }; return copy;
      }

      // setProducts( prev => {
      //   const idx = prev?.findIndex(p2 => p2._id === p._id);
      //   if (idx !== undefined && idx >= 0 && prev) {
      //     const copy = [...prev];
      //     copy[idx] = { ...copy[idx], stock_pieces: copy[idx].stock_pieces - (unit === "crate" ? Number(p.pieces_per_crate) : 1) };
      //     return copy;
      //   }
      //   return prev;
      // });

      return [...prev, line];
    });
  };


  const logoutUser = async () => {

    try {
      await deleteSession()
      router.push("/")

    } catch (err: unknown) {
      handleCatchError(err as AxiosErrorResponse)
    } finally {
      setLoading((prev) => ({ ...prev, login: false }));
    }
  }

  const value = useMemo<StoreCtx>(() => ({
    products, sales: sales ?? [], userInfo,
    addProduct, updateProduct, restockProduct, recordSale, loading, cart, setCart, addToCart, logoutUser
  }), [products, addProduct, updateProduct, restockProduct, recordSale, loading, sales, userInfo, cart, logoutUser]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
