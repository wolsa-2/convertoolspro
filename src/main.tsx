import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './photosize-design.css';

const rootElement = document.getElementById('root')!;
const appRoot = document.createElement('div');
appRoot.id = 'app-root';
appRoot.hidden = true;
rootElement.appendChild(appRoot);

createRoot(appRoot).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
