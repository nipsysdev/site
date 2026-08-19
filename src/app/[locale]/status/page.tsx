import StatusOutput from '@/components/cmd-outputs/StatusOutput';
import StaticOutput from '@/components/StaticOutput';
import TerminalEmulator from '@/components/terminal/TerminalEmulator';
import type { RouteData } from '@/types/routing';
import { Command } from '@/types/terminal';
import { setPageMeta } from '@/utils/metadata-utils';

export const generateMetadata = async (routeData: RouteData) =>
  await setPageMeta(routeData, 'status');

export default function StatusPage() {
  return (
    <>
      <StaticOutput>
        <StatusOutput />
      </StaticOutput>
      <TerminalEmulator initialCommand={Command.Status} />
    </>
  );
}
