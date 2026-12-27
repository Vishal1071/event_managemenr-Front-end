import { Link } from 'react-router-dom'

function Footer() {
  return (
    <>
      <footer className="footer">
      <div className="footer-container">
        <p>© {new Date().getFullYear()} Event Management. All rights reserved.</p>
        <div className="footer-links">
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/gallery">Gallery</Link>
        </div>
      </div>
    </footer>
    </>
  )
}

export default Footer
