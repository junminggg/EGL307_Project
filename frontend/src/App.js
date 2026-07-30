import React, { useState, useEffect } from 'react';
import logo from './logo.svg';
import './App.css';

function App() {
  const [visitCount, setVisitCount] = useState(0);

  useEffect(() => {
    // This fetches the count from your Express server container
    fetch('http://localhost:5000/api/visits')
      .then(response => response.json())
      .then(data => setVisitCount(data.number))
      .catch(err => console.error("Could not fetch visits:", err));
  }, []); // The empty array ensures this runs exactly once when the page loads

  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>React Project Team A </p>
        <p>members :Chang KK and Johnson</p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Solved OpenSSL problem related to React. 
        </a>
        <p>This website has been visited <strong>{visitCount}</strong> times.</p>
      </header>
    </div>
  );
}

export default App;