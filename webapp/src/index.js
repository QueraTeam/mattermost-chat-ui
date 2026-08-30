import manifest from './manifest';
import './style.scss';

function detectDarkTheme() {
  try {
    const el = document.getElementById('app-content') || document.getElementById('root') || document.body;
    if (!el) return;

    // 1. Check Mattermost CSS variables
    const channelBg = window.getComputedStyle(document.body).getPropertyValue('--center-channel-bg') || '';
    if (channelBg.trim().startsWith('#')) {
      const hex = channelBg.trim().slice(1);
      if (hex.length === 6) {
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        if ((0.2126 * r + 0.7152 * g + 0.0722 * b) < 140) {
          document.body.classList.remove('mm-chat-ui--light-theme');
          document.body.classList.add('mm-chat-ui--dark-theme');
          return;
        }
      }
    }

    // 2. Safe parsing of computed background color (handles transparent / rgba)
    const bg = getComputedStyle(el).backgroundColor;
    if (bg && bg.includes('(')) {
      const parts = bg.split('(')[1].split(')')[0].split(',').map((s) => parseFloat(s.trim()));
      if (parts.length >= 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
        // Skip fully transparent containers
        if (!(parts.length === 4 && parts[3] === 0)) {
          const luma = 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2];
          if (luma < 140) {
            document.body.classList.remove('mm-chat-ui--light-theme');
            document.body.classList.add('mm-chat-ui--dark-theme');
            return;
          }
        }
      }
    }

    // 3. Fallback to classes or OS dark-mode preference
    if (
      document.body.classList.contains('theme--dark') ||
      document.documentElement.getAttribute('data-theme') === 'dark' ||
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
    ) {
      document.body.classList.remove('mm-chat-ui--light-theme');
      document.body.classList.add('mm-chat-ui--dark-theme');
    } else {
      document.body.classList.remove('mm-chat-ui--dark-theme');
      document.body.classList.add('mm-chat-ui--light-theme');
    }
  } catch (err) {
    document.body.classList.remove('mm-chat-ui--dark-theme');
    document.body.classList.add('mm-chat-ui--light-theme');
  }
}

class MattermostChatUIPlugin {
  initialize() {
    detectDarkTheme();
    this.interval = setInterval(detectDarkTheme, 3000);
  }

  uninitialize() {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
}

window.registerPlugin(manifest.id, new MattermostChatUIPlugin());
