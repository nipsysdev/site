import type { ComponentType } from 'react';

export enum Command {
  BuildInfo = 'build-info',
  Contact = 'contact',
  Help = 'help',
  Resume = 'resume',
  Welcome = 'welcome',
  Whoami = 'whoami',
}

export interface ParsedArguments {
  /** Positional operands, e.g. file/directory paths. 'src' in `ls src` */
  positional: string[];
  /** Boolean flags, normalized without dashes: 'l' from -l or -la; 'all' from --all */
  flags: string[];
  /** Key-value options: { format: 'json' } from --format=json */
  options: Record<string, string>;
}

export interface CommandEntry {
  timestamp: number;
  cmdName: Command;
  output?: CommandOutput;
  args: ParsedArguments;
  rawInput: string;
}

export interface CommandOutputProps {
  entry: CommandEntry;
}

export type CommandOutput = ComponentType<CommandOutputProps>;

export interface CommandInfo {
  name: Command;
  output?: CommandOutput;
}
