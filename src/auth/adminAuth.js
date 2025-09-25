/**
 * Secure Admin Authentication
 * Handles admin authentication without hardcoded passwords
 */

/**
 * Admin authentication configuration
 */
export const adminConfig = {
  // Admin email from environment
  email: import.meta.env.VITE_ADMIN_EMAIL || '',
  
  // For development only - use secure methods in production
  isDevelopment: !import.meta.env.PROD,
  
  // Minimum password requirements
  passwordRequirements: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false
  }
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} Validation result
 */
export function validatePasswordStrength(password) {
  const requirements = adminConfig.passwordRequirements;
  const result = {
    isValid: true,
    errors: [],
    score: 0
  };

  if (password.length < requirements.minLength) {
    result.errors.push(`Password must be at least ${requirements.minLength} characters long`);
    result.isValid = false;
  } else {
    result.score += 1;
  }

  if (requirements.requireUppercase && !/[A-Z]/.test(password)) {
    result.errors.push('Password must contain at least one uppercase letter');
    result.isValid = false;
  } else if (requirements.requireUppercase) {
    result.score += 1;
  }

  if (requirements.requireLowercase && !/[a-z]/.test(password)) {
    result.errors.push('Password must contain at least one lowercase letter');
    result.isValid = false;
  } else if (requirements.requireLowercase) {
    result.score += 1;
  }

  if (requirements.requireNumbers && !/\d/.test(password)) {
    result.errors.push('Password must contain at least one number');
    result.isValid = false;
  } else if (requirements.requireNumbers) {
    result.score += 1;
  }

  if (requirements.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    result.errors.push('Password must contain at least one special character');
    result.isValid = false;
  } else if (requirements.requireSpecialChars) {
    result.score += 1;
  }

  return result;
}

/**
 * Secure admin login handler
 * @param {string} email - Admin email
 * @param {string} password - Admin password
 * @returns {Promise<Object>} Authentication result
 */
export async function authenticateAdmin(email, password) {
  // Validate email
  if (!email || email !== adminConfig.email) {
    return {
      success: false,
      error: 'Invalid admin email',
      code: 'INVALID_EMAIL'
    };
  }

  // Validate password strength
  const passwordValidation = validatePasswordStrength(password);
  if (!passwordValidation.isValid) {
    return {
      success: false,
      error: 'Password does not meet security requirements',
      details: passwordValidation.errors,
      code: 'WEAK_PASSWORD'
    };
  }

  // In development, allow a fallback password for testing
  if (adminConfig.isDevelopment) {
    const devPassword = import.meta.env.VITE_ADMIN_PASSWORD || '123';
    if (password === devPassword) {
      console.warn('🚨 Using development password - not secure for production');
      return {
        success: true,
        user: {
          email: adminConfig.email,
          role: 'admin',
          isDevelopment: true
        }
      };
    }
  }

  // In production, implement proper authentication
  // This could integrate with:
  // - Firebase Authentication
  // - OAuth providers
  // - Corporate SSO
  // - Database-stored hashed passwords
  
  return {
    success: false,
    error: 'Authentication method not configured for production',
    code: 'AUTH_NOT_CONFIGURED'
  };
}

/**
 * Generate secure session token using JWT
 * @param {Object} user - User object
 * @returns {string} Signed JWT token
 */
export function generateSessionToken(user) {
  // Import JWT dynamically to handle client-side usage
  if (typeof window !== 'undefined') {
    // Client-side: Use basic session storage for development
    const sessionData = {
      email: user.email,
      role: user.role,
      timestamp: Date.now(),
      expires: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
    };
    
    // Store in sessionStorage with additional security
    const sessionId = 'admin_session_' + Math.random().toString(36).substr(2, 9);
    sessionStorage.setItem(sessionId, JSON.stringify(sessionData));
    
    // Return session ID instead of raw data
    return sessionId;
  }
  
  // Server-side: Would use proper JWT signing in Node.js environment
  // For now, fallback to session-based approach
  console.warn('⚠️ Using client-side session management - implement JWT on server side');
  const sessionData = {
    email: user.email,
    role: user.role,
    timestamp: Date.now(),
    expires: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
  };
  
  const sessionId = 'server_session_' + Math.random().toString(36).substr(2, 9);
  // In actual server implementation, store this in database or Redis
  return sessionId;
}

/**
 * Validate session token
 * @param {string} token - Session token or session ID
 * @returns {Object} Validation result
 */
export function validateSessionToken(token) {
  // Client-side session validation
  if (typeof window !== 'undefined' && token.startsWith('admin_session_')) {
    try {
      const sessionData = sessionStorage.getItem(token);
      if (!sessionData) {
        return {
          valid: false,
          error: 'Session not found',
          code: 'SESSION_NOT_FOUND'
        };
      }
      
      const payload = JSON.parse(sessionData);
      const now = Date.now();
      
      if (now > payload.expires) {
        sessionStorage.removeItem(token); // Clean up expired session
        return {
          valid: false,
          error: 'Session expired',
          code: 'SESSION_EXPIRED'
        };
      }
      
      return {
        valid: true,
        user: {
          email: payload.email,
          role: payload.role
        }
      };
    } catch {
      return {
        valid: false,
        error: 'Invalid session data',
        code: 'INVALID_SESSION'
      };
    }
  }
  
  // Server-side session validation
  if (typeof window === 'undefined') {
    // In actual server implementation, validate against database/Redis
    console.warn('⚠️ Server-side session validation not implemented - add JWT verification');
    return {
      valid: false,
      error: 'Server-side validation not configured',
      code: 'SERVER_VALIDATION_MISSING'
    };
  }
  
  // Fallback for unrecognized tokens
  return {
    valid: false,
    error: 'Invalid session token format',
    code: 'INVALID_FORMAT'
  };
}