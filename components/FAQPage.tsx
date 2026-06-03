import React, { useState } from 'react';
import { Icon } from './Icon';

const faqData = [
  {
    question: "How do I book?",
    answer: "The best way is to book online through our website. You can check availability and book straight away. Alternatively you can call us on 07806801905 or contact us through our Facebook page."
  },
  {
    question: "How much notice do I need to give for a booking?",
    answer: "You can book anytime. However, we get very busy so we recommend you book as early as possible to avoid disappointment."
  },
  {
    question: "What do the prices include?",
    answer: "All prices include local delivery, set up, dismantling and collection of the bouncy castle. A small delivery charge may be added for out of area deliveries."
  },
  {
    question: "When are your bouncy castles available?",
    answer: "Our castles are available 7 days a week all year round, including bank holidays."
  },
  {
    question: "How long do I get the equipment for?",
    answer: "We deliver between 7am and 12pm and collect from 5pm. Latest collection is 7pm. If you want it any later, an overnight charge will apply."
  },
  {
    question: "Do you hire overnight?",
    answer: "Yes, we offer overnight hire for an additional charge of £30."
  },
  {
    question: "What if I need to cancel?",
    answer: "All cancellations must be made at least 24 hours before the hire date."
  },
  {
    question: "What if it rains?",
    answer: "Most of our castles have built-in shower covers so can still be used in light rain. In the event of heavy rain or high winds, we offer a free cancellation service."
  },
  {
    question: "Can the bouncy castle be set up on a slope?",
    answer: "It is not safe to set up a bouncy castle on a slope. It must be a flat, level surface."
  },
  {
    question: "How much space is needed?",
    answer: "You will need to allow a minimum of 3 feet at the front and rear of the castle and 2 feet on either side. Please ensure the garden is clear of any sharp objects and animal mess."
  },
  {
    question: "What surfaces do you set up on?",
    answer: "We can only set up on real grass outdoors, and any hard surface indoors. We cannot set up on artificial grass, paving, concrete or tarmac outdoors for safety reasons."
  },
  {
    question: "Are you insured?",
    answer: "Yes, we have £5 million public liability insurance."
  },
  {
    question: "Is your equipment clean?",
    answer: "Yes, all of our castles are cleaned after every hire."
  }
];

const ICONS = {
    plus: "M12 4.5v15m7.5-7.5h-15",
    minus: "M7.5 12h9",
};

interface FaqItemProps {
  faq: { question: string; answer: string };
  isOpen: boolean;
  onClick: () => void;
}

const FaqItem: React.FC<FaqItemProps> = ({ faq, isOpen, onClick }) => {
  return (
    <div className="bg-white rounded-xl shadow-soft transition-shadow hover:shadow-medium">
      <button
        onClick={onClick}
        className="flex justify-between items-center w-full p-5 text-left"
        aria-expanded={isOpen}
      >
        <span className="text-lg font-bangers font-normal text-brand-dark-blue tracking-wide leading-tight">{faq.question}</span>
        <span className="flex-shrink-0 ml-4 p-2 bg-slate-100 rounded-full">
          <Icon path={isOpen ? ICONS.minus : ICONS.plus} className={`w-5 h-5 text-brand-pink transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </span>
      </button>
      <div
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 text-slate-600 leading-relaxed border-t pt-4">{faq.answer}</p>
        </div>
      </div>
    </div>
  );
};

export const FAQPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="bg-brand-background py-16 sm:py-24 animate-bounceIn">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="bubbly-hero-title text-4xl sm:text-5xl lg:text-6xl font-normal mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Have a question? We've got answers! If you can't find what you're looking for, feel free to contact us.
          </p>
        </div>
        <div className="max-w-3xl mx-auto space-y-4">
          {faqData.map((faq, index) => (
            <FaqItem
              key={index}
              faq={faq}
              isOpen={openIndex === index}
              onClick={() => handleToggle(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};