import { useState, type FormEvent } from 'react';
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { TicketPercent, Plus, Loader2, AlertCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { useData } from '../components/DataProvider';
import { StatusBadge } from '../components/StatusBadge';
import { TableSkeleton } from '../components/Skeletons';
import { useToast } from '../components/ToastProvider';
import { formatDate, formatINR } from '../lib/format';
import type { CouponRecord } from '../types';

export function CouponsPage() {
  const { coupons, loading, errors } = useData();
  const { showToast } = useToast();

  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleCreateCoupon = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const normalizedCode = code.trim().toUpperCase().replace(/\s+/g, '');
    const numericValue = Number(value);

    if (!normalizedCode) {
      setFormError('Please enter a coupon code.');
      return;
    }
    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      setFormError('Please enter a valid positive discount value.');
      return;
    }
    if (type === 'percentage' && numericValue > 100) {
      setFormError('Percentage discount cannot exceed 100%.');
      return;
    }
    if (coupons.some((c) => c.code.toUpperCase() === normalizedCode)) {
      setFormError(`Coupon "${normalizedCode}" already exists.`);
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'coupons'), {
        code: normalizedCode,
        type,
        value: numericValue,
        isActive: true,
        createdAt: serverTimestamp(),
      });
      setCode('');
      setValue('');
      setType('percentage');
      showToast(`Coupon ${normalizedCode} created`, 'success');
    } catch (err) {
      console.error('Error creating coupon:', err);
      showToast('Failed to create coupon.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (coupon: CouponRecord) => {
    setTogglingId(coupon.id);
    try {
      await updateDoc(doc(db, 'coupons', coupon.id), {
        isActive: !coupon.isActive,
      });
      showToast(
        `${coupon.code} ${coupon.isActive ? 'deactivated' : 'activated'}`,
        'success'
      );
    } catch (err) {
      console.error('Error toggling coupon:', err);
      showToast('Could not update coupon status.', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="animate-page-in space-y-5">
      {errors.coupons && (
        <div
          role="alert"
          className="glass-surface flex items-center gap-3 rounded-2xl border-[#ef4444]/30 px-4 py-3 text-sm text-[#b91c1c]"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{errors.coupons}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Create New Coupon Neumorphic Form */}
        <section className="neu-card p-6 xl:col-span-4 xl:self-start">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb] to-[#0ea5e9] text-white shadow-md shadow-[#2563eb]/20">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight text-[#0f172a]">
                Create New Coupon
              </h2>
              <p className="text-xs text-[#64748b]">
                Activated immediately upon creation
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateCoupon} className="space-y-4" noValidate>
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#ef4444]/25 bg-[#ef4444]/8 px-3.5 py-2.5 text-xs text-[#b91c1c]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="coupon-code"
                className="mb-1.5 block text-xs font-semibold text-[#334155]"
              >
                Coupon Code
              </label>
              <input
                id="coupon-code"
                type="text"
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.toUpperCase().replace(/\s+/g, ''))
                }
                placeholder="LAUNCH20"
                className="neu-input min-h-[46px] w-full rounded-2xl px-4 py-2.5 font-mono text-sm font-semibold uppercase tracking-wider text-[#0f172a] placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-[#94a3b8]"
              />
            </div>

            <div>
              <label
                htmlFor="coupon-type"
                className="mb-1.5 block text-xs font-semibold text-[#334155]"
              >
                Discount Type
              </label>
              <select
                id="coupon-type"
                value={type}
                onChange={(e) =>
                  setType(e.target.value as 'percentage' | 'fixed')
                }
                className="neu-input min-h-[46px] w-full rounded-2xl px-4 py-2.5 text-sm font-medium text-[#0f172a]"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹ INR)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="coupon-value"
                className="mb-1.5 block text-xs font-semibold text-[#334155]"
              >
                {type === 'percentage' ? 'Discount Percentage (%)' : 'Discount Amount (₹)'}
              </label>
              <input
                id="coupon-value"
                type="number"
                min="1"
                max={type === 'percentage' ? 100 : undefined}
                step="any"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={type === 'percentage' ? '20' : '1500'}
                className="neu-input tabular-nums min-h-[46px] w-full rounded-2xl px-4 py-2.5 text-sm font-semibold text-[#0f172a] placeholder:font-normal placeholder:text-[#94a3b8]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-2 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating…</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>Create Coupon</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right: Existing Coupons Table */}
        <section className="glass-surface overflow-hidden rounded-[28px] xl:col-span-8">
          <div className="flex items-center justify-between border-b border-white/80 px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight text-[#0f172a]">
                Existing Coupons
              </h2>
              <p className="text-xs text-[#64748b]">
                Toggle availability in real time across your checkout flow
              </p>
            </div>
            <span className="tabular-nums text-xs font-medium text-[#64748b] whitespace-nowrap">
              {coupons.filter((c) => c.isActive).length} active
            </span>
          </div>

          {loading.coupons ? (
            <TableSkeleton rows={5} columns={5} />
          ) : coupons.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563eb]/10 text-[#2563eb]">
                <TicketPercent className="h-5 w-5" />
              </div>
              <p className="font-display text-sm font-semibold text-[#0f172a]">
                No coupons created yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#64748b]">
                Use the form on the left to add your first percentage or fixed
                INR discount code.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200/70 text-[11px] font-semibold tracking-wide text-[#64748b]">
                      <th className="px-6 py-4">Code</th>
                      <th className="px-4 py-4">Discount</th>
                      <th className="px-4 py-4">Created</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60">
                    {coupons.map((coupon) => (
                      <tr
                        key={coupon.id}
                        className="transition-colors hover:bg-white/45"
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm font-bold tracking-wider text-[#0f172a]">
                            {coupon.code}
                          </span>
                        </td>
                        <td className="tabular-nums px-4 py-4 font-semibold text-[#334155]">
                          {coupon.type === 'percentage'
                            ? `${coupon.value}% off`
                            : `${formatINR(coupon.value)} off`}
                        </td>
                        <td className="tabular-nums px-4 py-4 text-xs text-[#64748b] whitespace-nowrap">
                          {formatDate(coupon.createdAt)}
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge
                            status={coupon.isActive ? 'Active' : 'Inactive'}
                            compact
                          />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            disabled={togglingId === coupon.id}
                            onClick={() => handleToggleActive(coupon)}
                            className={`neu-button inline-flex min-h-[34px] items-center justify-center rounded-xl px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap disabled:opacity-60 ${
                              coupon.isActive
                                ? 'text-[#ef4444]'
                                : 'text-[#047857]'
                            }`}
                          >
                            {togglingId === coupon.id
                              ? 'Updating…'
                              : coupon.isActive
                                ? 'Deactivate'
                                : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-slate-200/60 sm:hidden">
                {coupons.map((coupon) => (
                  <div key={coupon.id} className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold tracking-wider text-[#0f172a]">
                        {coupon.code}
                      </span>
                      <StatusBadge
                        status={coupon.isActive ? 'Active' : 'Inactive'}
                        compact
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#475569]">
                      <span className="tabular-nums font-semibold">
                        {coupon.type === 'percentage'
                          ? `${coupon.value}% off`
                          : `${formatINR(coupon.value)} off`}
                      </span>
                      <span className="tabular-nums text-[#64748b]">
                        {formatDate(coupon.createdAt)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={togglingId === coupon.id}
                      onClick={() => handleToggleActive(coupon)}
                      className={`neu-button flex min-h-[40px] w-full items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-60 ${
                        coupon.isActive ? 'text-[#ef4444]' : 'text-[#047857]'
                      }`}
                    >
                      {togglingId === coupon.id
                        ? 'Updating…'
                        : coupon.isActive
                          ? 'Deactivate'
                          : 'Activate'}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
