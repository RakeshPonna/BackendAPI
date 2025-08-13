import { Request, Response } from "express";
import { Technician } from "../models/Technician";

export async function createTechnician(req: Request, res: Response) {
  const { phone } = req.body as { phone?: string };
  if (phone) {
    const existingPhone = await Technician.findOne({ phone });
    if (existingPhone)
      return res.status(409).json({ message: "Phone already exists" });
  }
  const technician = await Technician.create(req.body);
  return res.status(201).json(technician);
}

export async function listTechnicians(_req: Request, res: Response) {
  const technicians = await Technician.find().sort({ createdAt: -1 });
  return res.json(technicians);
}

export async function getTechnician(req: Request, res: Response) {
  const { id } = req.params;
  const technician = await Technician.findById(id);
  if (!technician)
    return res.status(404).json({ message: "Technician not found" });
  return res.json(technician);
}

export async function updateTechnician(req: Request, res: Response) {
  const { id } = req.params;
  const technician = await Technician.findByIdAndUpdate(id, req.body, {
    new: true,
  });
  if (!technician)
    return res.status(404).json({ message: "Technician not found" });
  return res.json(technician);
}

export async function deleteTechnician(req: Request, res: Response) {
  const { id } = req.params;
  const deleted = await Technician.findByIdAndDelete(id);
  if (!deleted)
    return res.status(404).json({ message: "Technician not found" });
  return res.status(204).send();
}
