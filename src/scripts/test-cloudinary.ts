import cloudinary from "@/libs/cloudinary/cloudinary.config";

async function testCloudinary() {
  try {
    const res = await cloudinary.uploader.upload(
      "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      { folder: "test" },
    );

    console.log("Upload success");
    console.log({
      url: res.secure_url,
      publicId: res.public_id,
    });
  } catch (err) {
    console.error("Upload failed", err);
  }
}

testCloudinary();
