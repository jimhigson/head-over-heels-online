import { audioCtx, visualRegressionSampleRate } from "../../../sound/audioCtx";
import type { LoadOptions } from "../../../utils/redux/api/types";

export const loadAndDecode = async (
  url: string,
  { background }: LoadOptions,
): Promise<AudioBuffer> => {
  if (import.meta.env.MODE === "visual-regression") {
    // silent stub - snapshots never need audible sound, and decoding depends
    // on codecs that automated browsers may not have (webkit's decodeAudioData
    // never settles without them, hanging anything gated on sound loading)
    try {
      return audioCtx.createBuffer(2, 1, visualRegressionSampleRate);
    } catch (e) {
      throw new Error(
        `Problem creating fake audio buffer for visual regression with:
            audioCtx.sampleRate = ${audioCtx.sampleRate}
            audioCtx.state = ${JSON.stringify(audioCtx.state)}`,
        { cause: e },
      );
    }
  }
  return audioCtx.decodeAudioData(
    await (
      await fetch(url, { priority: background ? "low" : "auto" })
    ).arrayBuffer(),
  );
};
