import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  Briefcase,
  Package,
  Plus,
  RefreshCw,
  Tag,
  Trash2,
  X,
} from 'lucide-react';

interface ProductRow {
  id: string;
  name: string;
  code: string;
  description: string;
  category: string;
  image?: string;
  price: number;
  gst_percent: number;
  discount: number;
  final_price: number;
  stock: number;
  status: string;
}

interface ServiceRow {
  id: string;
  name: string;
  code: string;
  description: string;
  category: string;
  service_type: string;
  pricing_type: string;
  base_price: number;
  gst_percent: number;
  discount: number;
  final_price: number;
  duration_billing_cycle: string;
  status: string;
}

interface CouponRow {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  status: string;
}

const BILLING_CYCLES = ['One-time', 'Monthly', 'Quarterly', 'Half-yearly', 'Annual', 'Custom'];

export const CatalogManagementView: React.FC = () => {
  const { hasPermission } = useAuth();
  const canWrite = hasPermission('catalog:write');

  const [tab, setTab] = useState<'services' | 'products' | 'coupons'>('services');
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [productModal, setProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductRow | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    code: '',
    description: '',
    category: 'Digital Products',
    image: '',
    price: 25000,
    gstPercent: 18,
    discount: 0,
    stock: 999,
    status: 'ACTIVE',
  });

  const [serviceModal, setServiceModal] = useState(false);
  const [editingService, setEditingService] = useState<ServiceRow | null>(null);
  const [srvForm, setSrvForm] = useState({
    name: '',
    code: '',
    description: '',
    category: 'Strategy Consulting',
    serviceType: 'Advisory',
    pricingType: 'One-time',
    basePrice: 120000,
    gstPercent: 18,
    discount: 0,
    durationBillingCycle: 'One-time',
    status: 'ACTIVE',
  });

  const [couponModal, setCouponModal] = useState(false);
  const [cpnForm, setCpnForm] = useState({
    code: '',
    discountType: 'PERCENT',
    discountValue: 10,
  });

  const loadCatalog = async () => {
    setLoading(true);
    const res = await apiFetch<{ products: ProductRow[]; services: ServiceRow[]; coupons: CouponRow[] }>(
      '/api/admin/catalog'
    );
    if (res.ok && res.data) {
      setProducts(res.data.products || []);
      setServices(res.data.services || []);
      setCoupons(res.data.coupons || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const calcPreview = (base: number, disc: number, gst: number) => {
    const taxable = Math.max(0, base - disc);
    return Math.round((taxable + taxable * (gst / 100)) * 100) / 100;
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = editingProduct ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
    const method = editingProduct ? 'PATCH' : 'POST';
    const res = await apiFetch(endpoint, { method, body: JSON.stringify(prodForm) });
    if (res.ok) {
      setProductModal(false);
      setEditingProduct(null);
      setFeedback(editingProduct ? 'Product updated.' : 'Product created.');
      loadCatalog();
    } else {
      setFeedback(res.error || 'Failed to save product.');
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = editingService ? `/api/admin/services/${editingService.id}` : '/api/admin/services';
    const method = editingService ? 'PATCH' : 'POST';
    const res = await apiFetch(endpoint, { method, body: JSON.stringify(srvForm) });
    if (res.ok) {
      setServiceModal(false);
      setEditingService(null);
      setFeedback(editingService ? 'Service updated.' : 'Service created.');
      loadCatalog();
    } else {
      setFeedback(res.error || 'Failed to save service.');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/coupons', { method: 'POST', body: JSON.stringify(cpnForm) });
    if (res.ok) {
      setCouponModal(false);
      setCpnForm({ code: '', discountType: 'PERCENT', discountValue: 10 });
      setFeedback('Discount coupon created.');
      loadCatalog();
    } else {
      setFeedback(res.error || 'Failed to create coupon.');
    }
  };

  const handleToggleProduct = async (p: ProductRow) => {
    const next = p.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const res = await apiFetch(`/api/admin/products/${p.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) loadCatalog();
  };

  const handleToggleService = async (s: ServiceRow) => {
    const next = s.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const res = await apiFetch(`/api/admin/services/${s.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) loadCatalog();
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await apiFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) loadCatalog();
  };

  const handleDeleteService = async (id: string) => {
    const res = await apiFetch(`/api/admin/services/${id}`, { method: 'DELETE' });
    if (res.ok) loadCatalog();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            COMMERCIAL OFFERINGS & BILLING CYCLES
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Products & Services Catalog
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Live SKUs available to clients on /client/services and /client/checkout with GST calculation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={loadCatalog}
            className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#171A20] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
          {canWrite && (
            <>
              <button
                onClick={() => {
                  setEditingService(null);
                  setSrvForm({
                    name: '',
                    code: `ATL-SRV-${String(services.length + 1).padStart(3, '0')}`,
                    description: '',
                    category: 'Strategy Consulting',
                    serviceType: 'Advisory',
                    pricingType: 'One-time',
                    basePrice: 120000,
                    gstPercent: 18,
                    discount: 0,
                    durationBillingCycle: 'One-time',
                    status: 'ACTIVE',
                  });
                  setServiceModal(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#C7A45A] text-[#08090C] rounded-lg cursor-pointer"
              >
                <Plus size={14} />
                <span>Add Service</span>
              </button>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setProdForm({
                    name: '',
                    code: `ATL-PRD-${String(products.length + 1).padStart(3, '0')}`,
                    description: '',
                    category: 'Digital Products',
                    image: '',
                    price: 25000,
                    gstPercent: 18,
                    discount: 0,
                    stock: 999,
                    status: 'ACTIVE',
                  });
                  setProductModal(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#081D3A] border border-[#123B73] text-white rounded-lg cursor-pointer"
              >
                <Plus size={14} />
                <span>Add Product</span>
              </button>
              <button
                onClick={() => setCouponModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#171A20] border border-[#303744] text-[#C7A45A] rounded-lg cursor-pointer"
              >
                <Tag size={13} />
                <span>Add Coupon</span>
              </button>
            </>
          )}
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-[#171A20] border border-[#C7A45A]/40 rounded-lg text-xs text-slate-200 flex justify-between items-center">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1 bg-[#171A20] border border-[#303744] rounded-lg text-xs">
        <button
          onClick={() => setTab('services')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'services' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Briefcase size={13} />
          <span>Services ({services.length})</span>
        </button>
        <button
          onClick={() => setTab('products')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'products' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Package size={13} />
          <span>Products ({products.length})</span>
        </button>
        <button
          onClick={() => setTab('coupons')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'coupons' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Tag size={13} />
          <span>Discount Coupons ({coupons.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="p-10 bg-[#171A20] border border-[#303744] rounded-xl text-center text-xs font-mono text-slate-400">
          Loading commercial catalog...
        </div>
      ) : tab === 'services' ? (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
                <tr>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Cycle</th>
                  <th className="py-3 px-4 text-right">Base</th>
                  <th className="py-3 px-4 text-right">Discount</th>
                  <th className="py-3 px-4 text-right">GST</th>
                  <th className="py-3 px-4 text-right">Final Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303744]/50">
                {services.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400">
                      No services configured yet. Add consulting retainers or advisory packages for client checkout.
                    </td>
                  </tr>
                ) : (
                  services.map((s) => (
                    <tr key={s.id} className="hover:bg-[#08090C]/40">
                      <td className="py-3 px-4 font-mono text-[#C7A45A]">{s.code}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white">{s.name}</div>
                        <div className="text-[11px] text-slate-400">{s.category}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-300">{s.pricing_type}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200">
                        ₹{Number(s.base_price).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-400">
                        ₹{Number(s.discount).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-300">
                        {s.gst_percent}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-emerald-400">
                        ₹{Number(s.final_price).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <span className={s.status === 'ACTIVE' ? 'text-emerald-400' : 'text-slate-500'}>
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {canWrite && (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditingService(s);
                                setSrvForm({
                                  name: s.name,
                                  code: s.code,
                                  description: s.description || '',
                                  category: s.category,
                                  serviceType: s.service_type,
                                  pricingType: s.pricing_type,
                                  basePrice: s.base_price,
                                  gstPercent: s.gst_percent,
                                  discount: s.discount,
                                  durationBillingCycle: s.duration_billing_cycle,
                                  status: s.status,
                                });
                                setServiceModal(true);
                              }}
                              className="px-2 py-1 text-[11px] bg-[#08090C] border border-[#303744] text-slate-200 rounded cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleToggleService(s)}
                              className="px-2 py-1 text-[11px] bg-[#08090C] border border-[#303744] text-slate-300 rounded cursor-pointer"
                            >
                              {s.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              onClick={() => handleDeleteService(s.id)}
                              className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                              title="Delete service"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'products' ? (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
                <tr>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-right">Discount</th>
                  <th className="py-3 px-4 text-right">GST</th>
                  <th className="py-3 px-4 text-right">Final Price</th>
                  <th className="py-3 px-4 text-right">Stock</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303744]/50">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400">
                      No digital or fixed products added yet.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id} className="hover:bg-[#08090C]/40">
                      <td className="py-3 px-4 font-mono text-[#C7A45A]">{p.code}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {p.image ? (
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-9 h-9 rounded object-cover border border-[#303744] shrink-0 bg-[#08090C]"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded border border-[#303744] bg-[#08090C] flex items-center justify-center text-slate-500 shrink-0">
                              <Package size={14} />
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-white">{p.name}</div>
                            <div className="text-[11px] text-slate-400">{p.category}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-400">
                        ₹{Number(p.discount).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-300">
                        {p.gst_percent}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-emerald-400">
                        ₹{Number(p.final_price).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-300">{p.stock}</td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <span className={p.status === 'ACTIVE' ? 'text-emerald-400' : 'text-slate-500'}>
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {canWrite && (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditingProduct(p);
                                setProdForm({
                                  name: p.name,
                                  code: p.code,
                                  description: p.description || '',
                                  category: p.category,
                                  image: p.image || '',
                                  price: p.price,
                                  gstPercent: p.gst_percent,
                                  discount: p.discount,
                                  stock: p.stock,
                                  status: p.status,
                                });
                                setProductModal(true);
                              }}
                              className="px-2 py-1 text-[11px] bg-[#08090C] border border-[#303744] text-slate-200 rounded cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleToggleProduct(p)}
                              className="px-2 py-1 text-[11px] bg-[#08090C] border border-[#303744] text-slate-300 rounded cursor-pointer"
                            >
                              {p.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
              <tr>
                <th className="py-3 px-4">Coupon Code</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4 text-right">Value</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303744]/50">
              {coupons.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    No promotional coupons created yet.
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-4 font-mono font-bold text-[#C7A45A]">{c.code}</td>
                    <td className="py-3 px-4 font-mono text-slate-300">{c.discount_type}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-white">
                      {c.discount_type === 'PERCENT' ? `${c.discount_value}%` : `₹${c.discount_value}`}
                    </td>
                    <td className="py-3 px-4 font-mono text-emerald-400">{c.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Service Modal */}
      {serviceModal && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-lg w-full p-6 shadow-2xl relative my-8">
            <button
              onClick={() => setServiceModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h2 className="text-lg font-bold text-white font-heading mb-4">
              {editingService ? 'Edit Service Offering' : 'Create Service Offering'}
            </h2>
            <form onSubmit={handleSaveService} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Service Name *</label>
                  <input
                    type="text"
                    required
                    value={srvForm.name}
                    onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Service Code *</label>
                  <input
                    type="text"
                    required
                    value={srvForm.code}
                    onChange={(e) => setSrvForm({ ...srvForm, code: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Description</label>
                <textarea
                  rows={2}
                  value={srvForm.description}
                  onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Category</label>
                  <input
                    type="text"
                    value={srvForm.category}
                    onChange={(e) => setSrvForm({ ...srvForm, category: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Billing Cycle</label>
                  <select
                    value={srvForm.pricingType}
                    onChange={(e) =>
                      setSrvForm({ ...srvForm, pricingType: e.target.value, durationBillingCycle: e.target.value })
                    }
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    {BILLING_CYCLES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Base Price (₹)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={srvForm.basePrice}
                    onChange={(e) => setSrvForm({ ...srvForm, basePrice: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Discount (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={srvForm.discount}
                    onChange={(e) => setSrvForm({ ...srvForm, discount: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">GST (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={srvForm.gstPercent}
                    onChange={(e) => setSrvForm({ ...srvForm, gstPercent: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
              <div className="p-3 bg-[#08090C] border border-[#303744] rounded-lg flex justify-between items-center font-mono">
                <span className="text-slate-400">Calculated Client Price (Incl. GST):</span>
                <span className="text-emerald-400 font-bold text-sm">
                  ₹{calcPreview(srvForm.basePrice, srvForm.discount, srvForm.gstPercent).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="pt-3 border-t border-[#303744] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setServiceModal(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {productModal && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-lg w-full p-6 shadow-2xl relative my-8">
            <button
              onClick={() => setProductModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h2 className="text-lg font-bold text-white font-heading mb-4">
              {editingProduct ? 'Edit Product' : 'Create Product'}
            </h2>
            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Product Code *</label>
                  <input
                    type="text"
                    required
                    value={prodForm.code}
                    onChange={(e) => setProdForm({ ...prodForm, code: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Description</label>
                <textarea
                  rows={2}
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Category</label>
                  <input
                    type="text"
                    value={prodForm.category}
                    onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Product Image URL (Optional)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="/assets/... or https://..."
                      value={prodForm.image}
                      onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                      className="flex-1 bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono text-[11px]"
                    />
                    {prodForm.image && (
                      <img
                        src={prodForm.image}
                        alt="Preview"
                        className="w-9 h-9 rounded object-cover border border-[#303744] shrink-0 bg-[#08090C]"
                      />
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Discount</label>
                  <input
                    type="number"
                    min={0}
                    value={prodForm.discount}
                    onChange={(e) => setProdForm({ ...prodForm, discount: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">GST (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={prodForm.gstPercent}
                    onChange={(e) => setProdForm({ ...prodForm, gstPercent: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={prodForm.stock}
                    onChange={(e) => setProdForm({ ...prodForm, stock: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
              <div className="p-3 bg-[#08090C] border border-[#303744] rounded-lg flex justify-between items-center font-mono">
                <span className="text-slate-400">Final Client Price:</span>
                <span className="text-emerald-400 font-bold text-sm">
                  ₹{calcPreview(prodForm.price, prodForm.discount, prodForm.gstPercent).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="pt-3 border-t border-[#303744] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setProductModal(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Coupon Modal */}
      {couponModal && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setCouponModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h2 className="text-lg font-bold text-white font-heading mb-4">Add Discount Coupon</h2>
            <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Coupon Code *</label>
                <input
                  type="text"
                  required
                  placeholder="ATLAS20"
                  value={cpnForm.code}
                  onChange={(e) => setCpnForm({ ...cpnForm, code: e.target.value.toUpperCase() })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono uppercase"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Type</label>
                  <select
                    value={cpnForm.discountType}
                    onChange={(e) => setCpnForm({ ...cpnForm, discountType: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="PERCENT">PERCENT (%)</option>
                    <option value="FLAT">FLAT (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Value *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={cpnForm.discountValue}
                    onChange={(e) => setCpnForm({ ...cpnForm, discountValue: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-[#303744] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCouponModal(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
