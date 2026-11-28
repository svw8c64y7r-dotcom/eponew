import { supabase, isSupabaseConfigured } from './supabase';

export const ADMIN_EMAILS = [
  'admin@epoteck.com',
  'sriragavsurya@gmail.com'
];

/**
 * Validates whether a user's email address has been verified.
 * Strictly verifies `email_confirmed_at` or `confirmed_at` for production Supabase accounts.
 */
export function isUserVerified(user) {
  if (!user) return false;
  
  // Explicit demo persona exception strictly for isolated preview testing
  if (user.is_demo === true) return true;

  // Real Supabase user verification: check timestamp of confirmation
  const confirmedAt = user.email_confirmed_at || user.confirmed_at;
  if (confirmedAt && typeof confirmedAt === 'string' && confirmedAt.trim().length > 0) {
    return true;
  }

  // Check Supabase metadata claims
  if (user.app_metadata?.email_verified === true || user.user_metadata?.email_verified === true) {
    return true;
  }

  return false;
}

/**
 * Evaluates Role-Based Access Control (RBAC).
 * Prioritizes cryptographically signed claims in app_metadata, with designated admin email verification.
 */
export function isAdminUser(user) {
  if (!user) return false;

  // 1. Check cryptographically signed Supabase JWT app_metadata claims
  if (user.app_metadata && user.app_metadata.role === 'admin') {
    return true;
  }
  if (user.app_metadata && user.app_metadata.claims_admin === true) {
    return true;
  }

  // 2. Verified admin email check
  const email = (user.email || '').toLowerCase().trim();
  if (email && ADMIN_EMAILS.includes(email)) {
    return true;
  }

  return false;
}

/**
 * Registers a new client with Supabase Auth and enforces verification.
 */
export async function signUpUser(email, password, metadata = {}) {
  const cleanEmail = email.trim();
  
  if (!isSupabaseConfigured) {
    // Mock simulation for environments without configured Supabase credentials
    return {
      user: {
        id: `user_${Date.now()}`,
        email: cleanEmail,
        is_demo: false,
        email_confirmed_at: null
      },
      requiresVerification: true,
      message: 'Verification email dispatched. Please check your inbox before logging in.'
    };
  }

  const redirectUrl = typeof window !== 'undefined' ? `${window.location.origin}/auth` : undefined;

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: metadata,
      emailRedirectTo: redirectUrl
    }
  });

  if (error) {
    throw error;
  }

  // If user was created and email confirmation is required (email_confirmed_at is null and no session)
  const isVerified = isUserVerified(data.user);
  const requiresVerification = !isVerified && !data.session;

  return {
    user: data.user,
    session: data.session,
    requiresVerification,
    message: requiresVerification
      ? 'Verification link sent to your inbox. You must verify before signing in.'
      : 'Account created successfully.'
  };
}

/**
 * Authenticates user credentials with email verification verification.
 * Blocks unverified accounts from creating active sessions or accessing tokens.
 */
export async function signInUser(email, password) {
  const cleanEmail = email.trim();

  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Please use Demo Client access or configure .env');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password
  });

  if (error) {
    // Handle Supabase's built-in "Email not confirmed" error
    const msg = error.message || '';
    if (msg.toLowerCase().includes('email not confirmed') || msg.toLowerCase().includes('not verified')) {
      const unverifiedErr = new Error('Email verification required. Please check your inbox and verify your email.');
      unverifiedErr.code = 'EMAIL_NOT_VERIFIED';
      throw unverifiedErr;
    }
    throw error;
  }

  const user = data?.user;
  const session = data?.session;

  if (!user) {
    throw new Error('No user data returned from authentication provider.');
  }

  // Enforce verified status
  if (!isUserVerified(user)) {
    // Immediately terminate unverified session
    await supabase.auth.signOut();
    localStorage.removeItem('epotech_user');
    
    const unverifiedErr = new Error('Email verification required. Please click the confirmation link in your email before logging in.');
    unverifiedErr.code = 'EMAIL_NOT_VERIFIED';
    throw unverifiedErr;
  }

  // User is verified: construct standardized session object with bearer token
  const authenticatedUser = {
    ...user,
    token: session?.access_token || '',
    role: isAdminUser(user) ? 'admin' : 'client'
  };

  localStorage.setItem('epotech_user', JSON.stringify(authenticatedUser));
  return {
    user: authenticatedUser,
    session,
    isAdmin: isAdminUser(user)
  };
}

/**
 * Resends the Supabase signup verification email.
 */
export async function resendVerificationEmail(email) {
  const cleanEmail = email.trim();
  if (!isSupabaseConfigured) {
    return { success: true, message: 'Simulated verification email resent.' };
  }

  const redirectUrl = typeof window !== 'undefined' ? `${window.location.origin}/auth` : undefined;
  const { data, error } = await supabase.auth.resend({
    type: 'signup',
    email: cleanEmail,
    options: {
      emailRedirectTo: redirectUrl
    }
  });

  if (error) throw error;
  return { success: true, data };
}

/**
 * Logs out the current session across Supabase and local storage.
 */
export async function logoutUser() {
  localStorage.removeItem('epotech_user');
  if (isSupabaseConfigured) {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('[Epotech Auth] Error during Supabase signout:', e);
    }
  }
}

/**
 * Safely reads the currently authenticated user from localStorage.
 */
export function getStoredUser() {
  try {
    const raw = localStorage.getItem('epotech_user');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

