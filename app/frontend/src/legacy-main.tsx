import { createRoot } from 'react-dom/client';
import { App } from './LegacyApp.tsx';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(<App />);
