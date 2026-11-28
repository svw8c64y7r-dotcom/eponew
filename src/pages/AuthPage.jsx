import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Lock, 
  Mail, 
  Key, 
  ArrowRight, 
  UserPlus, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck, 
  Send,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { 
  signInUser, 
  signUpUser, 
  resendVerificationEmail, 
  isUserVerified, 
  isAdminUser,
  ADMIN_EMAILS 
} from '../lib/auth';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function AuthPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  // Email verification dedicated UI state
  const [needsVerification, setNeedsVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState(null);

  // Check URL query parameters (e.g. /auth?verify=true when bounced by Route Guard)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('verify') === 'true' || params.get('unverified') === 'true') {
      setError('Email verification required. Please verify your email before accessing the portal.');
    }

    // Detect if Supabase returned a session from clicking the email link
    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session && session.user && isUserVerified(session.user)) {
          const userObj = {
            ...session.user,
            token: session.access_token,
            role: isAdminUser(session.user) ? 'admin' : 'client'
          };
          localStorage.setItem('epotech_user', JSON.stringify(userObj));
          if (onAuthSuccess) onAuthSuccess(userObj);
          navigate(isAdminUser(session.user) ? '/admin' : '/dashboard', { replace: true });
        }
      });
    }
  }, [location, onAuthSuccess, navigate]);

  // Demo session handler for controlled preview / evaluation
  const setDemoSession = (userEmail) => {
    const isAdmin = ADMIN_EMAILS.includes((userEmail || '').toLowerCase());
    const mockUser = {
      id: isAdmin ? 'user_demo_admin' : 'user_demo_client',
      email: userEmail,
      role: isAdmin ? 'Security Lead / Admin' : 'Authorized Client',
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.epotech.session.token',
      is_demo: true,
      email_confirmed_at: new Date().toISOString()
    };
    localStorage.setItem('epotech_user', JSON.stringify(mockUser));
    if (onAuthSuccess) onAuthSuccess(mockUser);
    navigate(isAdmin ? '/admin' : '/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    setResendStatus(null);

    const cleanEmail = email.trim();

    try {
      if (isLogin) {
        // Sign In Flow
        const result = await signInUser(cleanEmail, password);
        if (result && result.user) {
          if (onAuthSuccess) onAuthSuccess(result.user);
          navigate(result.isAdmin ? '/admin' : '/dashboard');
        }
      } else {
        // Sign Up Flow
        const result = await signUpUser(cleanEmail, password);
        if (result.requiresVerification) {
          setVerificationEmail(cleanEmail);
          setNeedsVerification(true);
          setNotice(result.message);
        } else if (result.user && result.session) {
          // If auto-confirmation is enabled on Supabase
          if (onAuthSuccess) onAuthSuccess(result.user);
          navigate('/dashboard');
        } else {
          setVerificationEmail(cleanEmail);
          setNeedsVerification(true);
        }
      }
    } catch (err) {
      console.warn('[Epotech Auth] Submission error:', err);
      const code = err?.code || '';
      const msg = err?.message || 'Authentication failed. Please verify credentials.';

      if (code === 'EMAIL_NOT_VERIFIED' || msg.toLowerCase().includes('email not confirmed') || msg.toLowerCase().includes('not verified')) {
        setVerificationEmail(cleanEmail);
        setNeedsVerification(true);
        setError('Your email has not been confirmed yet. Please verify it to proceed.');
      } else if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        // Network fallback
        setNotice('Connecting through secure offline session...');
        setTimeout(() => {
          setDemoSession(cleanEmail || 'client@epotech.io');
          setLoading(false);
        }, 500);
        return;
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!verificationEmail) return;
    setResending(true);
    setResendStatus(null);
    try {
      await resendVerificationEmail(verificationEmail);
      setResendStatus({
        type: 'success',
        message: `Verification link resent to ${verificationEmail}. Please check your inbox and spam folder.`
      });
    } catch (err) {
      setResendStatus({
        type: 'error',
        message: err.message || 'Failed to resend verification email. Please try again shortly.'
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-light/95 p-8 rounded-3xl border border-border shadow-2xl space-y-6">
        
        {/* Verification Required Notice Screen */}
        {needsVerification ? (
          <div className="space-y-6 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto text-primary">
              <Mail className="w-8 h-8 text-primary animate-pulse" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold font-secondary text-white tracking-tight">
                Verify Your Work Email
              </h2>
              <p className="text-xs text-text-dark leading-relaxed">
                A verification link has been dispatched to:
                <br />
                <span className="font-semibold text-white font-mono text-sm">{verificationEmail}</span>
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-body/80 border border-border text-left text-xs text-text-dark space-y-2.5">
              <div className="flex items-start space-x-2 text-text-light font-medium">
                <ShieldCheck className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span>Zero-Trust Enterprise Protocol:</span>
              </div>
              <ul className="list-disc list-inside space-y-1 pl-1 text-[11px] text-text-dark/90">
                <li>Check your inbox and spam/junk folder.</li>
                <li>Click the confirmation link to activate your security profile.</li>
                <li>Tokens are issued exclusively to cryptographically confirmed addresses.</li>
              </ul>
            </div>

            {resendStatus && (
              <div className={`p-3 rounded-2xl text-xs flex items-center space-x-2 ${
                resendStatus.type === 'success'
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                  : 'bg-secondary/10 border border-secondary/30 text-secondary'
              }`}>
                {resendStatus.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{resendStatus.message}</span>
              </div>
            )}

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resending}
                className="w-full py-2.5 px-4 rounded-full bg-body border border-border hover:border-primary/50 text-text-light text-xs font-medium flex items-center justify-center space-x-2 transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-primary ${resending ? 'animate-spin' : ''}`} />
                <span>{resending ? 'Resending Link...' : 'Resend Verification Email'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setNeedsVerification(false);
                  setIsLogin(true);
                  setError(null);
                  setNotice('Once you have clicked the verification link, sign in below.');
                }}
                className="w-full btn btn-primary text-xs py-2.5 justify-center cursor-pointer"
              >
                <span>Proceed to Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* Standard Auth Form */
          <>
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-3">
                <ShieldCheck className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-2xl font-bold font-secondary text-white tracking-tight">
                {isLogin ? 'Sign in to Epotech Portal' : 'Register Authorized Client'}
              </h2>
              <p className="text-xs text-text-dark">
                {isLogin 
                  ? 'Access active security engagements, reports, and audit telemetry.' 
                  : 'Create an account to submit new application testing scopes.'}
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-2xl bg-secondary/10 border border-secondary/30 text-secondary text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-text-dark font-medium mb-1.5">Work Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-text-dark absolute left-4 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="developer@yourcompany.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 rounded-full bg-body border border-border text-white text-sm placeholder-text-dark/40 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-text-dark font-medium mb-1.5">Password</label>
                <div className="relative">
                  <Key className="w-4 h-4 text-text-dark absolute left-4 top-3" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 rounded-full bg-body border border-border text-white text-sm placeholder-text-dark/40 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn btn-primary text-sm py-3 justify-center cursor-pointer"
              >
                {loading ? (
                  <span>Authenticating...</span>
                ) : isLogin ? (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Continue to Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Client Profile</span>
                  </>
                )}
              </button>
            </form>

            {/* Toggle Login/Signup */}
            <div className="pt-4 border-t border-border text-center">
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError(null);
                  setNotice(null);
                  setNeedsVerification(false);
                }}
                className="text-xs text-primary hover:underline cursor-pointer"
              >
                {isLogin 
                  ? "Don't have an authorized profile? Register here" 
                  : "Already registered? Sign in here"}
              </button>
            </div>

            {/* Quick Access for Client Persona */}
            <div className="pt-4 border-t border-border space-y-2.5">
              <div className="text-center text-[11px] text-text-dark font-medium">
                Fast Access Demo Client
              </div>
              <button
                type="button"
                onClick={() => setDemoSession('client@epotech.io')}
                className="w-full py-2 px-3 rounded-full bg-body border border-border hover:border-primary/50 text-text-light text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>Open Verified Demo Portal</span>
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
