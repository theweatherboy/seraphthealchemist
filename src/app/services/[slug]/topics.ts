import type { Service } from '@/data/services';

type Topic = {
  name: string;
  title: string;
  description: string;
  question: string;
  answer: string;
};

const topics = new Map<string, Topic>([
  ['psychic-reading', {
    name: 'Psychic Reading',
    title: 'Psychic Readings & Intuitive Guidance',
    description: 'Bring one question about love, work or a decision to an online psychic reading with Seraph. See the session length, price and how to prepare.',
    question: 'How accurate are psychic readings?',
    answer: 'No reader can guarantee a prediction. For an online psychic reading, bring a decision you can act on. For example, ask what you might be overlooking about a job offer, then compare the impressions you hear with what you know about the role.',
  }],
  ['mediumship', {
    name: 'Mediumship',
    title: 'Mediumship Readings',
    description: 'Explore online mediumship readings with Seraph. Learn how to prepare, what a session involves and why contact with a particular person can’t be promised.',
    question: 'Can I ask about a particular loved one?',
    answer: 'You can bring someone to mind, though a specific connection or message can’t be promised. For online mediumship readings, choose a private place where you can speak freely. You can ask for a pause or say when an impression doesn’t feel familiar.',
  }],
  ['mini-cord-cut', {
    name: 'Mini Cord Cut',
    title: 'Spiritual Cord Cutting | Mini Cord Cut',
    description: 'Explore spiritual cord cutting for a relationship or recurring pattern. Learn how to choose an intention and prepare for a Mini Cord Cut with Seraph.',
    question: 'What does cord cutting mean for a relationship?',
    answer: 'A cord cutting ritual can focus on one habit you want to release while keeping the relationship. For example, you might choose to let go of the urge to answer every message immediately. Afterward, try setting a time to check your phone.',
  }],
  ['seraphim-reiki', {
    name: 'Seraphim Reiki',
    title: 'Reiki Healing & Seraphim Reiki',
    description: 'Explore spiritual energy healing with Seraph. Learn about Seraphim Reiki, what to ask your Reiki practitioner and how to prepare for distance Reiki healing.',
    question: 'How do I prepare for distance Reiki healing?',
    answer: 'Ask your Seraphim Reiki practitioner how you’ll connect and when you’ll have time for questions. Choose a comfortable seat, silence notifications and tell Seraph if you prefer quiet or spoken guidance during your energy healing session.',
  }],
  ['mini-reading', {
    name: 'Mini Reading',
    title: 'Mini Reading for Intuitive Spiritual Guidance',
    description: 'Looking for intuitive spiritual guidance on one topic? See what to bring to a Mini Reading and how to turn a broad concern into a focused question.',
    question: 'What fits into a mini reading?',
    answer: 'Choose one situation. If you’re considering a move, you might ask what you would miss about your current home. If you’re changing careers, ask which part of your current work you want to carry forward.',
  }],
]);

export function serviceTopic(service: Service) {
  const topic = topics.get(service.slug);
  // A renamed catalog item may no longer describe the same offering.
  return topic?.name === service.title ? topic : undefined;
}
