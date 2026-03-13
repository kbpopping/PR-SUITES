import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { useBookingModal } from '../contexts/BookingContext';
import { useLeads } from '../contexts/LeadsContext';
import { useInvoices } from '../contexts/InvoicesContext';
import { useNavigate } from 'react-router-dom';

const steps = [
  { id: 1, name: 'Property' },
  { id: 2, name: 'Dates' },
  { id: 3, name: 'Guest Info' },
  { id: 4, name: 'Summary' }
];

export function NewBookingModal() {
  const { isModalOpen, closeModal } = useBookingModal();
  const { addLead } = useLeads();
  const { addInvoice } = useInvoices();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  
  // Form State
  const [bookingType, setBookingType] = useState('booking');
  const [apartment, setApartment] = useState('A');
  const [rooms, setRooms] = useState('1');
  const [duration, setDuration] = useState(1);
  
  const [startDate, setStartDate] = useState<number | null>(null);
  const [calendarError, setCalendarError] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 2, 1)); // March 2026

  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [guestsCount, setGuestsCount] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [paymentType, setPaymentType] = useState('full');
  const [pricePerDay, setPricePerDay] = useState('');
  const [depositReceived, setDepositReceived] = useState('');

  // Animation state for success modal
  const [animateCheck, setAnimateCheck] = useState(true);

  useEffect(() => {
    if (step === 5) {
      const interval = setInterval(() => {
        setAnimateCheck(false);
        setTimeout(() => setAnimateCheck(true), 100);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [step]);

  if (!isModalOpen) return null;

  // Mock booked/reserved dates for March 2026
  const bookedDates = [5, 6, 7, 20, 21];
  const reservedDates = [12, 13, 14, 25];

  const totalAmountNum = parseFloat(pricePerDay || '0') * duration;
  const totalAmount = totalAmountNum.toString();
  const finalDepositNum = paymentType === 'full' ? totalAmountNum : parseFloat(depositReceived || '0');
  const finalDeposit = finalDepositNum.toString();
  const balanceNum = totalAmountNum - finalDepositNum;
  const balance = balanceNum.toString();

  const handleNext = async () => {
    if (step === 4) {
      const leadData = {
        name: guestName || 'Unknown Guest',
        phone: phone || 'N/A',
        email: email || 'N/A',
        guestsCount: guestsCount || '1',
        emergencyContactName: emergencyContactName || 'N/A',
        emergencyContactPhone: emergencyContactPhone || 'N/A',
        bookingType,
        apartment,
        rooms,
        duration,
        startDate,
        endDate: startDate ? startDate + duration : null,
        paymentMethod,
        paymentType,
        pricePerDay: pricePerDay || '0',
        totalAmount,
        depositReceived: finalDeposit
      };
      
      const leadId = await addLead(leadData);
      
      // Create invoice
      await addInvoice({
        leadId,
        guestName: guestName || 'Unknown Guest',
        email: email || 'N/A',
        phone: phone || 'N/A',
        apartment,
        rooms,
        checkIn: startDate ? `March ${startDate}, 2026` : 'N/A',
        checkOut: startDate ? `March ${startDate + duration}, 2026` : 'N/A',
        duration,
        pricePerDay: parseFloat(pricePerDay || '0'),
        subtotal: totalAmountNum,
        discount: 0,
        vatRate: 0,
        vatAmount: 0,
        totalAmount: totalAmountNum,
        amountPaid: finalDepositNum,
        balanceDue: balanceNum,
        status: 'Pending'
      });

      // Send email notification
      try {
        await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: email,
            subject: 'Booking Confirmation',
            text: `Dear ${guestName},\n\nYour booking for Apartment ${apartment} has been confirmed.\nCheck-in: March ${startDate}, 2026\nCheck-out: March ${startDate + duration}, 2026\nTotal Amount: $${totalAmount}\nAmount Paid: $${finalDeposit}\nBalance Due: $${balance}\n\nThank you for choosing us!`
          })
        });
      } catch (error) {
        console.error('Failed to send email:', error);
      }

      setStep(5);
    } else if (step < 5) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleClose = () => {
    closeModal();
    setTimeout(() => {
      setStep(1);
      setStartDate(null);
      setDuration(1);
      setGuestName('');
      setPhone('');
      setEmail('');
      setGuestsCount('');
      setEmergencyContactName('');
      setEmergencyContactPhone('');
      setPaymentType('full');
      setPricePerDay('');
      setDepositReceived('');
    }, 300);
  };

  const renderCalendar = () => {
    const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
    const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
    
    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10"></div>);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      const isBooked = bookedDates.includes(i);
      const isReserved = reservedDates.includes(i);
      const isAvailable = !isBooked && !isReserved;
      const isSelected = startDate !== null && i >= startDate && i < startDate + duration;
      const isStart = startDate === i;
      const isEnd = startDate !== null && i === startDate + duration - 1;
      
      let bgColor = 'bg-white';
      let textColor = 'text-text-main-light';
      let cursor = 'cursor-pointer hover:border-primary';
      
      if (isBooked) {
        bgColor = 'bg-[#106aa7]';
        textColor = 'text-white';
        cursor = 'cursor-not-allowed opacity-70';
      } else if (isReserved) {
        bgColor = 'bg-[#ff914d]';
        textColor = 'text-white';
        cursor = 'cursor-not-allowed opacity-70';
      } else if (isSelected) {
        bgColor = 'bg-primary';
        textColor = 'text-white';
      }

      days.push(
        <div 
          key={i} 
          onClick={() => {
            if (isAvailable) {
              let canBook = true;
              for(let j = i; j < i + duration; j++) {
                if (bookedDates.includes(j) || reservedDates.includes(j)) {
                  canBook = false;
                  break;
                }
              }
              if (canBook) {
                setStartDate(i);
                setCalendarError('');
              } else {
                setCalendarError("Selected range includes unavailable dates.");
              }
            }
          }}
          className={cn(
            "h-10 border border-border-light flex items-center justify-center text-sm font-medium transition-colors",
            bgColor, textColor, cursor,
            isStart ? "rounded-l-lg" : "",
            isEnd ? "rounded-r-lg" : "",
            !isStart && !isEnd ? "" : "",
            !isSelected ? "rounded-lg" : "",
            isStart && isEnd ? "rounded-lg" : ""
          )}
        >
          {i}
        </div>
      );
    }
    
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-text-main-light">
            {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h4>
          <div className="flex gap-2">
            <button className="p-1 rounded hover:bg-bg-light" onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}>
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button className="p-1 rounded hover:bg-bg-light" onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-2 text-center mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
            <div key={d} className="text-xs font-medium text-text-muted-light">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-2 gap-x-0">
          {days}
        </div>
        <div className="flex items-center gap-4 mt-6 text-sm">
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-white border border-border-light"></div> Available</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#106aa7]"></div> Booked</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#ff914d]"></div> Reserved</div>
        </div>
        {calendarError && (
          <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
            {calendarError}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-light rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {step < 5 && (
          <div className="p-6 border-b border-border-light flex items-center justify-between shrink-0">
            <h2 className="text-xl font-bold text-text-main-light">New Booking</h2>
            <button onClick={handleClose} className="p-2 text-text-muted-light hover:bg-bg-light rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {step < 5 && (
            <div className="flex items-center justify-between mb-8 relative">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-px bg-border-light -z-10"></div>
              <div className="absolute left-0 top-1/2 -translate-y-1/2 h-px bg-primary -z-10 transition-all duration-300" style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}></div>
              
              {steps.map((s) => (
                <div key={s.id} className="flex flex-col items-center gap-2 bg-surface-light px-2">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors",
                    step >= s.id ? "bg-primary text-white" : "bg-bg-light border border-border-light text-text-muted-light"
                  )}>
                    {step > s.id ? <CheckCircle2 className="w-5 h-5" /> : s.id}
                  </div>
                  <span className={cn(
                    "text-xs font-medium",
                    step >= s.id ? "text-primary" : "text-text-muted-light"
                  )}>{s.name}</span>
                </div>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="space-y-3">
                <label className="text-sm font-semibold text-text-main-light">Booking Type</label>
                <div className="grid grid-cols-2 gap-4">
                  {['booking', 'reservation'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setBookingType(type)}
                      className={cn(
                        "p-3 border rounded-lg text-sm font-medium capitalize transition-all",
                        bookingType === type ? "border-primary bg-primary/5 text-primary" : "border-border-light text-text-muted-light hover:border-primary/50"
                      )}
                    >
                      Full {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-text-main-light">Select Apartment</label>
                <div className="grid grid-cols-2 gap-4">
                  {['A', 'B'].map((apt) => (
                    <button
                      key={apt}
                      onClick={() => setApartment(apt)}
                      className={cn(
                        "p-3 border rounded-lg text-sm font-medium transition-all",
                        apartment === apt ? "border-primary bg-primary/5 text-primary" : "border-border-light text-text-muted-light hover:border-primary/50"
                      )}
                    >
                      Apartment {apt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-text-main-light">Number of Rooms</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { id: '1', label: '1-Bedroom' },
                    { id: '2', label: '2-Bedrooms' },
                    { id: '3', label: '3-Bedrooms (Full)' }
                  ].map((room) => (
                    <button
                      key={room.id}
                      onClick={() => setRooms(room.id)}
                      className={cn(
                        "p-3 border rounded-lg text-sm font-medium transition-all",
                        rooms === room.id ? "border-primary bg-primary/5 text-primary" : "border-border-light text-text-muted-light hover:border-primary/50"
                      )}
                    >
                      {room.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-text-main-light">Stay Duration</label>
                  <span className="text-sm font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">{duration} {duration === 1 ? 'Day' : 'Days'}</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="30" 
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full h-2 bg-border-light rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-xs text-text-muted-light font-medium">
                  <span>1 Day</span>
                  <span>30 Days</span>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <h3 className="text-lg font-semibold text-text-main-light">Select Start Date</h3>
              <p className="text-sm text-text-muted-light">Select the check-in date for your {duration}-day stay.</p>
              {renderCalendar()}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text-main-light">Guest Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-text-main-light">Full Name</label>
                    <input 
                      type="text" 
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" 
                      placeholder="John Doe" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-text-main-light">Phone</label>
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" 
                      placeholder="+1 (555) 000-0000" 
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-sm font-medium text-text-main-light">Email</label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" 
                      placeholder="john@example.com" 
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-sm font-medium text-text-main-light">Number of Guests</label>
                    <input 
                      type="number" 
                      min="1" 
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" 
                      placeholder="2" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-text-main-light">Emergency Contact Name</label>
                    <input 
                      type="text" 
                      value={emergencyContactName}
                      onChange={(e) => setEmergencyContactName(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" 
                      placeholder="Jane Doe" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-text-main-light">Emergency Contact Phone</label>
                    <input 
                      type="tel" 
                      value={emergencyContactPhone}
                      onChange={(e) => setEmergencyContactPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" 
                      placeholder="+1 (555) 111-1111" 
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-border-light">
                <h3 className="text-lg font-semibold text-text-main-light">Payment Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-text-main-light">Payment Type</label>
                    <select 
                      value={paymentType}
                      onChange={(e) => setPaymentType(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="full">Full Booking/Reservation Payment</option>
                      <option value="initial">Initial Payment (Deposit)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-text-main-light">Payment Method</label>
                    <select 
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option>Card</option>
                      <option>Transfer</option>
                      <option>Cash</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-text-main-light">Price per Day</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted-light">$</span>
                      <input 
                        type="number" 
                        value={pricePerDay}
                        onChange={(e) => setPricePerDay(e.target.value)}
                        className="w-full pl-7 pr-3 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" 
                        placeholder="0.00" 
                      />
                    </div>
                  </div>
                  {paymentType === 'initial' && (
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-text-main-light">Deposit Received</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted-light">$</span>
                        <input 
                          type="number" 
                          value={depositReceived}
                          onChange={(e) => setDepositReceived(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" 
                          placeholder="0.00" 
                        />
                      </div>
                    </div>
                  )}
                  <div className="sm:col-span-2 bg-bg-light p-4 rounded-lg border border-border-light mt-2">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-text-muted-light">Total Amount ({duration} days):</span>
                      <span className="font-bold text-text-main-light">${totalAmount}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-muted-light">Deposit Received:</span>
                      <span className="font-bold text-green-600">${finalDeposit}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <h3 className="text-lg font-semibold text-text-main-light">Review Summary</h3>
              <div className="bg-bg-light rounded-xl p-6 border border-border-light space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-text-main-light mb-3 uppercase tracking-wider">Guest Information</h4>
                  <div className="grid grid-cols-2 gap-y-3 text-sm">
                    <div className="text-text-muted-light">Name:</div>
                    <div className="font-medium text-text-main-light text-right">{guestName || 'N/A'}</div>
                    <div className="text-text-muted-light">Phone:</div>
                    <div className="font-medium text-text-main-light text-right">{phone || 'N/A'}</div>
                    <div className="text-text-muted-light">Email:</div>
                    <div className="font-medium text-text-main-light text-right">{email || 'N/A'}</div>
                    <div className="text-text-muted-light">Guests:</div>
                    <div className="font-medium text-text-main-light text-right">{guestsCount || '1'}</div>
                  </div>
                </div>
                <div className="h-px bg-border-light w-full"></div>
                <div>
                  <h4 className="text-sm font-bold text-text-main-light mb-3 uppercase tracking-wider">Booking Details</h4>
                  <div className="grid grid-cols-2 gap-y-3 text-sm">
                    <div className="text-text-muted-light">Type:</div>
                    <div className="font-medium text-text-main-light text-right capitalize">{bookingType}</div>
                    <div className="text-text-muted-light">Apartment:</div>
                    <div className="font-medium text-text-main-light text-right">{apartment} ({rooms} rooms)</div>
                    <div className="text-text-muted-light">Check-in:</div>
                    <div className="font-medium text-text-main-light text-right">{startDate ? `March ${startDate}, 2026` : 'N/A'}</div>
                    <div className="text-text-muted-light">Check-out:</div>
                    <div className="font-medium text-text-main-light text-right">{startDate ? `March ${startDate + duration}, 2026` : 'N/A'}</div>
                    <div className="text-text-muted-light">Duration:</div>
                    <div className="font-medium text-text-main-light text-right">{duration} days</div>
                  </div>
                </div>
                <div className="h-px bg-border-light w-full"></div>
                <div>
                  <h4 className="text-sm font-bold text-text-main-light mb-3 uppercase tracking-wider">Payment Details</h4>
                  <div className="grid grid-cols-2 gap-y-3 text-sm">
                    <div className="text-text-muted-light">Method:</div>
                    <div className="font-medium text-text-main-light text-right">{paymentMethod}</div>
                    <div className="text-text-muted-light">Type:</div>
                    <div className="font-medium text-text-main-light text-right">{paymentType === 'full' ? 'Full Payment' : 'Initial Payment'}</div>
                    <div className="text-text-muted-light">Total Amount:</div>
                    <div className="font-bold text-text-main-light text-right">${totalAmount}</div>
                    <div className="text-text-muted-light">Deposit Received:</div>
                    <div className="font-bold text-green-600 text-right">${finalDeposit}</div>
                    {paymentType === 'initial' && (
                      <>
                        <div className="text-text-muted-light">Balance Due:</div>
                        <div className="font-bold text-red-600 text-right">${balance}</div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="py-8 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-300 print-section">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
                {animateCheck && (
                  <CheckCircle2 className="w-12 h-12 text-green-600 animate-in fade-in zoom-in duration-500" />
                )}
              </div>
              <h2 className="text-2xl font-bold text-text-main-light mb-2">Booking Confirmed!</h2>
              
              <div className="bg-bg-light rounded-xl p-6 border border-border-light w-full max-w-md mt-6 mb-8 text-left space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted-light">Guest Name:</span>
                  <span className="font-medium text-text-main-light">{guestName || 'Unknown Guest'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted-light">Apartment:</span>
                  <span className="font-medium text-text-main-light">Apt {apartment}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted-light">Duration:</span>
                  <span className="font-medium text-text-main-light">{duration} Days</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted-light">Check-in:</span>
                  <span className="font-medium text-text-main-light">{startDate ? `Mar ${startDate}, 2026` : 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted-light">Check-out:</span>
                  <span className="font-medium text-text-main-light">{startDate ? `Mar ${startDate + duration}, 2026` : 'N/A'}</span>
                </div>
              </div>

              <div className="flex gap-4 w-full max-w-md print:hidden">
                <button 
                  onClick={() => {
                    window.print();
                  }}
                  className="flex-1 px-6 py-3 bg-white border border-border-light text-text-main-light rounded-lg font-medium hover:bg-bg-light hover:-translate-y-1 transition-all duration-200"
                >
                  Print Invoice
                </button>
                <button 
                  onClick={() => {
                    handleClose();
                    navigate('/invoices');
                  }}
                  className="flex-1 px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 hover:-translate-y-1 transition-all duration-200 shadow-lg shadow-primary/20"
                >
                  Go to Invoices
                </button>
              </div>
            </div>
          )}
        </div>

        {step < 5 && (
          <div className="p-6 border-t border-border-light flex items-center justify-between shrink-0 bg-bg-light/50">
            <button 
              onClick={step === 1 ? handleClose : handleBack}
              className="px-4 py-2 text-sm font-medium text-text-muted-light hover:text-text-main-light transition-colors"
            >
              {step === 1 ? 'Cancel' : 'Back'}
            </button>
            <button 
              onClick={handleNext}
              disabled={step === 2 && !startDate}
              className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {step === 4 ? 'Confirm Booking' : 'Next Step'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
