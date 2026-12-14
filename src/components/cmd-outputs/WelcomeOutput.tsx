'use client';

import CareerSection from '@/components/home/CareerSection';
import ClosingCTA from '@/components/home/ClosingCTA';
import HeroSection from '@/components/home/HeroSection';
import PrinciplesSection from '@/components/home/PrinciplesSection';
import ProofSection from '@/components/home/ProofSection';
import TechStackSection from '@/components/home/TechStackSection';

export default function WelcomeOutput() {
  return (
    <div
      data-prevent-terminal-focus
      className="flex w-full flex-col gap-(--lsd-spacing-section)"
    >
      <HeroSection />
      <CareerSection />
      <PrinciplesSection />
      <TechStackSection />
      <ProofSection />
      <ClosingCTA />
    </div>
  );
}
