import React, { useRef } from 'react';
import { X, Download, Printer, Building2 } from 'lucide-react';
import { Invoice } from '../contexts/InvoicesContext';
import { cn } from '../lib/utils';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface InvoiceDetailsModalProps {
  invoice: Invoice | null;
  isOpen: boolean;
  onClose: () => void;
}

export function InvoiceDetailsModal({ invoice, isOpen, onClose }: InvoiceDetailsModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !invoice) return null;

  const handleDownload = async () => {
    if (!contentRef.current) return;
    
    const element = contentRef.current;
    const scrollableDiv = element.querySelector('.overflow-y-auto') as HTMLElement;
    
    // Store original styles
    const originalElementStyles = {
      maxHeight: element.style.maxHeight,
      overflow: element.style.overflow,
    };
    
    const originalScrollableStyles = scrollableDiv ? {
      overflow: scrollableDiv.style.overflow,
      maxHeight: scrollableDiv.style.maxHeight,
    } : null;

    // Apply temporary styles for full rendering
    element.style.maxHeight = 'none';
    element.style.overflow = 'visible';
    
    if (scrollableDiv) {
      scrollableDiv.style.overflow = 'visible';
      scrollableDiv.style.maxHeight = 'none';
    }

    const opt = {
      margin:       1,
      filename:     `Invoice_${invoice.id}.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, windowWidth: element.scrollWidth },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' as const }
    };
    
    try {
      await html2pdf().set(opt).from(element).save();
    } finally {
      // Restore original styles
      element.style.maxHeight = originalElementStyles.maxHeight;
      element.style.overflow = originalElementStyles.overflow;
      
      if (scrollableDiv && originalScrollableStyles) {
        scrollableDiv.style.overflow = originalScrollableStyles.overflow;
        scrollableDiv.style.maxHeight = originalScrollableStyles.maxHeight;
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div ref={contentRef} className="bg-surface-light w-full max-w-3xl rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden print-section">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-light bg-bg-light">
          <div className="flex items-center gap-4">
            {/* Logo Placeholder */}
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center border border-border-light shadow-sm shrink-0">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-text-main-light">Invoice #{invoice.id}</h2>
                <span className={cn(
                "px-2.5 py-1 rounded-full text-xs font-medium print:hidden",
                invoice.status === 'Paid' && "bg-green-100 text-green-700",
                invoice.status === 'Pending' && "bg-yellow-100 text-yellow-700",
                invoice.status === 'Overdue' && "bg-red-100 text-red-700",
                invoice.status === 'Archived' && "bg-gray-100 text-gray-700"
              )}>
                {invoice.status}
              </span>
            </div>
            <p className="text-sm text-text-muted-light mt-1">Generated on {invoice.dateCreated}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden" data-html2canvas-ignore="true">
            <button onClick={() => window.print()} className="p-2 hover:bg-white rounded-lg transition-colors border border-border-light text-text-muted-light hover:text-text-main-light" title="Print">
              <Printer className="w-4 h-4" />
            </button>
            <button onClick={handleDownload} className="p-2 hover:bg-white rounded-lg transition-colors border border-border-light text-text-muted-light hover:text-text-main-light" title="Download PDF">
              <Download className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-white rounded-lg transition-colors border border-border-light ml-2">
              <X className="w-5 h-5 text-text-muted-light" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto flex-1 space-y-8 bg-surface-light">
          {/* Bill To & From */}
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-text-muted-light uppercase tracking-wider mb-3">Billed To</h3>
              <div className="space-y-1">
                <p className="text-base font-bold text-text-main-light">{invoice.guestName}</p>
                <p className="text-sm text-text-muted-light">{invoice.email}</p>
                <p className="text-sm text-text-muted-light">{invoice.phone}</p>
              </div>
            </div>
            <div className="text-right">
              <h3 className="text-sm font-semibold text-text-muted-light uppercase tracking-wider mb-3">From</h3>
              <div className="space-y-1">
                <p className="text-base font-bold text-text-main-light">Luxury Apartments Ltd.</p>
                <p className="text-sm text-text-muted-light">123 Horizon Avenue</p>
                <p className="text-sm text-text-muted-light">contact@luxuryapartments.com</p>
              </div>
            </div>
          </div>

          {/* Booking Details */}
          <div className="bg-bg-light p-6 rounded-xl border border-border-light">
            <h3 className="text-sm font-semibold text-text-main-light mb-4">Booking Details</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-text-muted-light mb-1">Apartment</p>
                <p className="text-sm font-medium text-text-main-light">Apt {invoice.apartment} ({invoice.rooms} Rooms)</p>
              </div>
              <div>
                <p className="text-xs text-text-muted-light mb-1">Check-in</p>
                <p className="text-sm font-medium text-text-main-light">{invoice.checkIn}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted-light mb-1">Check-out</p>
                <p className="text-sm font-medium text-text-main-light">{invoice.checkOut}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted-light mb-1">Duration</p>
                <p className="text-sm font-medium text-text-main-light">{invoice.duration} Nights</p>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div>
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-text-muted-light uppercase border-b border-border-light">
                <tr>
                  <th className="pb-3 font-medium">Description</th>
                  <th className="pb-3 font-medium text-right">Rate</th>
                  <th className="pb-3 font-medium text-right">Qty</th>
                  <th className="pb-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                <tr>
                  <td className="py-4 font-medium text-text-main-light">Accommodation - Apt {invoice.apartment}</td>
                  <td className="py-4 text-right text-text-muted-light">${(invoice.pricePerDay || 0).toFixed(2)}</td>
                  <td className="py-4 text-right text-text-muted-light">{invoice.duration}</td>
                  <td className="py-4 text-right font-medium text-text-main-light">${(invoice.subtotal || 0).toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-full sm:w-1/2 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted-light">Subtotal</span>
                <span className="font-medium text-text-main-light">${(invoice.subtotal || 0).toFixed(2)}</span>
              </div>
              {(invoice.discount || 0) > 0 && (
                <div className="flex justify-between text-sm text-red-500">
                  <span>Discount</span>
                  <span>-${(invoice.discount || 0).toFixed(2)}</span>
                </div>
              )}
              {(invoice.vatRate || 0) > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted-light">VAT ({invoice.vatRate}%)</span>
                  <span className="font-medium text-text-main-light">${(invoice.vatAmount || 0).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-text-main-light border-t border-border-light pt-3">
                <span>Total Amount</span>
                <span>${(invoice.totalAmount || 0).toFixed(2)}</span>
              </div>
              {(invoice.amountPaid !== undefined && invoice.amountPaid > 0) && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Amount Paid</span>
                  <span>-${invoice.amountPaid.toFixed(2)}</span>
                </div>
              )}
              {(invoice.balanceDue !== undefined && invoice.balanceDue > 0) && (
                <div className="flex justify-between text-lg font-bold text-red-600 border-t border-border-light pt-3">
                  <span>Balance Due</span>
                  <span>${invoice.balanceDue.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
