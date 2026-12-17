import Button from '@/components/Button';
import { simulateInput } from '@/stores/terminal-store';
import type { CommandInfo } from '@/types/terminal';

interface Props {
  cmdName?: string;
  cmdInfo?: CommandInfo;
  primary?: boolean;
}

export default function CmdLink(props: Props) {
  const submitCmd = () => {
    const cmd = props.cmdName ?? props.cmdInfo?.name ?? '';
    if (!cmd) return;

    simulateInput(cmd);
  };

  return (
    <Button
      variant={props.primary ? 'filled' : 'outlined'}
      size="sm"
      onClick={submitCmd}
      className="text-xs w-fit-content min-h-(--lsd-touch-target-min) sm:min-h-auto"
    >
      <span>{props.cmdName ?? props.cmdInfo?.name}</span>
    </Button>
  );
}
