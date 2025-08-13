import { Request, Response } from "express";
import { Agent } from "../models/Agent";

export async function createAgent(req: Request, res: Response) {
  const { email, phone } = req.body as { email?: string; phone?: string };

  if (email) {
    const existingEmail = await Agent.findOne({ email: email.toLowerCase() });
    if (existingEmail)
      return res.status(409).json({ message: "Email already exists" });
  }

  if (phone) {
    const existingPhone = await Agent.findOne({ phone });
    if (existingPhone)
      return res.status(409).json({ message: "Phone already exists" });
  }

  const agent = await Agent.create(req.body);
  return res.status(201).json(agent);
}

export async function listAgents(_req: Request, res: Response) {
  const agents = await Agent.find().sort({ createdAt: -1 });
  return res.json(agents);
}

export async function getAgent(req: Request, res: Response) {
  const { id } = req.params;
  const agent = await Agent.findById(id);
  if (!agent) return res.status(404).json({ message: "Agent not found" });
  return res.json(agent);
}

export async function updateAgent(req: Request, res: Response) {
  const { id } = req.params;
  const agent = await Agent.findByIdAndUpdate(id, req.body, { new: true });
  if (!agent) return res.status(404).json({ message: "Agent not found" });
  return res.json(agent);
}

export async function deleteAgent(req: Request, res: Response) {
  const { id } = req.params;
  const deleted = await Agent.findByIdAndDelete(id);
  if (!deleted) return res.status(404).json({ message: "Agent not found" });
  return res.status(204).send();
}

export async function addAgentPhotos(req: Request, res: Response) {
  const { id } = req.params;
  const files = (req as any).files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    return res.status(400).json({ message: "No images uploaded" });
  }

  const agent = await Agent.findById(id);
  if (!agent) return res.status(404).json({ message: "Agent not found" });

  const urls = files.map((f) => `/uploads/${require("path").basename(f.path)}`);
  const current = Array.isArray((agent as any).identityPhotos)
    ? (agent as any).identityPhotos
    : [];
  (agent as any).identityPhotos = [...current, ...urls];
  await agent.save();

  return res
    .status(201)
    .json({ identityPhotos: (agent as any).identityPhotos });
}

export async function removeAgentPhoto(req: Request, res: Response) {
  const { id } = req.params;
  const { urls } = req.body as { urls?: string[] };

  if (!Array.isArray(urls) || urls.length === 0) {
    return res.status(400).json({ message: "Missing urls" });
  }

  const agent = await Agent.findById(id);
  if (!agent) return res.status(404).json({ message: "Agent not found" });

  const current = Array.isArray((agent as any).identityPhotos)
    ? (agent as any).identityPhotos
    : [];

  // Remove all urls in the request from the current array
  const next = current.filter((u: string) => !urls.includes(u));
  (agent as any).identityPhotos = next;
  await agent.save();

  return res.json({ identityPhotos: next });
}
