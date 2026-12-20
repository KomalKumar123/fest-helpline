import { Link, NavLink, Route, Routes } from 'react-router-dom';
import DeskPage from './pages/DeskPage.jsx';
import DeskTicketPage from './pages/DeskTicketPage.jsx';
import HelpPage from './pages/HelpPage.jsx';
import HomePage from './pages/HomePage.jsx';
import TrackPage from './pages/TrackPage.jsx';

export default function App() {
  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">Fest Helpline</Link>
        <nav>
          <NavLink to="/help">Get help</NavLink>
          <NavLink to="/track">Track ticket</NavLink>
          <NavLink to="/desk">Organisers</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/track" element={<TrackPage />} />
        <Route path="/desk" element={<DeskPage />} />
        <Route path="/desk/:id" element={<DeskTicketPage />} />
        <Route path="*" element={<main><h1>Page not found</h1><Link to="/">Go to the home page</Link></main>} />
      </Routes>
    </>
  );
}
