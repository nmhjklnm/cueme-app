const CONSOLE_URL = 'http://localhost:3000';
const RETRY_INTERVAL = 3000;
const MAX_RETRIES = 10;

let retryCount = 0;

async function checkConsoleAvailability() {
  try {
    const response = await fetch(CONSOLE_URL, { 
      method: 'HEAD',
      mode: 'no-cors'
    });
    return true;
  } catch (error) {
    return false;
  }
}

async function loadConsole() {
  const statusEl = document.getElementById('status');
  
  const isAvailable = await checkConsoleAvailability();
  
  if (isAvailable) {
    const iframe = document.createElement('iframe');
    iframe.src = CONSOLE_URL;
    iframe.allow = 'clipboard-read; clipboard-write';
    
    iframe.onload = () => {
      document.querySelector('.loading').style.display = 'none';
    };
    
    iframe.onerror = () => {
      showError('Failed to load console interface');
    };
    
    document.getElementById('app').appendChild(iframe);
    
    if (window.electronAPI) {
      const appInfo = await window.electronAPI.getAppInfo();
      console.log('CueMe App Info:', appInfo);
      
      const dbExists = await window.electronAPI.checkDbExists();
      if (!dbExists) {
        console.warn('Database not found at expected location');
      }
    }
  } else {
    if (retryCount < MAX_RETRIES) {
      retryCount++;
      statusEl.innerHTML = `
        <div class="info">
          <p><strong>Waiting for cue-console...</strong></p>
          <p>Make sure cue-console is running on port 3000</p>
          <p>Run: <code>npm install -g cue-console && cue-console start</code></p>
          <p>Retry attempt ${retryCount}/${MAX_RETRIES}</p>
        </div>
      `;
      setTimeout(loadConsole, RETRY_INTERVAL);
    } else {
      showError('Could not connect to cue-console. Please ensure it is running on http://localhost:3000');
    }
  }
}

function showError(message) {
  const statusEl = document.getElementById('status');
  statusEl.innerHTML = `
    <div class="error">
      <p><strong>Error:</strong> ${message}</p>
      <p style="margin-top: 0.5rem;">Please start cue-console:</p>
      <pre style="margin-top: 0.5rem; padding: 0.5rem; background: #991b1b; border-radius: 0.25rem;">npm install -g cue-console
cue-console start</pre>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  loadConsole();
});
