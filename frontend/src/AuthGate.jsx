
import { useState } from 'react';
import Login from './Login';
import Register from './Register';
import App from './App';

function AuthGate() {
    const [user, setUser] = useState(() => {
        try {
            const token = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');

            if (token && savedUser) {
                return JSON.parse(savedUser);
            }

            return null;
        } catch {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            return null;
        }
    });

    const [showRegister, setShowRegister] = useState(false);

    const handleAuthentication = (userData) => {
        setUser({
            userId: userData.userId,
            fullName: userData.fullName,
            email: userData.email
        });
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setShowRegister(false);
    };

    if (!user) {
        return showRegister ? (
            <Register
                onRegisterSuccess={handleAuthentication}
                onShowLogin={() => setShowRegister(false)}
            />
        ) : (
            <Login
                onLoginSuccess={handleAuthentication}
                onShowRegister={() => setShowRegister(true)}
            />
        );
    }

    return (
        <App
            user={user}
            onLogout={handleLogout}
        />
    );
}

export default AuthGate;
