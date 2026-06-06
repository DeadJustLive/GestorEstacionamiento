// @kind(module)
// @contract(in: DOM element -> out: React app mount)
// @scope(core)
// @compose(App)
// @platform(pwa)

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { App } from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
