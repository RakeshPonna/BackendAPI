import { Router } from 'express';
import { requireAuth, authorizeRoles } from '../middleware/auth';
import { createTechnician, deleteTechnician, getTechnician, listTechnicians, updateTechnician } from '../controllers/technician.controller';

const router = Router();

router.use(requireAuth);

router.get('/', listTechnicians);
router.get('/:id', getTechnician);
router.post('/', authorizeRoles('admin'), createTechnician);
router.put('/:id', authorizeRoles('admin'), updateTechnician);
router.delete('/:id', authorizeRoles('admin'), deleteTechnician);

export default router;
