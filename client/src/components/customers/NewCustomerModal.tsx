import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, MapPin, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';

interface NewCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: any) => Promise<void>;
  isSubmitting?: boolean;
}

const NewCustomerModal: React.FC<NewCustomerModalProps> = ({ isOpen, onClose, onCreate, isSubmitting }) => {
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'United Kingdom'
  });

  const validateStep = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (!form.name.trim()) e.name = 'Name is required';
      if (!form.email.trim()) e.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (validateStep(step)) setStep(2);
  };

  const prev = () => setStep(1);

  const handle = (k: keyof typeof form, v: string) => {
    setForm(prev => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors(prev => ({ ...prev, [k]: '' }));
  };

  const submit = async () => {
    if (!validateStep(1)) { setStep(1); return; }
    await onCreate(form);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        className="bg-card w-full sm:max-w-lg sm:rounded-xl sm:shadow-2xl border border-border max-h-[90vh] overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Add Customer</h2>
            <p className="text-sm text-muted-foreground">Step {step} of 2</p>
          </div>
          <button onClick={onClose} className="p-2 rounded hover:bg-muted">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-4">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                <div className="flex items-center mb-4 text-primary"><User className="w-4 h-4 mr-2"/> Client details</div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm mb-1 text-foreground">Name *</label>
                    <input className={`form-field ${errors.name ? 'form-field-error' : ''}`} value={form.name} onChange={e=>handle('name', e.target.value)} placeholder="Add client name" />
                    {errors.name && <p className="form-error">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm mb-1 text-foreground">Email *</label>
                    <input className={`form-field ${errors.email ? 'form-field-error' : ''}`} value={form.email} onChange={e=>handle('email', e.target.value)} placeholder="Add email" />
                    {errors.email && <p className="form-error">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-sm mb-1 text-foreground">Phone</label>
                    <input className="form-field" value={form.phone} onChange={e=>handle('phone', e.target.value)} placeholder="Add phone" />
                  </div>
                </div>
              </motion.div>
            )}
            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                <div className="flex items-center mb-4 text-primary"><MapPin className="w-4 h-4 mr-2"/> Company address</div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm mb-1 text-foreground">Address line 1</label>
                    <input className="form-field" value={form.address_line1} onChange={e=>handle('address_line1', e.target.value)} placeholder="Add address" />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 text-foreground">Address line 2</label>
                    <input className="form-field" value={form.address_line2} onChange={e=>handle('address_line2', e.target.value)} placeholder="Add address line 2" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm mb-1 text-foreground">City</label>
                      <input className="form-field" value={form.city} onChange={e=>handle('city', e.target.value)} placeholder="Add city" />
                    </div>
                    <div>
                      <label className="block text-sm mb-1 text-foreground">State/Area</label>
                      <input className="form-field" value={form.state} onChange={e=>handle('state', e.target.value)} placeholder="Add area/state" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm mb-1 text-foreground">Postcode</label>
                      <input className="form-field" value={form.postal_code} onChange={e=>handle('postal_code', e.target.value)} placeholder="Add postcode" />
                    </div>
                    <div>
                      <label className="block text-sm mb-1 text-foreground">Country</label>
                      <input className="form-field" value={form.country} onChange={e=>handle('country', e.target.value)} placeholder="Add country" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted">
          <button onClick={onClose} className="px-4 py-2 text-muted-foreground hover:text-foreground">Cancel</button>
          <div className="space-x-2">
            {step === 2 && (
              <button onClick={prev} className="btn px-4 py-2"><ArrowLeft className="w-4 h-4 mr-2 inline"/>Back</button>
            )}
            {step === 1 ? (
              <button onClick={next} className="btn btn-primary px-5 py-2"><ArrowRight className="w-4 h-4 mr-2 inline"/>Next</button>
            ) : (
              <button disabled={isSubmitting} onClick={submit} className="btn btn-primary px-5 py-2 disabled:opacity-50 disabled:cursor-not-allowed">
                {isSubmitting ? 'Creating...' : (<><CheckCircle className="w-4 h-4 mr-2 inline"/>Create</>)}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default NewCustomerModal;


