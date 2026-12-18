import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { doc, updateDoc } from 'firebase/firestore';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  X,
  MessageCircle,
  Mail,
  Download,
  FileImage,
  Loader2,
  CreditCard,
  SlidersHorizontal,
  Receipt,
  User,
} from 'lucide-react';
import { db } from '../lib/firebase';
import { ORDER_STATUSES, type OrderRecord } from '../types';
import {
  formatAddOnValue,
  formatCustomizationValue,
  formatDateTime,
  formatINR,
  formatKeyLabel,
  getOrderTotal,
  getWhatsAppUrl,
  toNumericValue,
} from '../lib/format';
import { InvoiceTemplate } from './InvoiceTemplate';
import { StatusBadge } from './StatusBadge';
import { useToast } from './ToastProvider';

interface OrderModalProps {
  order: OrderRecord | null;
  onClose: () => void;
}

export function OrderModal({ order, onClose }: OrderModalProps) {
  const { showToast } = useToast();
  const invoiceRef = useRef<HTMLDivElement | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [exporting, setExporting] = useState<'pdf' | 'jpg' | null>(null);

  useEffect(() => {
    if (!order) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const total = getOrderTotal(order);
  const whatsappUrl = getWhatsAppUrl(
    order.contactDetails?.whatsapp || order.contactDetails?.phone,
    order.contactDetails?.name
  );
  const basePrice = toNumericValue(order.priceBreakdown?.basePrice);
  const discountAmount =
    toNumericValue(order.appliedCoupon?.discountAmount) ??
    toNumericValue(order.appliedCoupon?.discount) ??
    toNumericValue(order.priceBreakdown?.discountAmount) ??
    toNumericValue(order.priceBreakdown?.discount);

  const customEntries = order.fullCustomizations
    ? Object.entries(order.fullCustomizations)
    : [];

  const handleStatusChange = async (newStatus: string) => {
    setUpdatingStatus(true);
    try {
      await updateDoc(doc(db, 'orders', order.id), { status: newStatus });
      showToast(`Order status updated to ${newStatus}`, 'success');
    } catch (err) {
      console.error('Failed to update order status:', err);
      showToast('Failed to update order status.', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const captureInvoiceCanvas = async () => {
    if (!invoiceRef.current) {
      throw new Error('Invoice template is not ready.');
    }
    return html2canvas(invoiceRef.current, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      onclone: (clonedDoc) => {
        // Remove Tailwind v4 stylesheets in clone to avoid oklch() parse errors in html2canvas
        clonedDoc
          .querySelectorAll('style, link[rel="stylesheet"]')
          .forEach((node) => {
            if (node.tagName === 'STYLE') {
              node.remove();
            } else if (
              node instanceof HTMLLinkElement &&
              !node.href.includes('fonts.googleapis.com')
            ) {
              node.remove();
            }
          });
      },
    });
  };

  const handleExportPDF = async () => {
    setExporting('pdf');
    try {
      const canvas = await captureInvoiceCanvas();
      const imgData = canvas.toDataURL('image/jpeg', 0.96);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const ratio = Math.min(pdfWidth / canvas.width, pdfHeight / canvas.height);
      const renderW = canvas.width * ratio;
      const renderH = canvas.height * ratio;
      pdf.addImage(imgData, 'JPEG', 0, 0, renderW, renderH);
      const safeName = (order.contactDetails?.name || 'client')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      pdf.save(`invoice-${safeName}-${order.id.slice(0, 6)}.pdf`);
      showToast('Invoice PDF downloaded', 'success');
    } catch (err) {
      console.error('PDF export error:', err);
      showToast('Could not generate PDF invoice.', 'error');
    } finally {
      setExporting(null);
    }
  };

  const handleExportJPG = async () => {
    setExporting('jpg');
    try {
      const canvas = await captureInvoiceCanvas();
      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      const safeName = (order.contactDetails?.name || 'client')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `invoice-${safeName}-${order.id.slice(0, 6)}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Invoice JPG downloaded', 'success');
    } catch (err) {
      console.error('JPG export error:', err);
      showToast('Could not generate JPG invoice.', 'error');
    } finally {
      setExporting(null);
    }
  };

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-modal-title"
      >
        <div
          className="absolute inset-0 bg-[#0f172a]/30 backdrop-blur-xs"
          onClick={onClose}
        />

        <div className="glass-modal animate-modal-in relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[28px]">
          {/* Modal Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/80 px-5 py-4 sm:px-7 sm:py-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2
                  id="order-modal-title"
                  className="font-display text-lg font-bold tracking-tight text-[#0f172a] sm:text-xl"
                >
                  {order.selectedTemplate || 'Order Details'}
                </h2>
                <StatusBadge status={order.status} compact />
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64748b]">
                <span className="font-mono">{order.id}</span>
                <span aria-hidden="true">·</span>
                <span>{formatDateTime(order.createdAt)}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close order details"
              className="neu-button flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#475569] hover:text-[#0f172a]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
            {/* Quick status & invoice actions */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="modal-status-select"
                  className="text-xs font-semibold text-[#475569] whitespace-nowrap"
                >
                  Order Status
                </label>
                <div className="relative">
                  <select
                    id="modal-status-select"
                    value={order.status || 'Pending Payment'}
                    disabled={updatingStatus}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="neu-input min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-semibold text-[#0f172a] disabled:opacity-60"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExportPDF}
                  disabled={exporting !== null}
                  className="btn-primary inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap"
                >
                  {exporting === 'pdf' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportJPG}
                  disabled={exporting !== null}
                  className="neu-button inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[#0f172a] whitespace-nowrap disabled:opacity-60"
                >
                  {exporting === 'jpg' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileImage className="h-4 w-4" />
                  )}
                  <span>Download JPG</span>
                </button>
              </div>
            </div>

            {/* Customer & Payment Grid */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="neu-card-sm p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#0f172a]">
                  <User className="h-4 w-4 text-[#2563eb]" />
                  <span>Customer Details</span>
                </div>
                <p className="font-display text-base font-bold text-[#0f172a]">
                  {order.contactDetails?.name || 'Unnamed Client'}
                </p>
                <div className="mt-2 space-y-1.5 text-xs text-[#475569]">
                  {order.contactDetails?.email && (
                    <a
                      href={`mailto:${order.contactDetails.email}`}
                      className="flex items-center gap-2 text-[#2563eb] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{order.contactDetails.email}</span>
                    </a>
                  )}
                  {(order.contactDetails?.whatsapp ||
                    order.contactDetails?.phone) && (
                    <p className="tabular-nums text-[#475569]">
                      WhatsApp:{' '}
                      {order.contactDetails?.whatsapp ||
                        order.contactDetails?.phone}
                    </p>
                  )}
                </div>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-[#10b981] px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-[#10b981]/25 transition-transform hover:-translate-y-0.5 hover:bg-[#059669]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat on WhatsApp</span>
                  </a>
                )}
              </div>

              <div className="neu-card-sm p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#0f172a]">
                  <CreditCard className="h-4 w-4 text-[#2563eb]" />
                  <span>Payment Details</span>
                </div>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748b]">Payment ID</dt>
                    <dd className="font-mono text-right text-[#0f172a] break-all">
                      {order.paymentDetails?.paymentId || '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748b]">Gateway</dt>
                    <dd className="font-medium text-[#0f172a]">
                      {order.paymentDetails?.gateway || '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748b]">Paid At</dt>
                    <dd className="tabular-nums text-right text-[#0f172a]">
                      {formatDateTime(order.paymentDetails?.paidAt)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="neu-card-sm p-5">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#0f172a]">
                <Receipt className="h-4 w-4 text-[#2563eb]" />
                <span>Price Breakdown</span>
              </div>
              <dl className="divide-y divide-slate-200/70 text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#475569]">Base Price</dt>
                  <dd className="tabular-nums font-semibold text-[#0f172a]">
                    {basePrice !== null ? formatINR(basePrice) : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#475569]">Add-on: Logo</dt>
                  <dd className="tabular-nums font-medium text-[#0f172a]">
                    {formatAddOnValue(order.priceBreakdown?.addOns?.logo)}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#475569]">Add-on: Content</dt>
                  <dd className="tabular-nums font-medium text-[#0f172a]">
                    {formatAddOnValue(order.priceBreakdown?.addOns?.content)}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#475569]">Add-on: Extra Pages</dt>
                  <dd className="tabular-nums font-medium text-[#0f172a]">
                    {formatAddOnValue(order.priceBreakdown?.addOns?.extraPages)}
                  </dd>
                </div>
                {order.appliedCoupon?.code && (
                  <div className="flex items-center justify-between py-2.5 text-[#047857]">
                    <dt>Applied Coupon ({order.appliedCoupon.code})</dt>
                    <dd className="tabular-nums font-semibold">
                      {discountAmount !== null
                        ? `-${formatINR(discountAmount)}`
                        : 'Applied'}
                    </dd>
                  </div>
                )}
                <div className="flex items-center justify-between pt-3.5">
                  <dt className="font-display font-bold text-[#0f172a]">
                    Final Price
                  </dt>
                  <dd className="font-display tabular-nums text-xl font-bold text-[#2563eb]">
                    {formatINR(total)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Full Customizations */}
            <div className="neu-card-sm p-5">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#0f172a]">
                <SlidersHorizontal className="h-4 w-4 text-[#2563eb]" />
                <span>Full Customizations</span>
              </div>
              {customEntries.length === 0 ? (
                <p className="text-xs text-[#64748b]">
                  No customization fields were recorded for this order.
                </p>
              ) : (
                <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                  {customEntries.map(([key, value]) => (
                    <div
                      key={key}
                      className="border-b border-slate-200/70 pb-2.5"
                    >
                      <dt className="text-[11px] font-semibold text-[#64748b]">
                        {formatKeyLabel(key)}
                      </dt>
                      <dd className="mt-0.5 break-words text-sm text-[#0f172a]">
                        {formatCustomizationValue(value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Offscreen isolated invoice DOM for html2canvas capture */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-9999px',
          top: '0px',
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <InvoiceTemplate ref={invoiceRef} order={order} />
      </div>
    </>,
    document.body
  );
}
