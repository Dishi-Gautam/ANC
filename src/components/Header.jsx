import './Header.css'

function Header() {
  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-btn">
          <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
            <path d="M1 1H19M1 7H19M1 13H19" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span>Menu</span>
        </button>
        <div className="logo">
          <div className="logo-icon">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <circle cx="20" cy="20" r="19" stroke="white" strokeWidth="2"/>
              <path d="M20 8C13.4 8 8 13.4 8 20C8 26.6 13.4 32 20 32C20 32 20 8 20 8Z" fill="white"/>
            </svg>
          </div>
          <div className="logo-text">
            <span className="logo-name">linea<br/>light</span>
            <span className="logo-sub">group</span>
          </div>
        </div>
      </div>
      <div className="search-bar">
        <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="11" cy="11" r="7" stroke="#888" strokeWidth="2"/>
          <path d="M16 16L20 20" stroke="#888" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <input type="text" placeholder="Search product or code" />
      </div>
      <div className="header-right">
        <button className="lang-btn">
          <span>EN</span>
          <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
            <path d="M1 1.5L6 6.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <button className="contact-btn">Contact us</button>
      </div>
    </header>
  )
}

export default Header
