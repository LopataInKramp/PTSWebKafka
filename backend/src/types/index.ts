export interface User {
    id: string;
    username: string;
    email: string;
    password: string;
}

export interface Action {
    id: string;
    userId: string;
    actionType: string;
    timestamp: Date;
}