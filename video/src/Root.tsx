import { Composition } from "remotion";
import { Brag } from "./Brag";
import cues from "./brag-cues.json";
import { FPS, H, W } from "./theme";
import { DURATION, VSL } from "./Video";

export function Root() {
  return (
    <>
      <Composition id="JEaseVSL" component={VSL} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{ music: null }} />
      <Composition id="JEaseBrag" component={Brag} durationInFrames={cues.duration} fps={cues.fps} width={W} height={H} />
    </>
  );
}
