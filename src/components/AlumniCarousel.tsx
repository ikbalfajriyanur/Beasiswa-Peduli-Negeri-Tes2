import { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ALUMNI } from '../data';

export default function AlumniCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? ALUMNI.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === ALUMNI.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="bg-[#10377E] text-white py-20 overflow-hidden" id="kisah-alumni-section">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className="text-sm font-bold tracking-wider text-[#FDB72B] uppercase">Kisah Alumni</span>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight mt-2">
              Inspirasi dari mereka yang telah bertransformasi
            </h2>
          </div>
          <div className="flex space-x-3 mt-6 md:mt-0">
            <button
              onClick={handlePrev}
              id="carousel-prev"
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={handleNext}
              id="carousel-next"
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="relative min-h-[300px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-white/5 border border-white/10 rounded-3xl p-8 md:p-12"
              id={`alumni-slide-${activeIndex}`}
            >
              {/* Image Column */}
              <div className="md:col-span-4 flex justify-center">
                <div className="relative">
                  <div className="absolute inset-0 rounded-2xl bg-[#FDB72B] rotate-3 scale-102 -z-10"></div>
                  <img
                    src={ALUMNI[activeIndex].image}
                    alt={ALUMNI[activeIndex].name}
                    className="h-48 w-48 rounded-2xl object-cover shadow-lg border-4 border-white"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-4 -right-4 bg-[#FDB72B] text-[#10377E] p-3 rounded-xl shadow-md">
                    <Quote className="h-6 w-6 fill-current" />
                  </div>
                </div>
              </div>

              {/* Text Column */}
              <div className="md:col-span-8 space-y-6">
                <p className="text-lg md:text-xl italic leading-relaxed text-gray-100">
                  {ALUMNI[activeIndex].quote}
                </p>
                <div>
                  <h4 className="font-display text-xl font-bold text-white">
                    {ALUMNI[activeIndex].name}
                  </h4>
                  <p className="text-sm text-[#FDB72B] font-semibold mt-1">
                    {ALUMNI[activeIndex].role}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots Indicator */}
          <div className="flex justify-center space-x-2 mt-8">
            {ALUMNI.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveIndex(index)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  activeIndex === index ? 'w-8 bg-[#FDB72B]' : 'w-2.5 bg-white/20'
                }`}
                aria-label={`Slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
