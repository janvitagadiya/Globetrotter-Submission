import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Globe,
  Camera,
  Phone,
  Sparkles,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/auth/AuthLayout';
import { Button } from '../components/common/Button';
import { GoogleIcon } from '../components/common/GoogleIcon';
import { storageService } from '../services/storageService';

// Curated travel avatars for quick selection
const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80'
];

export const SignUpPage: React.FC = () => {
  const { signUp, signInWithGoogle, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/trips';

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && user) {
      navigate(from, { replace: true });
    }
  }, [user, authLoading, navigate, from]);

  // Form State — Account
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form State — Personal Information
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Form State — Travel Profile
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');

  // Form State — Optional Notes / Additional Information
  const [bio, setBio] = useState('');

  // Submission & Feedback States
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Field validation errors
  const [errors, setErrors] = useState<{
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    city?: string;
    country?: string;
    phoneNumber?: string;
  }>({});

  const clearFieldError = (field: keyof typeof errors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = () => {
    const newErrors: typeof errors = {};

    // Personal Information validation
    if (!firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    // Account validation
    if (!email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    const trimmedEmail = email.trim();
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    const fullName = `${trimmedFirstName} ${trimmedLastName}`.trim();
    const trimmedCity = city.trim();
    const trimmedCountry = country.trim();
    const trimmedPhone = phoneNumber.trim();
    const trimmedAvatar = avatarUrl.trim() || PRESET_AVATARS[0];
    const trimmedBio = bio.trim();

    try {
      // 1. Authenticate via existing Supabase Auth Context
      const { error, user: createdUser } = await signUp(trimmedEmail, password, {
        first_name: trimmedFirstName,
        last_name: trimmedLastName,
        full_name: fullName,
        avatar_url: trimmedAvatar,
        city: trimmedCity,
        country: trimmedCountry,
        phone: trimmedPhone,
        bio: trimmedBio
      });

      if (error) {
        if (error.message.toLowerCase().includes('already registered')) {
          setErrorMessage('An account with this email already exists. Please sign in instead.');
        } else {
          setErrorMessage(error.message || 'Unable to create account. Please try again.');
        }
      } else if (createdUser && createdUser.identities && createdUser.identities.length === 0) {
        setErrorMessage('An account with this email already exists. Please sign in instead.');
      } else {
        // 2. Synchronize local storage user profile for seamless in-app continuity
        try {
          storageService.saveUser({
            id: createdUser?.id || `user-${Date.now()}`,
            name: fullName || 'GlobeTrotter Explorer',
            firstName: trimmedFirstName,
            lastName: trimmedLastName,
            email: trimmedEmail,
            avatarUrl: trimmedAvatar,
            city: trimmedCity,
            homeCountry: trimmedCountry || 'United States',
            preferredCurrency: 'USD',
            phoneNumber: trimmedPhone || undefined,
            bio: trimmedBio || 'Passionate traveler exploring the globe with GlobeTrotter.'
          });
        } catch {
          // Non-blocking local cache fallback
        }

        // 3. Handle successful account creation / email verification redirect
        if (createdUser?.confirmed_at || user) {
          navigate(from, { replace: true });
        } else {
          setSuccessMessage(
            `Welcome to GlobeTrotter, ${trimmedFirstName}! We have sent a confirmation link to ${trimmedEmail}. Please verify your email to begin your journeys.`
          );
        }
      }
    } catch {
      setErrorMessage('A network error occurred. Please check your connection and try again.');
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

  return (
    <AuthLayout
      heroImage="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1800&q=85" // Kyoto Pagoda & cherry blossoms
      heroLocation="Higashiyama, Kyoto • Japan"
      heroQuote="“The world is a book and those who do not travel read only one page.”"
      heroAuthor="Saint Augustine"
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
        {/* Header */}
        <div style={{ marginBottom: '1.75rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: 'var(--accent-primary)',
              fontSize: '0.75rem',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '0.4rem'
            }}
          >
            <Sparkles size={13} />
            <span>Join GlobeTrotter</span>
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.9rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              letterSpacing: '-0.025em',
              lineHeight: 1.2
            }}
          >
            Begin Your Journey
          </h1>
          <p
            style={{
              fontSize: '0.875rem',
              color: 'var(--text-secondary)',
              marginTop: '0.35rem',
              lineHeight: 1.45
            }}
          >
            Create your traveler profile to design bespoke itineraries and explore world-class destinations.
          </p>
        </div>

        {/* Error Feedback */}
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

        {/* Success Confirmation Mode */}
        {successMessage ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              padding: '1.5rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--accent-primary-subtle)',
              border: '1px solid rgba(216, 86, 55, 0.25)',
              color: 'var(--text-primary)',
              fontSize: '0.875rem',
              lineHeight: 1.5
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
              <CheckCircle2 size={20} />
              <span style={{ fontSize: '1rem' }}>Account Created Successfully</span>
            </div>
            <p>{successMessage}</p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <Link
                to="/login"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: 'var(--accent-primary)',
                  fontWeight: 600,
                  textDecoration: 'none'
                }}
              >
                Proceed to Sign In →
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Google OAuth Quick Sign-Up */}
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
                marginBottom: '1.5rem',
                color: 'var(--text-muted)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontWeight: 600
              }}
            >
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-light)' }} />
              <span style={{ padding: '0 0.75rem' }}>or create account with email</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-light)' }} />
            </div>

            <form onSubmit={handleSignUpSubmit} noValidate>
            {/* ========================================================================= */}
            {/* SECTION 1: ACCOUNT CREDENTIALS */}
            {/* ========================================================================= */}
            <div style={{ marginBottom: '1.75rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  paddingBottom: '0.5rem',
                  marginBottom: '1rem',
                  borderBottom: '1px solid var(--border-light)'
                }}
              >
                <ShieldCheck size={16} color="var(--accent-primary)" />
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--text-primary)'
                  }}
                >
                  Account Credentials
                </span>
              </div>

              {/* Email Address */}
              <div style={{ marginBottom: '1rem' }}>
                <label
                  htmlFor="signup-email"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '0.35rem'
                  }}
                >
                  Email Address <span style={{ color: 'var(--accent-primary)' }}>*</span>
                </label>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'var(--bg-secondary)',
                    border: `1.5px solid ${errors.email ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                    borderRadius: 'var(--radius-md)',
                    padding: '0 0.85rem',
                    transition: 'border-color var(--transition-fast)'
                  }}
                >
                  <Mail size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <input
                    id="signup-email"
                    type="email"
                    placeholder="elena.rostova@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    style={{
                      flex: 1,
                      padding: '0.7rem 0.65rem',
                      fontSize: '0.875rem',
                      color: 'var(--text-primary)',
                      background: 'transparent'
                    }}
                    autoComplete="email"
                    required
                  />
                </div>
                {errors.email && (
                  <span style={{ display: 'block', marginTop: '0.3rem', fontSize: '0.75rem', color: 'var(--accent-primary)' }}>
                    {errors.email}
                  </span>
                )}
              </div>

              {/* Password & Confirm Password (2 Columns) */}
              <div className="signup-grid-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label
                    htmlFor="signup-password"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      marginBottom: '0.35rem'
                    }}
                  >
                    Password <span style={{ color: 'var(--accent-primary)' }}>*</span>
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      border: `1.5px solid ${errors.password ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '0 0.85rem',
                      transition: 'border-color var(--transition-fast)'
                    }}
                  >
                    <Lock size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Min. 6 characters"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError('password');
                      }}
                      style={{
                        flex: 1,
                        padding: '0.7rem 0.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-primary)',
                        background: 'transparent',
                        minWidth: 0
                      }}
                      autoComplete="new-password"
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
                        padding: '0.2rem'
                      }}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.password && (
                    <span style={{ display: 'block', marginTop: '0.3rem', fontSize: '0.75rem', color: 'var(--accent-primary)' }}>
                      {errors.password}
                    </span>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signup-confirm-password"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      marginBottom: '0.35rem'
                    }}
                  >
                    Confirm Password <span style={{ color: 'var(--accent-primary)' }}>*</span>
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      border: `1.5px solid ${errors.confirmPassword ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '0 0.85rem',
                      transition: 'border-color var(--transition-fast)'
                    }}
                  >
                    <Lock size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <input
                      id="signup-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearFieldError('confirmPassword');
                      }}
                      style={{
                        flex: 1,
                        padding: '0.7rem 0.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-primary)',
                        background: 'transparent',
                        minWidth: 0
                      }}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--text-muted)',
                        padding: '0.2rem'
                      }}
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <span style={{ display: 'block', marginTop: '0.3rem', fontSize: '0.75rem', color: 'var(--accent-primary)' }}>
                      {errors.confirmPassword}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* SECTION 2: PERSONAL INFORMATION */}
            {/* ========================================================================= */}
            <div style={{ marginBottom: '1.75rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  paddingBottom: '0.5rem',
                  marginBottom: '1rem',
                  borderBottom: '1px solid var(--border-light)'
                }}
              >
                <UserIcon size={16} color="var(--accent-primary)" />
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--text-primary)'
                  }}
                >
                  Personal Information
                </span>
              </div>

              {/* First Name & Last Name (2 Columns) */}
              <div className="signup-grid-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                <div>
                  <label
                    htmlFor="signup-first-name"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      marginBottom: '0.35rem'
                    }}
                  >
                    First Name <span style={{ color: 'var(--accent-primary)' }}>*</span>
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      border: `1.5px solid ${errors.firstName ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '0 0.85rem',
                      transition: 'border-color var(--transition-fast)'
                    }}
                  >
                    <UserIcon size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <input
                      id="signup-first-name"
                      type="text"
                      placeholder="Elena"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        clearFieldError('firstName');
                      }}
                      style={{
                        flex: 1,
                        padding: '0.7rem 0.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-primary)',
                        background: 'transparent',
                        minWidth: 0
                      }}
                      autoComplete="given-name"
                      required
                    />
                  </div>
                  {errors.firstName && (
                    <span style={{ display: 'block', marginTop: '0.3rem', fontSize: '0.75rem', color: 'var(--accent-primary)' }}>
                      {errors.firstName}
                    </span>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signup-last-name"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      marginBottom: '0.35rem'
                    }}
                  >
                    Last Name <span style={{ color: 'var(--accent-primary)' }}>*</span>
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      border: `1.5px solid ${errors.lastName ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '0 0.85rem',
                      transition: 'border-color var(--transition-fast)'
                    }}
                  >
                    <UserIcon size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <input
                      id="signup-last-name"
                      type="text"
                      placeholder="Rostova"
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        clearFieldError('lastName');
                      }}
                      style={{
                        flex: 1,
                        padding: '0.7rem 0.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-primary)',
                        background: 'transparent',
                        minWidth: 0
                      }}
                      autoComplete="family-name"
                      required
                    />
                  </div>
                  {errors.lastName && (
                    <span style={{ display: 'block', marginTop: '0.3rem', fontSize: '0.75rem', color: 'var(--accent-primary)' }}>
                      {errors.lastName}
                    </span>
                  )}
                </div>
              </div>

              {/* Profile Photo (Optional) & Phone Number (Optional) */}
              <div className="signup-grid-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label
                    htmlFor="signup-photo-url"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      marginBottom: '0.35rem'
                    }}
                  >
                    Profile Photo <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1.5px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0 0.85rem',
                      transition: 'border-color var(--transition-fast)'
                    }}
                  >
                    <Camera size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <input
                      id="signup-photo-url"
                      type="url"
                      placeholder="https://... photo URL"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '0.7rem 0.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-primary)',
                        background: 'transparent',
                        minWidth: 0
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-phone"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      marginBottom: '0.35rem'
                    }}
                  >
                    Phone Number <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1.5px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0 0.85rem',
                      transition: 'border-color var(--transition-fast)'
                    }}
                  >
                    <Phone size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <input
                      id="signup-phone"
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '0.7rem 0.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-primary)',
                        background: 'transparent',
                        minWidth: 0
                      }}
                      autoComplete="tel"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Avatar Preset Selection Pill */}
              <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Or pick an avatar:</span>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  {PRESET_AVATARS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAvatarUrl(preset)}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 'var(--radius-full)',
                        overflow: 'hidden',
                        border: avatarUrl === preset ? '2px solid var(--accent-primary)' : '1px solid var(--border-medium)',
                        cursor: 'pointer',
                        padding: 0
                      }}
                      aria-label={`Select avatar preset ${idx + 1}`}
                    >
                      <img src={preset} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* SECTION 3: TRAVEL PROFILE */}
            {/* ========================================================================= */}
            <div style={{ marginBottom: '1.75rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  paddingBottom: '0.5rem',
                  marginBottom: '1rem',
                  borderBottom: '1px solid var(--border-light)'
                }}
              >
                <Globe size={16} color="var(--accent-primary)" />
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--text-primary)'
                  }}
                >
                  Travel Profile
                </span>
              </div>

              {/* City & Country (2 Columns) */}
              <div className="signup-grid-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label
                    htmlFor="signup-city"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      marginBottom: '0.35rem'
                    }}
                  >
                    City
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1.5px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0 0.85rem',
                      transition: 'border-color var(--transition-fast)'
                    }}
                  >
                    <MapPin size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <input
                      id="signup-city"
                      type="text"
                      placeholder="e.g. Kyoto, Paris"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '0.7rem 0.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-primary)',
                        background: 'transparent',
                        minWidth: 0
                      }}
                      autoComplete="address-level2"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-country"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      marginBottom: '0.35rem'
                    }}
                  >
                    Country
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1.5px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0 0.85rem',
                      transition: 'border-color var(--transition-fast)'
                    }}
                  >
                    <Globe size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <input
                      id="signup-country"
                      type="text"
                      placeholder="e.g. Japan, France"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '0.7rem 0.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-primary)',
                        background: 'transparent',
                        minWidth: 0
                      }}
                      autoComplete="country-name"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* SECTION 4: OPTIONAL / ADDITIONAL INFORMATION */}
            {/* ========================================================================= */}
            <div style={{ marginBottom: '1.75rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  paddingBottom: '0.5rem',
                  marginBottom: '1rem',
                  borderBottom: '1px solid var(--border-light)'
                }}
              >
                <FileText size={16} color="var(--accent-primary)" />
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--text-primary)'
                  }}
                >
                  Additional Information
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                  (Optional)
                </span>
              </div>

              <div>
                <label
                  htmlFor="signup-bio"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '0.35rem'
                  }}
                >
                  Travel Style & Interests
                </label>
                <div
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1.5px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.6rem 0.85rem',
                    transition: 'border-color var(--transition-fast)'
                  }}
                >
                  <textarea
                    id="signup-bio"
                    rows={2}
                    placeholder="Tell us about your favorite travel style (e.g. cultural explorer, foodie, mountain trails)..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    style={{
                      width: '100%',
                      fontSize: '0.875rem',
                      color: 'var(--text-primary)',
                      background: 'transparent',
                      resize: 'none',
                      lineHeight: 1.45
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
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
              Create Traveler Account
            </Button>
          </form>
        </>
        )}

        {/* Divider & Switch to Login */}
        <div
          style={{
            marginTop: '1.75rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border-light)',
            textAlign: 'center',
            fontSize: '0.875rem',
            color: 'var(--text-secondary)'
          }}
        >
          <span>Already have an account? </span>
          <Link
            to="/login"
            style={{
              color: 'var(--accent-primary)',
              fontWeight: 600,
              textDecoration: 'none'
            }}
          >
            Sign in
          </Link>
        </div>
      </div>

      <style>{`
        @media (max-width: 540px) {
          .signup-grid-two-col {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </AuthLayout>
  );
};
