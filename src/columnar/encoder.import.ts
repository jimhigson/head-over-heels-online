import { importOnce } from "../utils/importOnce";

export const importColumnarEncode = importOnce(
  async () => (await import("./encoder.ts")).columnarEncode,
);
