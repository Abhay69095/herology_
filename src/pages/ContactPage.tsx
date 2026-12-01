import React, { useState } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { validateContactForm, type ContactFormInput } from '../utils/catalog';
import { useStore } from '../context/StoreContext';
import { GoogleChatConcierge } from '../components/GoogleChatConcierge';

export function ContactPage() {
  const { showToast } = useStore();
  const [form, setForm] = useState<ContactFormInput>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSubmitted(true);
    showToast('Your inquiry has been received by our Mumbai salon.', 'success');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#1E1918]/10 pb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
          Salon &amp; Appointments
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#1E1918] sm:text-5xl">
          Contact HOROLOGY
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[#5C524E]">
          Arrange a private salon viewing, request bespoke strap sizing, or consult directly with our client advisors.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Salon Info */}
        <div className="space-y-6 lg:col-span-5">
          <div className="border border-[#1E1918]/12 bg-[#FFF0DC]/50 p-7">
            <h2 className="font-serif text-2xl font-medium text-[#1E1918]">
              Kala Ghoda Flagship Salon
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-[#1E1918]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#790B13]" />
                <span>{BRAND_CONFIG.boutiqueAddress}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#790B13]" />
                <span className="tabular-nums">{BRAND_CONFIG.supportPhone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#790B13]" />
                <span>{BRAND_CONFIG.supportEmail}</span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#790B13]" />
                <span>{BRAND_CONFIG.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="border border-[#790B13]/25 bg-[#FFF0DC] p-8">
              <h2 className="font-serif text-3xl text-[#1E1918]">Inquiry Received</h2>
              <p className="mt-2 text-sm text-[#5C524E]">
                Thank you, {form.name}. A HOROLOGY salon advisor will respond to{' '}
                <strong className="text-[#1E1918]">{form.email}</strong> within one business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: '', email: '', subject: '', message: '' });
                }}
                className="mt-6 bg-[#790B13] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5 border border-[#1E1918]/12 bg-[#FFF9F0] p-6 sm:p-8"
            >
              <h2 className="font-serif text-2xl font-medium text-[#1E1918]">
                Direct Salon Message
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold tracking-wider text-[#1E1918] uppercase">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                  />
                  {errors.name && <p className="mt-1 text-xs text-[#790B13]">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold tracking-wider text-[#1E1918] uppercase">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#790B13]">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold tracking-wider text-[#1E1918] uppercase">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Private viewing, allocation inquiry, or servicing"
                  className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                />
                {errors.subject && <p className="mt-1 text-xs text-[#790B13]">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold tracking-wider text-[#1E1918] uppercase">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                />
                {errors.message && <p className="mt-1 text-xs text-[#790B13]">{errors.message}</p>}
              </div>

              <button
                type="submit"
                className="bg-[#790B13] px-7 py-3 text-xs font-semibold tracking-[0.16em] text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
              >
                Send Inquiry
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Live Google Chat Boutique Concierge */}
      <div className="mt-14">
        <GoogleChatConcierge />
      </div>
    </div>
  );
}
