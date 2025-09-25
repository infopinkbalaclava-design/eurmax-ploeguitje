import React, { useState } from 'react';
import { runAllTests } from '../test/firebase-connection-test.js';

/**
 * Firebase Connection Test Component
 * Temporary component to test Firebase database connectivity
 */
const FirebaseConnectionTest = () => {
  const [testResults, setTestResults] = useState(null);
  const [testing, setTesting] = useState(false);

  const handleRunTests = async () => {
    setTesting(true);
    try {
      const results = await runAllTests();
      setTestResults(results);
    } catch (error) {
      setTestResults({
        error: error.message,
        timestamp: new Date().toISOString()
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '800px', 
      margin: '20px auto',
      fontFamily: 'monospace',
      border: '1px solid #ccc',
      borderRadius: '8px',
      backgroundColor: '#f9f9f9'
    }}>
      <h2>🔥 Firebase Database Connection Test</h2>
      
      <button 
        onClick={handleRunTests}
        disabled={testing}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          backgroundColor: testing ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: testing ? 'not-allowed' : 'pointer'
        }}
      >
        {testing ? '🔄 Testing...' : '🚀 Run Connection Tests'}
      </button>

      {testResults && (
        <div style={{ marginTop: '20px' }}>
          <h3>Test Results:</h3>
          
          {testResults.error ? (
            <div style={{ color: 'red', padding: '10px', backgroundColor: '#ffe6e6', borderRadius: '4px' }}>
              <strong>❌ Error:</strong> {testResults.error}
            </div>
          ) : (
            <>
              <div style={{ 
                padding: '10px', 
                backgroundColor: testResults.overall.success ? '#e6ffe6' : '#ffe6e6',
                borderRadius: '4px',
                marginBottom: '10px'
              }}>
                <strong>Overall Status: {testResults.overall.success ? '✅ Success' : '❌ Failed'}</strong>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <h4>🔗 Connection Test:</h4>
                <ul>
                  <li>Connected: {testResults.connection.connected ? '✅' : '❌'}</li>
                  <li>Can Write: {testResults.connection.canWrite ? '✅' : '❌'}</li>
                  <li>Can Read: {testResults.connection.canRead ? '✅' : '❌'}</li>
                </ul>
                {testResults.connection.errors.length > 0 && (
                  <div style={{ color: 'red' }}>
                    <strong>Errors:</strong>
                    <ul>
                      {testResults.connection.errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div>
                <h4>📊 Data Paths:</h4>
                <ul>
                  <li>Users: {testResults.dataPaths.users.exists ? `✅ (${testResults.dataPaths.users.count} records)` : '❌ Not found'}</li>
                  <li>Teams: {testResults.dataPaths.teams.exists ? `✅ (${testResults.dataPaths.teams.count} records)` : '❌ Not found'}</li>
                  <li>Submissions: {testResults.dataPaths.submissions.exists ? `✅ (${testResults.dataPaths.submissions.count} records)` : '❌ Not found'}</li>
                  <li>Activities: {testResults.dataPaths.activities.exists ? `✅ (${testResults.dataPaths.activities.count} records)` : '❌ Not found'}</li>
                </ul>
              </div>

              <div style={{ marginTop: '15px', fontSize: '12px', color: '#666' }}>
                Test completed at: {testResults.overall.timestamp}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default FirebaseConnectionTest;