import { Router } from 'express';
import { validateRequest } from '../middleware/validate';
import { loginSchema, refreshSchema, registerSchema } from '../validation/auth.schema';
import { login, me, refresh, register, validateToken, logout } from '../controllers/auth.controller';

const router = Router();

router.post('/register', validateRequest({ body: registerSchema }), register);
router.post('/login', validateRequest({ body: loginSchema }), login);
router.post('/refresh', validateRequest({ body: refreshSchema }), refresh);
router.get('/me', me);
router.get('/validate', validateToken);
router.post('/logout', logout);

export default router;
