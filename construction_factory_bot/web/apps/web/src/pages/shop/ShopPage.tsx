import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productApi, formatCurrency } from '@pb/shared';
import { useCart } from '@/stores/cartStore';
import { Button } from '@/components/ui/Button';
import { ShoppingCart } from 'lucide-react';

export default function ShopPage() {
  const [search, setSearch] = useState('');
  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: productApi.list,
  });
  const add = useCart(s => s.add);

  const filtered = (products ?? []).filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mahsulotlar</h1>
          <p className="text-sm text-slate-500">Qurilish materiallari katalogi</p>
        </div>
        <input
          className="input max-w-xs"
          placeholder="Qidirish…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </header>

      {isLoading ? (
        <div className="card">Yuklanmoqda…</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(p => (
            <article key={p.id} className="card flex flex-col">
              <div className="aspect-square rounded-xl bg-slate-100 mb-3 overflow-hidden flex items-center justify-center">
                <svg className="w-12 h-12 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 8 21 15"/>
                </svg>
              </div>
              <h3 className="font-semibold text-slate-900">{p.name}</h3>
              <p className="text-xs text-slate-500 mb-2">{p.category}</p>
              <p className="text-lg font-bold text-brand-700">{formatCurrency(p.price)}</p>
              <p className="text-xs text-slate-500 mb-3">Qoldiq: {p.stock} {p.unit}</p>
              <Button
                variant="primary"
                className="mt-auto justify-center"
                onClick={() => add({ productId: p.id, name: p.name, price: p.price, qty: 1 })}
              >
                <ShoppingCart size={16} /> Savatga
              </Button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}