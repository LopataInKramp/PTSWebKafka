import User from '../models/User';
import kafkaProducer from '../services/kafkaProducer';
import { v4 as uuidv4 } from 'uuid';

class AuthController {
    async signup(req: any, res: any) {
        const { username, password, email } = req.body;
        // Logic to save user to CockroachDB
        try {
            // Assume User is a model that interacts with the database
            const newUser = await User.create({ username, password, email });
            
            // Send event to Kafka
            await kafkaProducer.sendUserEvent({
                event_id: uuidv4(),
                user_id: newUser.id,
                username: newUser.username,
                email: newUser.email || undefined,
                event_type: 'signup',
                timestamp: Date.now()
            });
            
            res.status(201).json({ message: 'User created successfully', user: newUser });
        } catch (error) {
            console.error('Signup error:', error);
            res.status(500).json({ message: 'Error creating user', error });
        }
    }

    async login(req: any, res: any) {
        const { username, password } = req.body;
        // Logic to authenticate user
        try {
            const user = await User.findOne({ username, password });
            if (user) {
                // Send event to Kafka
                await kafkaProducer.sendUserEvent({
                    event_id: uuidv4(),
                    user_id: user.id,
                    username: user.username,
                    email: user.email || undefined,
                    event_type: 'login',
                    timestamp: Date.now()
                });
                
                res.status(200).json({ message: 'Login successful', user });
            } else {
                res.status(401).json({ message: 'Invalid credentials' });
            }
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ message: 'Error logging in', error });
        }
    }
}

export default new AuthController();