
import { useState } from 'react';
import api from './api';

function Login({ onLoginSuccess, onShowRegister }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (event) => {
        event.preventDefault();

        setError('');

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail || !password) {
            setError('Please enter both email and password.');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/auth/login', {
                email: normalizedEmail,
                password
            });

            const userData = response.data;

            if (!userData?.token) {
                throw new Error('Invalid response received from server.');
            }

            localStorage.setItem('token', userData.token);

            localStorage.setItem(
                'user',
                JSON.stringify({
                    userId: userData.userId,
                    fullName: userData.fullName,
                    email: userData.email
                })
            );

            onLoginSuccess(userData);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                'Login failed. Please check your email and password.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>Welcome Back!</h1>
                <p>Login to continue your placement preparation.</p>

                <form onSubmit={handleLogin}>

                    <label>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            setError('');
                        }}
                        autoComplete="email"
                        maxLength={254}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setError('');
                        }}
                        autoComplete="current-password"
                        required
                    />

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>

                </form>

                <p className="auth-switch">
                    Don't have an account?{' '}
                    <button
                        type="button"
                        onClick={onShowRegister}
                        disabled={loading}
                    >
                        Register
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Login;
