import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/tarot-readings', 'Tarot Readings for Love, Work & Life Choices',
  'Explore online tarot readings with Seraph. Learn how a card reading differs from a psychic reading, choose a question and ask about availability.');

export default function TarotReadingsPage() {
  return (
    <article className="max-w-3xl mx-auto px-6 pt-32 pb-24">
      <header className="folio-opening text-center mb-12">
        <p className="eyebrow">Intuitive spiritual guidance</p>
        <h1 className="font-arcane text-4xl md:text-6xl text-gold my-6">Tarot Readings</h1>
        <p className="font-celestial text-xl">What would you like to understand about a relationship, a career change or a decision you keep coming back to?</p>
      </header>
      <div className="parchment-panel font-celestial text-lg leading-relaxed space-y-6">
        <h2 className="font-arcane text-2xl text-gold">Tarot or a psychic reading?</h2>
        <p>In a tarot reading, you and the reader have an image to explore together. Imagine asking whether to take a new job and drawing the Two of Pentacles. The figure juggling two coins might prompt a practical question. Which responsibilities would you need to set down to make room for the new role?</p>
        <p>A psychic reading can begin directly with your question and the reader’s intuitive impressions. If you enjoy discussing symbols and noticing what stands out to you in a picture, ask for tarot when you reach out.</p>
        <h2 className="font-arcane text-2xl text-gold">How online tarot readings work</h2>
        <p>Seraph holds online sessions on Zoom. Choose a private spot where you can speak comfortably. Bring one question and a little context about the choice in front of you. If seeing the cards matters to you, ask about the camera setup before booking.</p>
        <p>Need a starting point? Try these <Link className="underline" href="/grimoire/questions-to-ask-tarot">nine tarot questions and a three-card spread</Link>.</p>
        <h2 className="font-arcane text-2xl text-gold">Request a tarot reading</h2>
        <p>Tell Seraph you’d like to work with tarot cards and share the topic you have in mind. Confirm the session length, price and availability before paying.</p>
        <div className="flex flex-wrap gap-6 items-center">
          <Link className="pearl-button inline-block px-6 py-3 rounded-full border border-gold/50" href="/contact">Ask about a tarot reading</Link>
          <Link className="underline" href="/services#seer">Compare intuitive readings</Link>
        </div>
      </div>
    </article>
  );
}
