import { Link } from 'react-router-dom';
import { Shield, Github, Twitter, Globe } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <Shield className="w-6 h-6 text-cyan-400" />
              <span className="text-lg font-bold gradient-cyber-text">CyberMind</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              A community-driven platform for cybersecurity knowledge sharing, CTF writeups, and attack analysis.
            </p>
            <div className="flex gap-3 mt-4">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-cyan-400 transition-colors">
                <Github className="w-5 h-5" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-cyan-400 transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-500 hover:text-cyan-400 transition-colors">
                <Globe className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">Content</h3>
            <ul className="space-y-2">
              {[
                { to: '/articles?type=article', label: 'Articles' },
                { to: '/articles?type=ctf-writeup', label: 'CTF Writeups' },
                { to: '/articles?type=attack-analysis', label: 'Attack Analysis' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-gray-400 hover:text-cyan-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">Platform</h3>
            <ul className="space-y-2">
              {[
                { to: '/register', label: 'Get Started' },
                { to: '/login', label: 'Sign In' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-gray-400 hover:text-cyan-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} CyberMind. Built for the security community.</p>
        </div>
      </div>
    </footer>
  );
}
