'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {Product} from '@/lib/catalog';
import { getBrowserPreference, useBrowserPreference } from '@/lib/browser-preferences';

type CartItem = { key:string; productId:string; color:string; size:string; qty:number };
type StoreValue = {
  cart: CartItem[];
  wishIds: string[];
  compareIds: string[];
  toggleCompare:(id:string)=>void;
  bagOpen: boolean;
  setBagOpen:(v:boolean)=>void;
  addToBag:(productId:string,color:string,size:string)=>boolean;
  setQty:(key:string,qty:number)=>void;
  toggleWish:(id:string)=>void;
  catalog:Product[];
  catalogReady:boolean;
  catalogStatus: 'loading' | 'ready' | 'error';
  clearBag:()=>void;
  bagCount:number;
  bagTotal:number;
};
const StoreContext=createContext<StoreValue | null>(null);
const STORAGE='harlen-west-demo-v1';

export function StoreProvider({children}:{children:React.ReactNode}) {
  const [catalog,setCatalog]=useState<Product[]>([]);
  const [catalogStatus,setCatalogStatus]=useState<StoreValue['catalogStatus']>('loading');
  const catalogReady = catalogStatus === 'ready';
  const [cart,setCart]=useState<CartItem[]>([]);
  const [wishIds,setWishIds]=useState<string[]>([]);
  const [compareIds,setCompareIds]=useState<string[]>([]);
  const [bagOpen,setBagOpen]=useState(false);
  const [ready,setReady]=useState(false);
  const preference = useBrowserPreference();
  useEffect(()=>{
    let mounted=true;
    fetch('/api/catalog',{cache:'no-store'}).then(async r=>{if(!r.ok) throw new Error('Catalog unavailable');return await r.json() as Product[]}).then(rows=>{if(mounted){setCatalog(rows);setCatalogStatus('ready')}}).catch(()=>{if(mounted)setCatalogStatus('error')});
    return ()=>{mounted=false};
  },[]);
  useEffect(()=>{
    // Restore saved preferences after mounting, without blocking hydration.
    const restore = window.setTimeout(() => {
    try {
      const saved=localStorage.getItem(STORAGE);
      if(saved){
        const parsed:unknown=JSON.parse(saved);
        if(parsed && typeof parsed==='object') {
          const data=parsed as {cart?:unknown; wishIds?:unknown; compareIds?:unknown};
          if(Array.isArray(data.cart)) {
            setCart(data.cart.filter((i:CartItem)=>i && typeof i.productId==='string' && typeof i.color==='string' && typeof i.size==='string' && Number.isInteger(i.qty) && i.qty>0).map((i:CartItem)=>({productId:i.productId,color:i.color,size:i.size,qty:Math.min(20,i.qty),key:`${i.productId}|${i.color}|${i.size}`})));
          }
          if (getBrowserPreference() === 'remember') {
            if(Array.isArray(data.wishIds)) setWishIds(data.wishIds.filter((id:unknown)=>typeof id==='string'));
            if(Array.isArray(data.compareIds))setCompareIds(data.compareIds.filter((id:unknown)=>typeof id==='string').slice(0,3));
          }
        }
      }
    }catch { /* corrupted or blocked storage: reset gracefully */ }
    setReady(true);
    }, 0);
    return () => window.clearTimeout(restore);
  },[]);
  useEffect(() => {
    if (!ready) return;
    const savedLists = preference === 'remember' ? { wishIds, compareIds } : {};
    try {
      if (cart.length || (preference === 'remember' && (wishIds.length || compareIds.length))) {
        localStorage.setItem(STORAGE, JSON.stringify({ cart, ...savedLists }));
      } else {
        localStorage.removeItem(STORAGE);
      }
    } catch { /* Storage can be blocked by the browser. */ }
  }, [ready, cart, wishIds, compareIds, preference]);
  const addToBag=useCallback((productId:string,color:string,size:string)=>{
    const product=catalog.find(p=>p.id===productId);
    if(!product || !product.sizes.includes(size))return false;
    const selected=product.colors.find(c=>c.name===color);
    if(!selected || selected.availability?.[size]===false || (selected.variants && !selected.variants[size]))return false;
    const key=`${productId}|${color}|${size}`;
    setCart(prev=>{
      const match=prev.find(i=>i.key===key);
      if(match)return prev.map(i=>i.key===key?{...i,qty:Math.min(20,i.qty+1)}:i);
      return [...prev,{key,productId,color,size,qty:1}];
    });
    setBagOpen(true);
    return true;
  },[catalog]);
  const setQty=useCallback((key:string,qty:number)=>setCart(prev=>qty<=0?prev.filter(i=>i.key!==key):prev.map(i=>i.key===key?{...i,qty:Math.min(20,Math.floor(qty))}:i)),[]);
  const clearBag=useCallback(()=>setCart([]),[]);
  const toggleWish=useCallback((id:string)=>setWishIds(prev=>prev.includes(id)?prev.filter(v=>v!==id):[...prev,id]),[]);
  const toggleCompare=useCallback((id:string)=>setCompareIds(prev=>prev.includes(id)?prev.filter(v=>v!==id):prev.length>=3?[...prev.slice(1),id]:[...prev,id]),[]);
  const bagCount=useMemo(()=>cart.reduce((n,i)=>n+i.qty,0),[cart]);
  const bagTotal=useMemo(()=>cart.reduce((sum,i)=>sum+(catalog.find(p=>p.id===i.productId)?.priceLkr??0)*i.qty,0),[cart,catalog]);
  const ctx=useMemo(()=>({cart,wishIds,bagOpen,setBagOpen,addToBag,setQty,toggleWish,bagCount,bagTotal,catalog,catalogReady,catalogStatus,clearBag,compareIds,toggleCompare}),[cart,wishIds,bagOpen,addToBag,setQty,toggleWish,bagCount,bagTotal,catalog,catalogReady,catalogStatus,clearBag,compareIds,toggleCompare]);
  return <StoreContext.Provider value={ctx}>{children}</StoreContext.Provider>;
}
export function useStore(){const ctx=useContext(StoreContext); if(!ctx)throw new Error('useStore must be used within StoreProvider'); return ctx;}
