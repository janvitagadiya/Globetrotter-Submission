import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/auth/AuthLayout';
import { Button } from '../components/common/Button';
import { GoogleIcon } from '../components/common/GoogleIcon';

export const LoginPage: React.FC = () => {
  const { signIn, signInWithGoogle, resetPassword, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already authenticated
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/trips';

  useEffect(() => {
    if (!authLoading && user) {
      navigate(from, { replace: true });
    }
  }, [user, authLoading, navigate, from]);

  // View state: 'login' | 'forgot-password'
  const [mode, setMode] = useState<'login' | 'forgot-password'>('login');

  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status states
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Field validation errors
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const validateEmail = (val: string) => {
    if (!val.trim()) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Please enter a valid email address';
    return null;
  };

  const validatePassword = (val: string) => {
    if (!val) return 'Password is required';
    if (val.length < 6) return 'Password must be at least 6 characters';
    return null;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    setEmailError(emailErr);
    setPasswordError(passErr);

    if (emailErr || passErr) return;

    setSubmitting(true);
    try {
      const { error } = await signIn(email.trim(), password);
      if (error) {
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          setErrorMessage('Invalid email or password. Please check your details and try again.');
        } else if (error.message.toLowerCase().includes('email not confirmed')) {
          setErrorMessage('Please confirm your email address before signing in.');
        } else {
          setErrorMessage(error.message || 'An error occurred during sign in. Please try again.');
        }
      } else {
        navigate(from, { replace: true });
      }
    } catch {
      setErrorMessage('A network error occurred. Please verify your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle(from);
      if (error) {
        setErrorMessage(error.message || 'Unable to connect to Google. Please try again.');
        setGoogleLoading(false);
      }
    } catch {
      setErrorMessage('A network error occurred while connecting to Google. Please verify your connection.');
      setGoogleLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const emailErr = validateEmail(email);
    setEmailError(emailErr);
    if (emailErr) return;

    setSubmitting(true);
    try {
      const { error } = await resetPassword(email.trim());
      if (error) {
        setErrorMessage(error.message || 'Unable to send password reset email. Please try again.');
      } else {
        setSuccessMessage(
          `We have dispatched a password recovery link to ${email.trim()}. Please check your inbox.`
        );
      }
    } catch {
      setErrorMessage('Failed to send reset link. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heroImage="https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1800&q=85" // Cinque Terre, Italy
      heroLocation="Vernazza, Cinque Terre • Italy"
      heroQuote="“To travel is to discover that everyone is wrong about other countries.”"
      heroAuthor="Aldous Huxley"
    >
      <div
        className="card"
        style={{
          padding: '2.5rem 2rem',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-light)',
          boxShadow: 'var(--shadow-md)'
        }}
      >
        {mode === 'login' ? (
          <>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
              <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>
                Welcome Back
              </span>
              <h1
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '2rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.025em',
                  marginTop: '0.25rem'
                }}
              >
                Sign In to GlobeTrotter
              </h1>
              <p
                style={{
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)',
                  marginTop: '0.35rem'
                }}
              >
                Continue curating your bespoke itineraries and travel dreams.
              </p>
            </div>

            {/* Error feedback banner */}
            {errorMessage && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem',
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(216, 86, 55, 0.08)',
                  border: '1px solid rgba(216, 86, 55, 0.25)',
                  color: 'var(--accent-primary)',
                  fontSize: '0.85rem',
                  marginBottom: '1.5rem',
                  lineHeight: 1.45
                }}
              >
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Google OAuth Sign-In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || submitting}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1.5px solid var(--border-light)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-display)',
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: googleLoading ? 'wait' : 'pointer',
                transition: 'all var(--transition-fast)',
                boxShadow: 'var(--shadow-sm)',
                marginBottom: '1.25rem'
              }}
            >
              <GoogleIcon size={18} />
              <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>

            {/* Divider */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: '1.25rem',
                color: 'var(--text-muted)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontWeight: 600
              }}
            >
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-light)' }} />
              <span style={{ padding: '0 0.75rem' }}>or continue with email</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-light)' }} />
            </div>

            {/* Login Form */}
            <form onSubmit={handleLoginSubmit} noValidate>
              {/* Email field */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label
                  htmlFor="login-email"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '0.4rem'
                  }}
                >
                  Email Address
                </label>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'var(--bg-secondary)',
                    border: `1.5px solid ${emailError ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                    borderRadius: 'var(--radius-md)',
                    padding: '0 0.85rem',
                    transition: 'border-color var(--transition-fast)'
                  }}
                >
                  <Mail size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="traveler@globetrotter.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    style={{
                      flex: 1,
                      padding: '0.75rem 0.65rem',
                      fontSize: '0.9rem',
                      color: 'var(--text-primary)',
                      background: 'transparent'
                    }}
                    autoComplete="email"
                    required
                  />
                </div>
                {emailError && (
                  <span
                    style={{
                      display: 'block',
                      marginTop: '0.35rem',
                      fontSize: '0.775rem',
                      color: 'var(--accent-primary)'
                    }}
                  >
                    {emailError}
                  </span>
                )}
              </div>

              {/* Password field */}
              <div style={{ marginBottom: '1.25rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.4rem'
                  }}
                >
                  <label
                    htmlFor="login-password"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)'
                    }}
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot-password');
                      setErrorMessage(null);
                      setSuccessMessage(null);
                    }}
                    style={{
                      fontSize: '0.785rem',
                      color: 'var(--accent-primary)',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: 'none'
                    }}
                  >
                    Forgot password?
                  </button>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'var(--bg-secondary)',
                    border: `1.5px solid ${passwordError ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                    borderRadius: 'var(--radius-md)',
                    padding: '0 0.85rem',
                    transition: 'border-color var(--transition-fast)'
                  }}
                >
                  <Lock size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError(null);
                    }}
                    style={{
                      flex: 1,
                      padding: '0.75rem 0.65rem',
                      fontSize: '0.9rem',
                      color: 'var(--text-primary)',
                      background: 'transparent'
                    }}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      color: 'var(--text-muted)',
                      padding: '0.25rem'
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {passwordError && (
                  <span
                    style={{
                      display: 'block',
                      marginTop: '0.35rem',
                      fontSize: '0.775rem',
                      color: 'var(--accent-primary)'
                    }}
                  >
                    {passwordError}
                  </span>
                )}
              </div>

              {/* Submit CTA */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                icon={<ArrowRight size={17} />}
                iconPosition="right"
                style={{
                  width: '100%',
                  marginTop: '0.5rem'
                }}
              >
                Sign In
              </Button>
            </form>

            {/* Divider & Switch to Sign Up */}
            <div
              style={{
                marginTop: '1.75rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid var(--border-light)',
                textAlign: 'center',
                fontSize: '0.875rem',
                color: 'var(--text-secondary)'
              }}
            >
              <span>New to GlobeTrotter? </span>
              <Link
                to="/signup"
                style={{
                  color: 'var(--accent-primary)',
                  fontWeight: 600,
                  textDecoration: 'none'
                }}
              >
                Create an account
              </Link>
            </div>
          </>
        ) : (
          <>
            {/* Forgot Password Mode */}
            <div style={{ marginBottom: '1.75rem' }}>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.8125rem',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  marginBottom: '1rem',
                  cursor: 'pointer'
                }}
              >
                <ArrowLeft size={15} /> Back to Sign In
              </button>

              <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>
                Account Recovery
              </span>
              <h1
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.75rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.025em',
                  marginTop: '0.25rem'
                }}
              >
                Reset Your Password
              </h1>
              <p
                style={{
                  fontSize: '0.875rem',
                  color: 'var(--text-secondary)',
                  marginTop: '0.35rem'
                }}
              >
                Enter the email address linked to your GlobeTrotter profile, and we’ll send you instructions to set a new password.
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem',
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(216, 86, 55, 0.08)',
                  border: '1px solid rgba(216, 86, 55, 0.25)',
                  color: 'var(--accent-primary)',
                  fontSize: '0.85rem',
                  marginBottom: '1.5rem'
                }}
              >
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success Message */}
            {successMessage ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--accent-primary-subtle)',
                  border: '1px solid rgba(216, 86, 55, 0.25)',
                  color: 'var(--text-primary)',
                  fontSize: '0.875rem',
                  lineHeight: 1.5
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                  <CheckCircle2 size={18} />
                  <span>Recovery Link Dispatched</span>
                </div>
                <p>{successMessage}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setMode('login')}
                  style={{ alignSelf: 'flex-start', marginTop: '0.5rem' }}
                >
                  Return to Sign In
                </Button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} noValidate>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label
                    htmlFor="reset-email"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      marginBottom: '0.4rem'
                    }}
                  >
                    Email Address
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      border: `1.5px solid ${emailError ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '0 0.85rem'
                    }}
                  >
                    <Mail size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <input
                      id="reset-email"
                      type="email"
                      placeholder="traveler@globetrotter.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError(null);
                      }}
                      style={{
                        flex: 1,
                        padding: '0.75rem 0.65rem',
                        fontSize: '0.9rem',
                        color: 'var(--text-primary)',
                        background: 'transparent'
                      }}
                      required
                    />
                  </div>
                  {emailError && (
                    <span
                      style={{
                        display: 'block',
                        marginTop: '0.35rem',
                        fontSize: '0.775rem',
                        color: 'var(--accent-primary)'
                      }}
                    >
                      {emailError}
                    </span>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  style={{ width: '100%' }}
                >
                  Send Recovery Link
                </Button>
              </form>
            )}
          </>
        )}
      </div>
    </AuthLayout>
  );
};
