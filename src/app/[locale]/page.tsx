import WelcomeOutput from '@/components/cmd-outputs/WelcomeOutput';
import StaticOutput from '@/components/StaticOutput';
import TerminalEmulator from '@/components/terminal/TerminalEmulator';
import { Command } from '@/types/terminal';

export default function HomePage() {
  return (
    <>
      <StaticOutput>
        <WelcomeOutput />
      </StaticOutput>
      <TerminalEmulator initialCommand={Command.Welcome} />
    </>
  );
}
