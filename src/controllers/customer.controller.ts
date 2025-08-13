import { Request, Response } from "express";
import { Customer } from "../models/Customer";

export async function createCustomer(req: Request, res: Response) {
  const { phone } = req.body as { phone?: string };
  if (phone) {
    const existingPhone = await Customer.findOne({ phone });
    if (existingPhone)
      return res.status(409).json({ message: "Phone already exists" });
  }
  const customer = await Customer.create(req.body);
  return res.status(201).json(customer);
}

export async function listCustomers(_req: Request, res: Response) {
  const customers = await Customer.find().sort({ createdAt: -1 });
  return res.json(customers);
}

export async function getCustomer(req: Request, res: Response) {
  const { id } = req.params;
  const customer = await Customer.findById(id);
  if (!customer) return res.status(404).json({ message: "Customer not found" });
  return res.json(customer);
}

export async function updateCustomer(req: Request, res: Response) {
  const { id } = req.params;
  const customer = await Customer.findByIdAndUpdate(id, req.body, {
    new: true,
  });
  if (!customer) return res.status(404).json({ message: "Customer not found" });
  return res.json(customer);
}

export async function deleteCustomer(req: Request, res: Response) {
  const { id } = req.params;
  const deleted = await Customer.findByIdAndDelete(id);
  if (!deleted) return res.status(404).json({ message: "Customer not found" });
  return res.status(204).send();
}

export async function addMotorPhotos(req: Request, res: Response) {
  const { id } = req.params;
  const files = (req as any).files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    return res.status(400).json({ message: "No images uploaded" });
  }

  const customer = await Customer.findById(id);
  if (!customer) return res.status(404).json({ message: "Customer not found" });

  const urls = files.map((f) => `/uploads/${require("path").basename(f.path)}`);
  const current = Array.isArray((customer as any).motorPhotos)
    ? (customer as any).motorPhotos
    : [];
  (customer as any).motorPhotos = [...current, ...urls];
  await customer.save();

  return res.status(201).json({ motorPhotos: (customer as any).motorPhotos });
}

export async function removeMotorPhoto(req: Request, res: Response) {
  const { id } = req.params;
  const { urls } = req.body as { urls?: string[] };

  if (!Array.isArray(urls) || urls.length === 0) {
    return res.status(400).json({ message: "Missing urls" });
  }

  const customer = await Customer.findById(id);
  if (!customer) return res.status(404).json({ message: "Customer not found" });

  const current = Array.isArray((customer as any).motorPhotos)
    ? (customer as any).motorPhotos
    : [];

  // Remove all urls in the request from the current array
  const next = current.filter((u: string) => !urls.includes(u));
  (customer as any).motorPhotos = next;
  await customer.save();

  return res.json({ motorPhotos: next });
}
