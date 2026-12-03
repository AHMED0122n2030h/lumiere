import { PRODUCTS } from './products.js';
const KEY='lumiere-bag-v1';
let items=[]; const subs=new Set();
try{ const s=JSON.parse(localStorage.getItem(KEY)||'[]'); items=s.filter(i=>PRODUCTS.some(p=>p.id===i.id)&&i.qty>0); }catch(e){ items=[]; }
const save=()=>{ try{localStorage.setItem(KEY,JSON.stringify(items));}catch(e){} subs.forEach(f=>f(items)); };
export const cart={
  subscribe(f){ subs.add(f); f(items); },
  add(id){ const it=items.find(i=>i.id===id); it?it.qty++:items.push({id,qty:1}); save(); },
  change(id,d){ const it=items.find(i=>i.id===id); if(!it)return; it.qty+=d; if(it.qty<=0) items=items.filter(i=>i!==it); save(); },
  remove(id){ items=items.filter(i=>i.id!==id); save(); },
  count(){ return items.reduce((a,i)=>a+i.qty,0); },
  total(){ return items.reduce((a,i)=>a+i.qty*PRODUCTS.find(p=>p.id===i.id).price,0); },
  items(){ return items; }
};
