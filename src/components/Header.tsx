import './Header.css';

const NAV_ITEMS = ['Spot', 'Perp', 'Liquidity', 'Portfolio', 'Analytics', 'Help', 'Logs'] as const;

type NavItem = (typeof NAV_ITEMS)[number];

interface HeaderProps {
  activeNav: NavItem;
  onNavChange: (tab: NavItem) => void;
}

export function Header({ activeNav, onNavChange }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-inner">
        <a href="https://alpha.deriverse.io" className="logo" target="_blank" rel="noopener noreferrer">
          deriverse
        </a>
        <nav className="nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item}
              className={`nav-item ${activeNav === item ? 'active' : ''}`}
              onClick={() => onNavChange(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="icon-btn" title="Settings" aria-label="Settings">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          </button>
          <button type="button" className="lang-btn" aria-label="Language">
            EN
          </button>
          <button type="button" className="btn-connect">
            Connect Wallet
          </button>
        </div>
      </div>
    </header>
  );
}
