
import { useState } from 'react';
import api from './api';

function Register({ onRegisterSuccess, onShowLogin }) {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async (event) => {
        event.preventDefault();

        setError('');

        const normalizedName = fullName.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedName) {
            setError('Please enter your full name.');
            return;
        }

        if (!normalizedEmail) {
            setError('Please enter your email address.');
            return;
        }

        if (password.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/auth/register', {
                fullName: normalizedName,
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

            onRegisterSuccess(userData);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>Create Account</h1>
                <p>Start tracking your placement preparation today.</p>

                <form onSubmit={handleRegister}>

                    <label>Full Name</label>
                    <input
                        type="text"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => {
                            setFullName(e.target.value);
                            setError('');
                        }}
                        autoComplete="name"
                        maxLength={100}
                        required
                    />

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
                        placeholder="Minimum 8 characters"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setError('');
                        }}
                        autoComplete="new-password"
                        minLength={8}
                        required
                    />

                    <label>Confirm Password</label>
                    <input
                        type="password"
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            setError('');
                        }}
                        autoComplete="new-password"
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
                        {loading ? 'Creating Account...' : 'Register'}
                    </button>

                </form>

                <p className="auth-switch">
                    Already have an account?{' '}
                    <button
                        type="button"
                        onClick={onShowLogin}
                        disabled={loading}
                    >
                        Login
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Register;
