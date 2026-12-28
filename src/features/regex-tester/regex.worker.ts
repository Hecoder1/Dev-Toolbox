import { executeRegex, type RegexFlagsState } from './utils';

interface RegexRequest {
  pattern: string;
  flags: RegexFlagsState;
  text: string;
}

self.onmessage = ({ data }: MessageEvent<RegexRequest>) => {
  self.postMessage(executeRegex(data.pattern, data.flags, data.text));
};
