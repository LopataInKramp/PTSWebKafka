import { Router } from 'express';
import { ActionController } from '../controllers/actionController';

const actionController = new ActionController();

export function setActionRoutes(app: any) {
    const router = Router();
    router.post('/send', actionController.sendAction.bind(actionController));
    app.use('/api/actions', router);
}