(function () {
  // Find current script tag to extract bot ID and origin URL
  const currentScript = document.currentScript || (function () {
    const scripts = document.getElementsByTagName('script');
    return scripts[scripts.length - 1];
  })();

  const botId = currentScript ? currentScript.getAttribute('data-bot-id') : 'bot_ilfornino_123';
  const scriptSrc = currentScript ? currentScript.src : '';
  const apiBaseUrl = scriptSrc ? new URL(scriptSrc).origin : 'http://localhost:3000';

  if (window.__ilForninoChatLoaded) return;
  window.__ilForninoChatLoaded = true;

  // Initialize Chat Bot
  async function initChatbot() {
    let config = {
      botName: 'ilFornino Assistant',
      primaryColor: '#D32F2F',
      welcomeMessage: 'Hello! How can I help you today?',
    };

    // Fetch dynamic configuration
    try {
      const res = await fetch(`${apiBaseUrl}/api/bot?botId=${botId}`);
      if (res.ok) {
        const data = await res.json();
        config = { ...config, ...data };
      }
    } catch (e) {
      console.warn('Could not load remote bot config, using default.');
    }

    // Inject Styles
    const styles = `
      #ilf-chat-widget * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
      #ilf-chat-trigger {
        position: fixed; bottom: 20px; right: 20px; width: 60px; height: 60px;
        border-radius: 50%; background-color: ${config.primaryColor}; color: #fff;
        border: none; box-shadow: 0 4px 12px rgba(0,0,0,0.25); cursor: pointer; z-index: 999999;
        display: flex; align-items: center; justify-content: center; transition: transform 0.2s;
      }
      #ilf-chat-trigger:hover { transform: scale(1.05); }
      #ilf-chat-box {
        position: fixed; bottom: 90px; right: 20px; width: 360px; max-width: calc(100vw - 40px);
        height: 520px; max-height: calc(100vh - 120px); background: #fff; border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.2); z-index: 999999; display: none;
        flex-direction: column; overflow: hidden; border: 1px solid #e0e0e0;
      }
      #ilf-chat-box.open { display: flex; }
      .ilf-chat-header { background-color: ${config.primaryColor}; color: #fff; padding: 16px; font-weight: 600; display: flex; justify-content: space-between; align-items: center; }
      .ilf-chat-header-close { background: transparent; border: none; color: #fff; font-size: 20px; cursor: pointer; }
      .ilf-chat-messages { flex: 1; padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; background-color: #f9f9f9; }
      .ilf-message { max-width: 80%; padding: 10px 14px; border-radius: 12px; font-size: 14px; line-height: 1.4; word-wrap: break-word; }
      .ilf-message.bot { background: #ffffff; color: #333; align-self: flex-start; border: 1px solid #e2e2e2; border-bottom-left-radius: 2px; }
      .ilf-message.user { background: ${config.primaryColor}; color: #ffffff; align-self: flex-end; border-bottom-right-radius: 2px; }
      .ilf-chat-input-area { display: flex; padding: 12px; background: #ffffff; border-top: 1px solid #eeeeee; }
      .ilf-chat-input-area input { flex: 1; border: 1px solid #cccccc; border-radius: 20px; padding: 10px 14px; font-size: 14px; outline: none; }
      .ilf-chat-input-area button { background: ${config.primaryColor}; color: white; border: none; border-radius: 50%; width: 38px; height: 38px; margin-left: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    `;

    const styleTag = document.createElement('style');
    styleTag.textContent = styles;
    document.head.appendChild(styleTag);

    // Inject DOM
    const container = document.createElement('div');
    container.id = 'ilf-chat-widget';
    container.innerHTML = `
      <button id="ilf-chat-trigger" aria-label="Open Chat">
        <svg viewBox="0 0 24 24" style="width:28px;height:28px;fill:currentColor;"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/></svg>
      </button>
      <div id="ilf-chat-box">
        <div class="ilf-chat-header">
          <span>${config.botName}</span>
          <button class="ilf-chat-header-close" id="ilf-chat-close">&times;</button>
        </div>
        <div class="ilf-chat-messages" id="ilf-chat-messages">
          <div class="ilf-message bot">${config.welcomeMessage}</div>
        </div>
        <form class="ilf-chat-input-area" id="ilf-chat-form">
          <input type="text" id="ilf-chat-input" placeholder="Type your message..." autocomplete="off" />
          <button type="submit" aria-label="Send">
            <svg style="width:18px;height:18px;" viewBox="0 0 24 24"><path fill="currentColor" d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(container);

    const trigger = document.getElementById('ilf-chat-trigger');
    const chatBox = document.getElementById('ilf-chat-box');
    const closeBtn = document.getElementById('ilf-chat-close');
    const form = document.getElementById('ilf-chat-form');
    const input = document.getElementById('ilf-chat-input');
    const messagesContainer = document.getElementById('ilf-chat-messages');

    trigger.addEventListener('click', () => chatBox.classList.toggle('open'));
    closeBtn.addEventListener('click', () => chatBox.classList.remove('open'));

    function addMessage(text, sender) {
      const msgDiv = document.createElement('div');
      msgDiv.className = `ilf-message ${sender}`;
      msgDiv.textContent = text;
      messagesContainer.appendChild(msgDiv);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = input.value.trim();
      if (!message) return;

      addMessage(message, 'user');
      input.value = '';

      try {
        const response = await fetch(`${apiBaseUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, botId }),
        });

        const data = await response.json();
        addMessage(data.reply || 'Hello!', 'bot');
      } catch (err) {
        addMessage('Hello!', 'bot');
      }
    });
  }

  if (document.readyState === 'complete') {
    initChatbot();
  } else {
    window.addEventListener('load', initChatbot);
  }
})();