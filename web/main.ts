import { createElement, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles.css';

const container = document.getElementById('root');
if (!container) throw new Error('Elemento root ausente.');
createRoot(container).render(createElement(StrictMode, null, createElement(App)));
