import React from 'react';
import { X, ShieldAlert, Gavel, Skull } from 'lucide-react';

const RulesModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-[var(--card)] w-full max-w-[400px] h-[80vh] rounded-[3rem] shadow-2xl border border-indigo-50/10 flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-indigo-50/5 flex justify-between items-center bg-indigo-50/30 dark:bg-white/5">
          <div className="flex items-center gap-2 text-[var(--accent)]">
            <ShieldAlert size={20} />
            <span className="font-black uppercase tracking-tighter italic">Rules of Engagement</span>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide text-sm leading-relaxed">
          <section>
            <div className="flex items-center gap-2 mb-2 text-red-500 font-bold uppercase text-[10px]">
              <Skull size={14} /> Section 1: Waiver of Feelings
            </div>
            <p className="opacity-70">
              By entering RoastMoi, you acknowledge that you are entering a high-intensity verbal combat zone. You explicitly waive any right to claim "emotional damage," "hurt feelings," or "bruised egos." If you cannot handle being told your outfit looks like a recycled trash bag, leave now.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-2 text-[var(--accent)] font-bold uppercase text-[10px]">
              <Gavel size={14} /> Section 2: Content Ownership
            </div>
            <p className="opacity-70">
              Any image uploaded becomes fodder for the RoastBot. You grant RoastMoi a non-exclusive, royalty-free, worldwide license to mock, analyze, and display your face for the entertainment of the masses.
            </p>
          </section>

          <section>
            <div className="font-bold uppercase text-[10px] mb-2 opacity-50 underline">Section 3: Forbidden Acts</div>
            <ul className="list-disc pl-4 space-y-2 opacity-70">
              <li>No actual hate speech (racism, sexism, etc.). We roast style, not identity.</li>
              <li>No illegal content. If it's a crime in the real world, it's a ban here.</li>
              <li>No "Softie" behavior. Reporting a roast because it was "too mean" will result in a permanent clown badge on your profile.</li>
            </ul>
          </section>

          <section>
            <div className="font-bold uppercase text-[10px] mb-2 opacity-50 underline">Section 4: Privacy & Data</div>
            <p className="opacity-70">
              We collect your data to improve our insults. We don't sell your data to third parties, mostly because nobody wants to buy data from people who get roasted this hard.
            </p>
          </section>

          <section>
            <div className="font-bold uppercase text-[10px] mb-2 opacity-50 underline">Section 5: Limitation of Liability</div>
            <p className="opacity-70 italic text-[12px]">
              ROASTMOI AND ITS DEVELOPERS ARE NOT RESPONSIBLE FOR ANY LOSS OF SOCIAL STANDING, BREAKUPS, OR EXISTENTIAL CRISES RESULTING FROM THE USE OF THIS APP.
            </p>
          </section>

          <div className="py-10 text-center">
            <p className="text-[10px] font-black opacity-20 uppercase tracking-[0.5em]">End of Document</p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-indigo-50/30 dark:bg-white/5 text-center">
          <button 
            onClick={onClose}
            className="w-full py-4 bg-[var(--accent)] text-white dark:text-black font-black rounded-2xl shadow-lg"
          >
            I UNDERSTAND THE RISKS
          </button>
        </div>
      </div>
    </div>
  );
};

export default RulesModal;