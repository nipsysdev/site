import WelcomeOutput from '@/components/cmd-outputs/WelcomeOutput';
import CareerFullText from '@/components/home/CareerFullText';
import StaticOutput from '@/components/StaticOutput';
import TerminalEmulator from '@/components/terminal/TerminalEmulator';
import { Command } from '@/types/terminal';

export default function HomePage() {
  return (
    <>
      <StaticOutput>
        <WelcomeOutput />
        <CareerFullText />
      </StaticOutput>
      <TerminalEmulator initialCommand={Command.Welcome} />
    </>
  );
}
