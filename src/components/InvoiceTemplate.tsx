import { forwardRef } from 'react';
import type { OrderRecord } from '../types';
import {
  formatCustomizationValue,
  formatDate,
  formatINR,
  formatKeyLabel,
  getOrderTotal,
  toNumericValue,
} from '../lib/format';

interface InvoiceTemplateProps {
  order: OrderRecord;
}

/**
 * Pure inline hex/rgb styles are intentionally used here so html2canvas
 * renders crisply without encountering Tailwind v4 oklch() color tokens.
 */
export const InvoiceTemplate = forwardRef<HTMLDivElement, InvoiceTemplateProps>(
  function InvoiceTemplate({ order }, ref) {
    const total = getOrderTotal(order);
    const basePrice = toNumericValue(order.priceBreakdown?.basePrice);
    const addOns = order.priceBreakdown?.addOns;
    const logoVal = toNumericValue(addOns?.logo);
    const contentVal = toNumericValue(addOns?.content);
    const extraPagesVal = toNumericValue(addOns?.extraPages);
    const discountAmount =
      toNumericValue(order.appliedCoupon?.discountAmount) ??
      toNumericValue(order.appliedCoupon?.discount) ??
      toNumericValue(order.priceBreakdown?.discountAmount) ??
      toNumericValue(order.priceBreakdown?.discount);

    const invoiceNumber = `INV-${order.id.slice(0, 8).toUpperCase()}`;
    const issuedDate = formatDate(order.createdAt ?? new Date());
    const paidDate = order.paymentDetails?.paidAt
      ? formatDate(order.paymentDetails.paidAt)
      : '—';

    const lineItems: Array<{ title: string; subtitle?: string; amount: string }> =
      [];

    if (basePrice !== null) {
      lineItems.push({
        title: order.selectedTemplate || 'Custom Portfolio / Service Package',
        subtitle: 'Base package & core build',
        amount: formatINR(basePrice),
      });
    } else {
      lineItems.push({
        title: order.selectedTemplate || 'Custom Portfolio / Service Package',
        subtitle: 'Project delivery package',
        amount: formatINR(total),
      });
    }

    if (addOns?.logo) {
      lineItems.push({
        title: 'Add-on: Logo Design',
        amount: logoVal !== null ? formatINR(logoVal) : 'Included',
      });
    }
    if (addOns?.content) {
      lineItems.push({
        title: 'Add-on: Content Writing',
        amount: contentVal !== null ? formatINR(contentVal) : 'Included',
      });
    }
    if (addOns?.extraPages) {
      lineItems.push({
        title: 'Add-on: Extra Pages',
        amount: extraPagesVal !== null ? formatINR(extraPagesVal) : String(addOns.extraPages),
      });
    }

    const customEntries = order.fullCustomizations
      ? Object.entries(order.fullCustomizations).filter(
          ([, v]) => v !== null && v !== undefined && v !== ''
        )
      : [];

    return (
      <div
        ref={ref}
        style={{
          width: '794px',
          minHeight: '1040px',
          backgroundColor: '#ffffff',
          color: '#0f172a',
          fontFamily: '"Plus Jakarta Sans", Arial, sans-serif',
          padding: '56px 56px 48px 56px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Top Accent Bar */}
          <div
            style={{
              height: '5px',
              width: '100%',
              background: 'linear-gradient(90deg, #2563eb 0%, #0ea5e9 100%)',
              borderRadius: '4px',
              marginBottom: '36px',
            }}
          />

          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '40px',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: '"Space Grotesk", Arial, sans-serif',
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#0f172a',
                  letterSpacing: '-0.02em',
                }}
              >
                Mujtaba Alam
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: '#64748b',
                  marginTop: '4px',
                }}
              >
                Founder, AI Engineer &amp; AI Researcher
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: '#475569',
                  marginTop: '12px',
                  lineHeight: 1.65,
                }}
              >
                <div>Email: mujtabaalam010@gmail.com</div>
                <div>Phone: +91 80825 87203</div>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontFamily: '"Space Grotesk", Arial, sans-serif',
                  fontSize: '28px',
                  fontWeight: 700,
                  color: '#2563eb',
                  letterSpacing: '0.04em',
                }}
              >
                INVOICE
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: '#475569',
                  marginTop: '10px',
                  lineHeight: 1.7,
                }}
              >
                <div>
                  <span style={{ color: '#64748b' }}>Invoice #: </span>
                  <strong style={{ color: '#0f172a' }}>{invoiceNumber}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Order ID: </span>
                  <span style={{ color: '#0f172a', fontFamily: 'monospace', fontSize: '11px' }}>
                    {order.id}
                  </span>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Issued: </span>
                  <span style={{ color: '#0f172a' }}>{issuedDate}</span>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Status: </span>
                  <strong
                    style={{
                      color:
                        order.status === 'Completed'
                          ? '#047857'
                          : order.status === 'Cancelled'
                            ? '#b91c1c'
                            : '#b45309',
                    }}
                  >
                    {order.status || 'Pending'}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Bill To + Payment Summary */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '24px',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '20px 24px',
              marginBottom: '32px',
            }}
          >
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: '#64748b',
                  textTransform: 'uppercase',
                  marginBottom: '8px',
                }}
              >
                Bill To
              </div>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                {order.contactDetails?.name || 'Valued Client'}
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px', lineHeight: 1.6 }}>
                <div>{order.contactDetails?.email || '—'}</div>
                {(order.contactDetails?.whatsapp || order.contactDetails?.phone) && (
                  <div>
                    WhatsApp: {order.contactDetails?.whatsapp || order.contactDetails?.phone}
                  </div>
                )}
              </div>
            </div>

            <div style={{ flex: 1, textAlign: 'right' }}>
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: '#64748b',
                  textTransform: 'uppercase',
                  marginBottom: '8px',
                }}
              >
                Payment Information
              </div>
              <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.7 }}>
                <div>
                  <span style={{ color: '#64748b' }}>Gateway: </span>
                  <span style={{ color: '#0f172a', fontWeight: 600 }}>
                    {order.paymentDetails?.gateway || '—'}
                  </span>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Payment ID: </span>
                  <span style={{ color: '#0f172a', fontFamily: 'monospace', fontSize: '11px' }}>
                    {order.paymentDetails?.paymentId || '—'}
                  </span>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Paid On: </span>
                  <span style={{ color: '#0f172a' }}>{paidDate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginBottom: '28px',
            }}
          >
            <thead>
              <tr style={{ borderBottom: '2px solid #0f172a' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '10px 0',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#475569',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  Description
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '10px 0',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#475569',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    width: '160px',
                  }}
                >
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {lineItems.map((item, idx) => (
                <tr
                  key={idx}
                  style={{ borderBottom: '1px solid #e2e8f0' }}
                >
                  <td style={{ padding: '14px 0', verticalAlign: 'top' }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a' }}>
                      {item.title}
                    </div>
                    {item.subtitle && (
                      <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                        {item.subtitle}
                      </div>
                    )}
                  </td>
                  <td
                    style={{
                      padding: '14px 0',
                      textAlign: 'right',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: '#0f172a',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {item.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '36px' }}>
            <div style={{ width: '280px' }}>
              {order.appliedCoupon?.code && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    fontSize: '12.5px',
                    color: '#047857',
                  }}
                >
                  <span>Coupon ({order.appliedCoupon.code})</span>
                  <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                    {discountAmount ? `-${formatINR(discountAmount)}` : 'Applied'}
                  </span>
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderTop: '2px solid #0f172a',
                  marginTop: '6px',
                  paddingTop: '14px',
                }}
              >
                <span
                  style={{
                    fontFamily: '"Space Grotesk", Arial, sans-serif',
                    fontSize: '14px',
                    fontWeight: 700,
                    color: '#0f172a',
                  }}
                >
                  Total Amount
                </span>
                <span
                  style={{
                    fontFamily: '"Space Grotesk", Arial, sans-serif',
                    fontSize: '22px',
                    fontWeight: 700,
                    color: '#2563eb',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {formatINR(total)}
                </span>
              </div>
            </div>
          </div>

          {/* Selected customizations summary */}
          {customEntries.length > 0 && (
            <div
              style={{
                borderTop: '1px solid #e2e8f0',
                paddingTop: '20px',
              }}
            >
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: '#64748b',
                  textTransform: 'uppercase',
                  marginBottom: '10px',
                }}
              >
                Project Customizations
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px 20px',
                  fontSize: '11.5px',
                }}
              >
                {customEntries.slice(0, 10).map(([key, val]) => (
                  <div key={key} style={{ lineHeight: 1.5 }}>
                    <span style={{ color: '#64748b' }}>{formatKeyLabel(key)}: </span>
                    <span style={{ color: '#0f172a', fontWeight: 500 }}>
                      {formatCustomizationValue(val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            borderTop: '1px solid #e2e8f0',
            paddingTop: '18px',
            marginTop: '36px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '11px',
            color: '#64748b',
          }}
        >
          <span>Thank you for your business.</span>
          <span>Mujtaba Alam · mujtabaalam010@gmail.com · +91 80825 87203</span>
        </div>
      </div>
    );
  }
);
