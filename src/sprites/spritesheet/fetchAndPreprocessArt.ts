import { stripIccProfilePng } from "../../utils/image/stripIccProfilePng";
import { stripIccProfileWebp } from "../../utils/image/stripIccProfileWebp";

/**
 * fetch and decode a sheet's art, without its colour profile, so that its
 * colours reach the GPU exactly as they are in the file
 */
export const fetchAndPreprocessArt = async (
  sourceUrl: string,
): Promise<ImageBitmap> => {
  const response = await fetch(sourceUrl);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} - ${response.statusText}`);
  }
  const buffer = await response.arrayBuffer();
  const contentType = response.headers.get("content-type")!;
  const isPng = contentType.includes("png");
  const strippedBuffer =
    isPng ? stripIccProfilePng(buffer) : stripIccProfileWebp(buffer);
  return await createImageBitmap(
    new Blob([strippedBuffer], { type: isPng ? "image/png" : "image/webp" }),
    {
      // has to be done here, as WebGL can't premultiply an ImageBitmap when it
      // is uploaded, as it can an image element:
      premultiplyAlpha: "premultiply",
      colorSpaceConversion: "none",
    },
  );
};
