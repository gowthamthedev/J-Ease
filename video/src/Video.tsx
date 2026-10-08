import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { ThreadWipe } from "./components";
import { CTA, Extras, Hook, Matching, Problem, Proof, Reveal, RequestChat, Search, Trust } from "./scenes";

/** Scene timeline in frames at 30 fps (75 s total). */
export const TIMELINE = [
  { id: "hook", from: 0, dur: 165, C: Hook },
  { id: "problem", from: 165, dur: 210, C: Problem },
  { id: "reveal", from: 375, dur: 180, C: Reveal },
  { id: "search", from: 555, dur: 300, C: Search },
  { id: "matching", from: 855, dur: 360, C: Matching },
  { id: "request-chat", from: 1215, dur: 300, C: RequestChat },
  { id: "trust", from: 1515, dur: 240, C: Trust },
  { id: "proof", from: 1755, dur: 225, C: Proof },
  { id: "extras", from: 1980, dur: 150, C: Extras },
  { id: "cta", from: 2130, dur: 120, C: CTA },
] as const;

export const DURATION = 2250;

// Thread wipes hide these cuts; the others use each scene's own exit/entrance.
const WIPES = [165, 555, 1215, 1755, 2130];

export type VSLProps = { music?: string | null };

export function VSL({ music }: VSLProps) {
  return (
    <AbsoluteFill style={{ background: "#f5f6fa" }}>
      {TIMELINE.map(({ id, from, dur, C }) => (
        <Sequence key={id} name={id} from={from} durationInFrames={dur}>
          <C />
        </Sequence>
      ))}
      {WIPES.map((at) => (
        <ThreadWipe key={at} at={at} />
      ))}
      {/* Drop a royalty-free track at video/public/music.mp3 and render with --props='{"music":"music.mp3"}'. */}
      {music ? <Audio src={staticFile(music)} volume={(f) => (f > 2190 ? Math.max(0, (2250 - f) / 60) * 0.8 : 0.8)} /> : null}
    </AbsoluteFill>
  );
}
