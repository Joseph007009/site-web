import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
    <div className="font-mono text-cyber-600 text-8xl font-bold mb-4 text-glow">404</div>
    <h1 className="text-2xl font-semibold text-dark-300 mb-2">Page Not Found</h1>
    <p className="text-dark-600 mb-8">The resource you're looking for doesn't exist or has been moved.</p>
    <div className="terminal max-w-sm w-full text-left mb-8">
      <span className="text-dark-600">$ </span>
      <span className="text-green-400">curl</span>
      <span className="text-dark-400"> {window.location.pathname}</span>
      <br />
      <span className="text-red-400">404 Not Found</span>
    </div>
    <Link to="/" className="btn-primary">
      ← Back to Home
    </Link>
  </div>
);

export default NotFound;
