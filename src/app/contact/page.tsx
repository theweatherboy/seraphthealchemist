"use client";

import Link from 'next/link';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, ArrowRight, CalendarDays, Flower2, Mail } from 'lucide-react';
import { useScrollNavigation } from '@/hooks/useScrollNavigation';
import SceneBackdrop from '@/components/visual/SceneBackdrop';

const SITE_SEQUENCE = ['/', '/grimoire', '/services', '/forge', '/support', '/legal', '/contact'];

export default function ContactPage() {
  useScrollNavigation(6, SITE_SEQUENCE);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    intent: 'reading',
    message: '',
  });

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 md:px-12 flex flex-col items-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="contact-layout w-full text-center"
      >
        <header className="folio-opening">
        <p className="eyebrow">Connect / Book / Inquire</p>
        <h1 className="font-arcane text-5xl md:text-7xl text-seraphic-gold mb-6 drop-shadow-[0_0_15px_rgba(212,175,55,0.5)]">
          Begin Your Journey
        </h1>
        <p className="font-celestial text-xl text-muted mb-12">
          Reach out to start a session, collaborate, or simply ask a question.
        </p>
        </header>

        <nav className="contact-intents" aria-label="How can I help?">
          <a href="#book-service"><Flower2 aria-hidden="true" />Book a service</a>
          <a href="#send-message" onClick={() => setFormData(current => ({ ...current, intent: 'question' }))}><Mail aria-hidden="true" />General inquiry</a>
          <a href="#send-message" onClick={() => setFormData(current => ({ ...current, intent: 'collaborate' }))}><Send aria-hidden="true" />Collaborate</a>
        </nav>
        <div className="contact-columns">
        <section data-solar-card className="contact-booking" id="book-service">
          <Flower2 size={54} strokeWidth={.8} />
          <h2>Book a service</h2><p>Find a reading, healing session, or guided journey that meets you where you are.</p>
          <div className="booking-steps"><p><span>01</span>Explore the offerings</p><p><span>02</span>Choose your session</p><p><span>03</span>Request your preferred date and time</p></div>
          <Link href="/services" className="lavender-button">Choose a service <ArrowRight size={18} /></Link>
          <Link href="/account" prefetch={false} className="contact-account"><CalendarDays size={16} />Manage your existing bookings</Link>
        </section>
        <section data-solar-card className="contact-glass-stage" id="send-message" aria-label="Contact Seraph">
        <SceneBackdrop scene="vision" className="contact-silk" label="contact silk" speed={.15} controlClassName="contact-silk-control" />
        <form action="https://formsubmit.co/seraphthealchemist@gmail.com" method="POST" className="contact-glass parchment-panel text-left space-y-6">
          <h2>Send a message</h2>
          <input type="hidden" name="_subject" value="New inquiry — Seraph, The Alchemist" />
          <input type="hidden" name="_template" value="table" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="name" className="font-arcane text-seraphic-gold text-sm uppercase tracking-widest">Your Name</label>
              <input
                id="name" name="name" autoComplete="name" type="text"
                required
                className="bg-void-purple/30 border border-seraphic-gold/30 p-3 rounded-xl text-moon-ivory focus:border-seraphic-gold focus:outline-none transition-colors"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="font-arcane text-seraphic-gold text-sm uppercase tracking-widest">Your Email</label>
              <input
                id="email" name="email" autoComplete="email" type="email"
                required
                className="bg-void-purple/30 border border-seraphic-gold/30 p-3 rounded-xl text-moon-ivory focus:border-seraphic-gold focus:outline-none transition-colors"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="intent" className="font-arcane text-seraphic-gold text-sm uppercase tracking-widest">Your Intent</label>
            <select id="intent" name="intent"
              className="bg-void-purple/30 border border-seraphic-gold/30 p-3 rounded-xl text-moon-ivory focus:border-seraphic-gold focus:outline-none transition-colors appearance-none"
              value={formData.intent}
              onChange={(e) => setFormData({ ...formData, intent: e.target.value })}
            >
              <option value="reading">I want a reading</option>
              <option value="healing">I&apos;m interested in healing</option>
              <option value="collaborate">I want to collaborate</option>
              <option value="question">I have a question</option>
              <option value="work">I want to work with you</option>
              <option value="other">Something else</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="message" className="font-arcane text-seraphic-gold text-sm uppercase tracking-widest">Your Message</label>
            <textarea id="message" name="message"
              required
              rows={5}
              className="bg-void-purple/30 border border-seraphic-gold/30 p-3 rounded-xl text-moon-ivory focus:border-seraphic-gold focus:outline-none transition-colors"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-seraphic-gold text-obsidian font-arcane text-xl rounded-xl hover:bg-moon-ivory transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(212,175,55,0.3)]"
          >
            <Send size={20} />
            <span>Send message</span>
          </button>
        <p className="text-sm text-muted">Your message is processed by FormSubmit and sent to Seraph. Read our <Link className="underline" href="/privacy-policy">Privacy Policy</Link>. You can also email <a className="underline" href="mailto:seraphthealchemist@gmail.com">seraphthealchemist@gmail.com</a>.</p>
        </form>
        </section>
        </div>
      </motion.div>
    </div>
  );
}
