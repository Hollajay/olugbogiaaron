import { cloudinaryConfig } from "@/lib/server/cloudinary";
import { addPhoto, limitUploads } from "@/lib/server/gallery";
import { galleryErrorResponse, guestUid } from "@/lib/server/gallery-auth";
import { imageType, validatedImage } from "@/lib/server/gallery-image";

export async function POST(request: Request) {
  try {
    const type = imageType(request);
    const uid = await guestUid(request);
    cloudinaryConfig();
    await limitUploads(uid);
    const image = await validatedImage(request, type);
    const id = await addPhoto(uid, image);
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    return galleryErrorResponse(error);
  }
}
