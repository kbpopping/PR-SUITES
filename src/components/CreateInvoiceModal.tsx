import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react';
import { useLeads } from '../contexts/LeadsContext';
import { useInvoices } from '../contexts/InvoicesContext';
import { cn } from '../lib/utils';

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateInvoiceModal({ isOpen, onClose }: CreateInvoiceModalProps) {
  const { leads, addLead } = useLeads();
  const { addInvoice } = useInvoices();
  const [step, setStep] = useState(1);
  const [leadType, setLeadType] = useState<'existing' | 'new'>('existing');
  const [selectedLeadId, setSelectedLeadId] = useState('');
  
  // Form State
  const [formData, setFormData] = useState({
    guestName: '',
    email: '',
    phone: '',
    apartment: 'A',
    rooms: '1',
    checkIn: '',
    checkOut: '',
    duration: 1,
    pricePerDay: 0,
    discount: 0,
    vatRate: 0,
  });

  useEffect(() => {
    if (leadType === 'existing' && selectedLeadId) {
      const lead = leads.find(l => l.id === selectedLeadId);
      if (lead) {
        setFormData(prev => ({
          ...prev,
          guestName: lead.name,
          email: lead.email,
          phone: lead.phone,
          apartment: lead.apartment || 'A',
          rooms: lead.rooms || '1',
          checkIn: lead.startDate ? `2026-03-${lead.startDate.toString().padStart(2, '0')}` : '',
          checkOut: lead.endDate ? `2026-03-${lead.endDate.toString().padStart(2, '0')}` : '',
          duration: lead.duration || 1,
          pricePerDay: parseFloat(lead.pricePerDay) || 0,
        }));
      }
    } else if (leadType === 'new') {
      setFormData(prev => ({
        ...prev,
        guestName: '',
        email: '',
        phone: '',
      }));
    }
  }, [leadType, selectedLeadId, leads]);

  if (!isOpen) return null;

  const subtotal = formData.pricePerDay * formData.duration;
  const discountedSubtotal = Math.max(0, subtotal - formData.discount);
  const vatAmount = (discountedSubtotal * formData.vatRate) / 100;
  const totalAmount = discountedSubtotal + vatAmount;

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const handleSubmit = async () => {
    let leadId = selectedLeadId;
    
    if (leadType === 'new') {
      // Create a new lead
      leadId = await addLead({
        name: formData.guestName,
        email: formData.email,
        phone: formData.phone,
        guestsCount: '1',
        emergencyContactName: 'N/A',
        emergencyContactPhone: 'N/A',
        bookingType: 'booking',
        apartment: formData.apartment as 'A' | 'B',
        rooms: formData.rooms,
        duration: formData.duration,
        startDate: parseInt(formData.checkIn.split('-')[2]) || null,
        endDate: parseInt(formData.checkOut.split('-')[2]) || null,
        paymentMethod: 'Card',
        paymentType: 'full',
        pricePerDay: formData.pricePerDay.toString(),
        totalAmount: totalAmount.toString(),
        depositReceived: totalAmount.toString(),
        status: 'New',
      });
    }

    await addInvoice({
      leadId,
      guestName: formData.guestName,
      email: formData.email,
      phone: formData.phone,
      apartment: formData.apartment,
      rooms: formData.rooms,
      checkIn: formData.checkIn,
      checkOut: formData.checkOut,
      duration: formData.duration,
      pricePerDay: formData.pricePerDay,
      subtotal,
      discount: formData.discount,
      vatRate: formData.vatRate,
      vatAmount,
      totalAmount,
      amountPaid: 0,
      balanceDue: totalAmount,
      status: 'Pending',
    });

    setStep(4); // Success step
  };

  const resetAndClose = () => {
    setStep(1);
    setLeadType('existing');
    setSelectedLeadId('');
    setFormData({
      guestName: '', email: '', phone: '', apartment: 'A', rooms: '1',
      checkIn: '', checkOut: '', duration: 1, pricePerDay: 0, discount: 0, vatRate: 0,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-surface-light w-full max-w-2xl rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-light">
          <div>
            <h2 className="text-xl font-bold text-text-main-light">Create Invoice</h2>
            <p className="text-sm text-text-muted-light mt-1">
              {step === 1 && "Select Lead"}
              {step === 2 && "Booking Details"}
              {step === 3 && "Financials & Summary"}
              {step === 4 && "Success"}
            </p>
          </div>
          <button onClick={resetAndClose} className="p-2 hover:bg-bg-light rounded-full transition-colors">
            <X className="w-5 h-5 text-text-muted-light" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex gap-4 p-1 bg-bg-light rounded-lg w-fit">
                <button
                  onClick={() => setLeadType('existing')}
                  className={cn("px-4 py-2 rounded-md text-sm font-medium transition-colors", leadType === 'existing' ? "bg-white shadow-sm text-primary" : "text-text-muted-light")}
                >
                  Existing Lead
                </button>
                <button
                  onClick={() => setLeadType('new')}
                  className={cn("px-4 py-2 rounded-md text-sm font-medium transition-colors", leadType === 'new' ? "bg-white shadow-sm text-primary" : "text-text-muted-light")}
                >
                  New Lead
                </button>
              </div>

              {leadType === 'existing' ? (
                <div>
                  <label className="block text-sm font-medium text-text-main-light mb-2">Select Lead</label>
                  <select
                    value={selectedLeadId}
                    onChange={(e) => setSelectedLeadId(e.target.value)}
                    className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">-- Select a lead --</option>
                    {leads.map(lead => (
                      <option key={lead.id} value={lead.id}>{lead.name} ({lead.email})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text-main-light mb-2">Guest Name</label>
                    <input
                      type="text"
                      value={formData.guestName}
                      onChange={(e) => setFormData({...formData, guestName: e.target.value})}
                      className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-text-main-light mb-2">Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="john@example.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-main-light mb-2">Phone</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="+1 234 567 890"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-main-light mb-2">Apartment</label>
                  <select
                    value={formData.apartment}
                    onChange={(e) => setFormData({...formData, apartment: e.target.value})}
                    className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="A">Apartment A</option>
                    <option value="B">Apartment B</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-main-light mb-2">Rooms</label>
                  <select
                    value={formData.rooms}
                    onChange={(e) => setFormData({...formData, rooms: e.target.value})}
                    className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="1">1 Bedroom</option>
                    <option value="2">2 Bedrooms</option>
                    <option value="3">3 Bedrooms (Full)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-main-light mb-2">Check-in Date</label>
                  <input
                    type="date"
                    value={formData.checkIn}
                    onChange={(e) => setFormData({...formData, checkIn: e.target.value})}
                    className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-main-light mb-2">Check-out Date</label>
                  <input
                    type="date"
                    value={formData.checkOut}
                    onChange={(e) => setFormData({...formData, checkOut: e.target.value})}
                    className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-main-light mb-2">Duration (Days)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value) || 1})}
                    className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-main-light mb-2">Price per Day ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.pricePerDay}
                    onChange={(e) => setFormData({...formData, pricePerDay: parseFloat(e.target.value) || 0})}
                    className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-main-light mb-2">Discount Amount ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.discount}
                    onChange={(e) => setFormData({...formData, discount: parseFloat(e.target.value) || 0})}
                    className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-main-light mb-2">VAT Rate (%)</label>
                  <select
                    value={formData.vatRate}
                    onChange={(e) => setFormData({...formData, vatRate: parseFloat(e.target.value) || 0})}
                    className="w-full bg-bg-light border border-border-light rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="0">No VAT (0%)</option>
                    <option value="5">5%</option>
                    <option value="10">10%</option>
                    <option value="20">20%</option>
                  </select>
                </div>
              </div>

              <div className="bg-bg-light p-4 rounded-xl space-y-3">
                <h3 className="font-medium text-text-main-light border-b border-border-light pb-2">Invoice Summary</h3>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted-light">Subtotal ({formData.duration} days @ ${formData.pricePerDay}/day)</span>
                  <span className="font-medium text-text-main-light">${subtotal.toFixed(2)}</span>
                </div>
                {formData.discount > 0 && (
                  <div className="flex justify-between text-sm text-red-500">
                    <span>Discount</span>
                    <span>-${formData.discount.toFixed(2)}</span>
                  </div>
                )}
                {formData.vatRate > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted-light">VAT ({formData.vatRate}%)</span>
                    <span className="font-medium text-text-main-light">${vatAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-text-main-light border-t border-border-light pt-2">
                  <span>Total Amount</span>
                  <span>${totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-text-main-light">Invoice Created!</h3>
              <p className="text-text-muted-light mt-2 max-w-sm">
                The invoice for {formData.guestName} has been successfully generated and added to your records.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {step < 4 && (
          <div className="p-6 border-t border-border-light flex justify-between bg-bg-light/50">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className="px-6 py-2 border border-border-light rounded-lg text-sm font-medium hover:bg-surface-light disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            {step < 3 ? (
              <button
                onClick={handleNext}
                disabled={(leadType === 'existing' && !selectedLeadId) || (leadType === 'new' && !formData.guestName)}
                className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Generate Invoice
              </button>
            )}
          </div>
        )}
        {step === 4 && (
          <div className="p-6 border-t border-border-light flex justify-center bg-bg-light/50">
            <button
              onClick={resetAndClose}
              className="px-8 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
