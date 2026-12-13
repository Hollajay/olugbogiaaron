import { cloudinaryConfig } from "@/lib/server/cloudinary";
import { addFamilyVideo } from "@/lib/server/family-videos";
import { validatedVideo, videoType } from "@/lib/server/family-video-file";
import { galleryErrorResponse, guestUid } from "@/lib/server/gallery-auth";
import { limitUploads } from "@/lib/server/gallery";

export async function POST(request: Request) {
  let stage = "validate video headers";
  try {
    const type = videoType(request);
    stage = "verify Firebase guest";
    const uid = await guestUid(request);
    stage = "check Cloudinary settings";
    cloudinaryConfig();
    stage = "check upload limits";
    await limitUploads(uid);
    stage = "read video";
    const video = await validatedVideo(request, type);
    const name = (request.headers.get("x-video-name") ?? "Family video")
      .replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 120) || "Family video";
    stage = "upload to Cloudinary and save Firestore metadata";
    const id = await addFamilyVideo(uid, video, name);
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    return galleryErrorResponse(error, stage);
  }
}
