import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  const errDiv = document.createElement('div');
  errDiv.style.color = 'white';
  errDiv.style.background = 'black';
  errDiv.style.padding = '20px';
  errDiv.innerText = 'CRITICAL ERROR: DOM root not found.';
  document.body.appendChild(errDiv);
} else {
  try {
    const root = createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (err: any) {
    console.error("React Boot Failure:", err);
    rootElement.innerHTML = `
      <div style="background: #000; color: #CE1126; height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: monospace; text-align: center; padding: 20px;">
        <h1 style="font-size: 2rem; border: 1px solid #CE1126; padding: 20px;">RUNTIME SYNC ERROR</h1>
        <p style="margin-top: 20px; color: #666; max-width: 500px;">${err?.message || "Unknown Initialization Error"}</p>
        <button onclick="location.reload()" style="margin-top: 30px; background: #fff; color: #000; padding: 10px 20px; border: none; cursor: pointer; font-weight: bold;">RE-ESTABLISH LINK</button>
      </div>
    `;
  }
}