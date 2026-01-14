import { Router } from 'express';
import authController from '../controllers/authController';

export const setAuthRoutes = (app: any) => {
    const router = Router();
    router.post('/signup', authController.signup);
    router.post('/login', authController.login);
    app.use('/api/auth', router);
};