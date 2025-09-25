import React, { useEffect, useState } from 'react';
import './LoadingScreen.css';
import logo from '../assets/react.svg'; // Replace with Euramax logo path

const LoadingScreen = ({ isVisible }) => {
  return (
    <div className={`loading-screen ${isVisible ? 'visible' : 'hidden'}`}>
      <div className="logo-container">
        <img src={logo} alt="Euramax Logo" className="logo" />
      </div>
    </div>
  );
};

export default LoadingScreen;
