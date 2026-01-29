import cloudinary from "./cloudinary.config";
import streamifier from "streamifier";

export class CloudinaryService {
  static uploadBuffer(buffer: Buffer, folder: string) {
    return new Promise<any>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        },
      );

      streamifier.createReadStream(buffer).pipe(stream);
    });
  }

  static async deleteImage(publicId: string) {
    return cloudinary.uploader.destroy(publicId);
  }
}
