import React, { useState } from 'react';
import { authenticateAdmin, validatePasswordStrength } from '../auth/adminAuth.js';

/**
 * Secure Admin Login Component
 * Replaces hardcoded password authentication with secure methods
 */
const SecureAdminLogin = ({ onLogin, onCancel }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordValidation, setPasswordValidation] = useState(null);

  const handlePasswordChange = (value) => {
    setPassword(value);
    setError('');
    
    // Real-time password validation
    if (value.length > 0) {
      const validation = validatePasswordStrength(value);
      setPasswordValidation(validation);
    } else {
      setPasswordValidation(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await authenticateAdmin(email, password);
      
      if (result.success) {
        // Call parent component's login handler
        onLogin(result.user);
      } else {
        setError(result.error);
        if (result.details) {
          setError(result.error + ': ' + result.details.join(', '));
        }
      }
    } catch (err) {
      setError('Authentication failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: '400px',
      margin: '20px auto',
      padding: '20px',
      border: '1px solid #ccc',
      borderRadius: '8px',
      backgroundColor: '#f9f9f9',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
        🔐 Secure Admin Login
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Admin Email:
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
            placeholder="Enter admin email"
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Password:
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => handlePasswordChange(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
            placeholder="Enter secure password"
          />
          
          {/* Password strength indicator */}
          {passwordValidation && (
            <div style={{ marginTop: '5px' }}>
              {passwordValidation.isValid ? (
                <div style={{ color: 'green', fontSize: '12px' }}>
                  ✅ Password meets security requirements
                </div>
              ) : (
                <div style={{ color: 'red', fontSize: '12px' }}>
                  ❌ Password issues:
                  <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                    {passwordValidation.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <div style={{
            padding: '10px',
            backgroundColor: '#ffe6e6',
            border: '1px solid #ff9999',
            borderRadius: '4px',
            color: '#cc0000',
            marginBottom: '15px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="submit"
            disabled={loading || !passwordValidation?.isValid}
            style={{
              flex: 1,
              padding: '10px',
              backgroundColor: (loading || !passwordValidation?.isValid) ? '#ccc' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              cursor: (loading || !passwordValidation?.isValid) ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? '🔄 Authenticating...' : '🔐 Login'}
          </button>
          
          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              padding: '10px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        </div>
      </form>

      <div style={{
        marginTop: '15px',
        padding: '10px',
        backgroundColor: '#e9ecef',
        borderRadius: '4px',
        fontSize: '12px'
      }}>
        <strong>🛡️ Security Notes:</strong>
        <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
          <li>Passwords are validated for strength</li>
          <li>Development mode allows fallback authentication</li>
          <li>Production requires proper authentication setup</li>
          <li>Sessions expire after 24 hours</li>
        </ul>
      </div>
    </div>
  );
};

export default SecureAdminLogin;