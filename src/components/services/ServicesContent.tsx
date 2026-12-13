"use client";

import React from 'react';
import type { Service } from '@/data/services';
import ServiceCard from '@/components/services/ServiceCard';
import LivingTapestryCanvasV2 from '@/components/visual/LivingTapestryCanvasV2';
import styles from './services-background.module.css';

export default function ServicesContent({ services }: { services: Service[] }) {
  const categories = [
    { id: 'seer', label: 'THE SEER', desc: 'Tarot / Oracle / Intuitive Reading' },
    { id: 'healer', label: 'THE HEALER', desc: 'Reiki / Seraphic Healing / Energy Work' },
    { id: 'alchemist', label: 'THE ALCHEMIST', desc: 'Transformation / Shadow Work' },
    { id: 'oracle', label: 'THE ORACLE', desc: 'Spiritual Guidance / Divination' },
    { id: 'journey', label: 'THE JOURNEY', desc: 'Long-term spiritual guidance' },
  ];

  return (
    <div className={`relative pt-32 pb-20 px-4 w-full min-h-screen ${styles.page}`}>
      <h1 className="sr-only">Services</h1>
      <div className="relative z-10 max-w-7xl mx-auto">
        <div className={styles.offerings}>
          {/* Version 05 (ff48c9e), above the temple and below the service cards. */}
          <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true" data-services-strands="05">
            <LivingTapestryCanvasV2 />
          </div>
          <div className="relative z-10 space-y-32">
          {categories.map((cat) => {
            const categoryServices = services.filter(s => s.category === cat.id);
            if (categoryServices.length === 0) return null;

            return (
              <div id={cat.id} key={cat.id} className="relative scroll-mt-28">
                <div className={`text-center mb-12 ${styles.categoryHeading}`}>
                  <h2 className="font-arcane text-3xl md:text-5xl text-gold mb-2 tracking-wider">
                    {cat.label}
                  </h2>
                  <p className="font-celestial text-muted italic">
                    {cat.desc}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {categoryServices.map((service) => (
                    <ServiceCard key={service.slug} service={service} />
                  ))}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
}
