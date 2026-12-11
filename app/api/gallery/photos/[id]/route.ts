import { removePhoto } from "@/lib/server/gallery";
import { galleryErrorResponse, guestUid } from "@/lib/server/gallery-auth";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const uid = await guestUid(request);
    const { id } = await params;
    await removePhoto(id, uid);
    return new Response(null, { status: 204 });
  } catch (error) {
    return galleryErrorResponse(error);
  }
}
