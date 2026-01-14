import React from 'react';

const ActionButton: React.FC = () => {
    const handleClick = async () => {
        try {
            // Use a test UUID - in production, this would come from logged-in user
            const testUserId = '00000000-0000-0000-0000-000000000001';
            
            const response = await fetch('/api/actions/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    actionType: 'user_action', 
                    userId: testUserId,
                    description: 'Test action from frontend'
                }),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            console.log('Action sent successfully:', data);
        } catch (error) {
            console.error('Error sending action:', error);
        }
    };

    return (
        <button onClick={handleClick}>
            Send Action
        </button>
    );
};

export default ActionButton;