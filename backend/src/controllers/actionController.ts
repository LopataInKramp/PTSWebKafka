import kafkaProducer from '../services/kafkaProducer';
import { Action } from '../models/Action';
import { v4 as uuidv4 } from 'uuid';

export class ActionController {
    async sendAction(req: any, res: any) {
        const { actionType, userId, description } = req.body;

        // Validate input
        if (!actionType || !userId) {
            return res.status(400).json({ message: 'Action type and user ID are required.' });
        }

        try {
            const eventId = uuidv4();
            
            // Save to CockroachDB
            await Action.create({
                id: eventId,
                userId,
                actionType,
                description
            });
            
            // Send event to Kafka
            await kafkaProducer.sendActionEvent({
                event_id: eventId,
                user_id: userId,
                action_type: actionType,
                description: description || undefined,
                timestamp: Date.now()
            });

            return res.status(200).json({ message: 'Action recorded successfully.' });
        } catch (error) {
            console.error('Action error:', error);
            return res.status(500).json({ message: 'Error recording action.', error });
        }
    }
}