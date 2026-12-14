'use client';

import ClosingCTA from '@/components/home/ClosingCTA';
import HeroSection from '@/components/home/HeroSection';
import PrinciplesSection from '@/components/home/PrinciplesSection';
import ProofSection from '@/components/home/ProofSection';
import TechStackSection from '@/components/home/TechStackSection';
import WhySection from '@/components/home/WhySection';
import WorkSection from '@/components/home/WorkSection';

export default function WelcomeOutput() {
  return (
    <div
      data-prevent-terminal-focus
      className="flex w-full flex-col gap-(--lsd-spacing-section)"
    >
      <HeroSection />
      <WorkSection />
      <PrinciplesSection />
      <WhySection />
      <TechStackSection />
      <ProofSection />
      <ClosingCTA />
    </div>
  );
}
