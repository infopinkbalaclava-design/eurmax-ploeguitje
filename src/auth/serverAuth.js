/**
 * Server-side JWT Authentication
 * Use this for production server-side authentication
 * Run in Node.js environment with proper environment variables
 */

const jwt = require('jsonwebtoken');
const crypto = require('crypto');

/**
 * Server configuration
 */
const serverConfig = {
  jwtSecret: process.env.JWT_SECRET || generateSecureSecret(),
  tokenExpiry: process.env.TOKEN_EXPIRY || '24h',
  algorithm: 'HS256'
};

/**
 * Generate a secure random secret if none provided
 * @returns {string} Secure random secret
 */
function generateSecureSecret() {
  console.warn('⚠️ No JWT_SECRET provided, generating random secret (will invalidate on restart)');
  return crypto.randomBytes(64).toString('hex');
}

/**
 * Generate secure JWT token
 * @param {Object} user - User object
 * @returns {string} Signed JWT token
 */
function generateJWTToken(user) {
  const payload = {
    email: user.email,
    role: user.role,
    iat: Math.floor(Date.now() / 1000)
  };
  
  return jwt.sign(payload, serverConfig.jwtSecret, {
    algorithm: serverConfig.algorithm,
    expiresIn: serverConfig.tokenExpiry
  });
}

/**
 * Validate JWT token
 * @param {string} token - JWT token to validate
 * @returns {Object} Validation result
 */
function validateJWTToken(token) {
  try {
    const decoded = jwt.verify(token, serverConfig.jwtSecret);
    return {
      valid: true,
      user: {
        email: decoded.email,
        role: decoded.role
      },
      expires: new Date(decoded.exp * 1000)
    };
  } catch (error) {
    let errorCode = 'INVALID_TOKEN';
    if (error.name === 'TokenExpiredError') {
      errorCode = 'TOKEN_EXPIRED';
    } else if (error.name === 'JsonWebTokenError') {
      errorCode = 'MALFORMED_TOKEN';
    }
    
    return {
      valid: false,
      error: error.message,
      code: errorCode
    };
  }
}

/**
 * Middleware for Express.js to validate JWT tokens
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
function authenticateJWTMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({
      error: 'Access token required',
      code: 'NO_TOKEN'
    });
  }
  
  const validation = validateJWTToken(token);
  if (!validation.valid) {
    return res.status(403).json({
      error: validation.error,
      code: validation.code
    });
  }
  
  req.user = validation.user;
  next();
}

/**
 * Admin authentication with password hashing
 * @param {string} email - Admin email
 * @param {string} password - Admin password
 * @param {string} hashedPassword - Stored hashed password
 * @returns {Promise<Object>} Authentication result
 */
async function authenticateAdminServer(email, password, hashedPassword) {
  const bcrypt = require('bcrypt');
  
  try {
    const isValid = await bcrypt.compare(password, hashedPassword);
    if (!isValid) {
      return {
        success: false,
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      };
    }
    
    const user = { email, role: 'admin' };
    const token = generateJWTToken(user);
    
    return {
      success: true,
      user,
      token,
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    };
  } catch (error) {
    return {
      success: false,
      error: 'Authentication failed',
      code: 'AUTH_ERROR'
    };
  }
}

/**
 * Hash password for storage
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
async function hashPassword(password) {
  const bcrypt = require('bcrypt');
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
}

module.exports = {
  generateJWTToken,
  validateJWTToken,
  authenticateJWTMiddleware,
  authenticateAdminServer,
  hashPassword,
  serverConfig
};