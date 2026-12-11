import { cloudinaryConfig } from "@/lib/server/cloudinary";
import { addPhoto, limitUploads } from "@/lib/server/gallery";
import { galleryErrorResponse, guestUid } from "@/lib/server/gallery-auth";
import { imageType, validatedImage } from "@/lib/server/gallery-image";

export async function POST(request: Request) {
  let stage = "validate image headers";
  try {
    const type = imageType(request);
    stage = "verify Firebase guest";
    const uid = await guestUid(request);
    stage = "check Cloudinary settings";
    cloudinaryConfig();
    stage = "check Firestore upload limits";
    await limitUploads(uid);
    stage = "decode image";
    const image = await validatedImage(request, type);
    stage = "upload to Cloudinary and save Firestore metadata";
    const id = await addPhoto(uid, image);
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    return galleryErrorResponse(error, stage);
  }
}
