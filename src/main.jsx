import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// The built page already contains its HTML. The development server's page does not.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
