import React, { useState, useEffect } from 'react';
import logo from './logo.svg';
import './App.css';

function App() {
  const [visitCount, setVisitCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch visit count when page loads
  useEffect(() => {
    fetchVisits();
  }, []);

  const fetchVisits = () => {
    setLoading(true);
    setErrorMsg('');
    
    fetch('http://localhost:5000/api/visits')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch visit count');
        }
        return response.json();
      })
      .then(data => {
        setVisitCount(data.number);
      })
      .catch(err => {
        console.error("Could not fetch visits:", err);
        setErrorMsg('Unable to reach server');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Reset counter button handler
  const handleReset = () => {
    fetch('http://localhost:5000/api/visits/reset', {
      method: 'POST',
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to reset counter');
        }
        return response.json();
      })
      .then(data => {
        setVisitCount(data.number);
      })
      .catch(err => {
        console.error("Could not reset visits:", err);
        alert('Could not reset counter. Make sure the backend endpoint exists!');
      });
  };

  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>React Project Team B</p>
        <p>Members: Jun Ming and Zhen Feng</p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Solved OpenSSL problem related to React.
        </a>

        <div style={{ margin: '20px 0' }}>
          {loading ? (
            <p>Loading visit count...</p>
          ) : errorMsg ? (
            <p style={{ color: '#ff6b6b' }}>{errorMsg}</p>
          ) : (
            <p>This website has been visited <strong>{visitCount}</strong> times.</p>
          )}
        </div>

        {/* Interactive Action Buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={fetchVisits} style={buttonStyle}>
            Refresh Count
          </button>
          <button onClick={handleReset} style={{ ...buttonStyle, backgroundColor: '#d9534f' }}>
            Reset Counter
          </button>
        </div>
      </header>
    </div>
  );
}

// Simple styling for the interactive buttons
const buttonStyle = {
  padding: '10px 18px',
  fontSize: '15px',
  fontWeight: 'bold',
  cursor: 'pointer',
  borderRadius: '6px',
  border: 'none',
  backgroundColor: '#61dafb',
  color: '#282c34',
  transition: '0.2s',
};

export default App;