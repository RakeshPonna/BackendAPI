// controllers/imageController.ts
import { Request, Response } from "express";
import { Image } from "../models/Documents";

// Upload a single image
export async function uploadImage(req: Request, res: Response) {
  console.log("req.body ", req.body);
  const { ref_id } = req.body;
  if (!ref_id) {
    return res.status(400).json({ message: "Missing ref_id" });
  }
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const { originalname, mimetype, size, buffer } = req.file;

  const image = new Image({
    ref_id,
    filename: originalname,
    mimetype,
    size,
    data: buffer,
  });

  await image.save();

  res.json({
    message: "Image uploaded",
    id: image._id,
    filename: image.filename,
  });
}

// Upload multiple images with ref_id
export async function uploadImages(req: Request, res: Response) {
  const { ref_id } = req.body;
  if (!ref_id) {
    return res.status(400).json({ message: "Missing ref_id" });
  }
  if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
    return res.status(400).json({ message: "No files uploaded" });
  }

  const images = await Promise.all(
    (req.files as Express.Multer.File[]).map(async (file) => {
      const { originalname, mimetype, size, buffer } = file;
      const image = new Image({
        ref_id,
        filename: originalname,
        mimetype,
        size,
        data: buffer,
      });
      await image.save();
      return { id: image._id, filename: image.filename };
    })
  );

  res.json({ message: "Images uploaded", images });
}

// Get an image by ID
export async function getImage(req: Request, res: Response) {
  const { id } = req.params;
  const image = await Image.findById(id);
  if (!image) return res.status(404).send("Not found");

  res.set("Content-Type", image.mimetype);
  res.send(image.data);
}
