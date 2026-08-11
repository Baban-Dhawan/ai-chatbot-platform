(function () {
  // 1. Get the current script tag and botId
  const scriptTag = document.currentScript || document.querySelector('script[data-bot-id]');
  if (!scriptTag) return;

  const botId = scriptTag.getAttribute('data-bot-id');
  if (!botId) return;

  const baseUrl = new URL(scriptTag.src).origin;

  // 2. Remove existing widget if re-rendered (for Next.js Live Preview)
  const existingWidget = document.getElementById(`ilf-widget-container-${botId}`);
  if (existingWidget) {
    existingWidget.remove();
  }

  const existingStyle = document.getElementById(`ilf-custom-style-${botId}`);
  if (existingStyle) {
    existingStyle.remove();
  }

  // 3. Fetch bot configuration from API
  fetch(`${baseUrl}/api/bot?botId=${botId}`)
    .then((res) => res.json())
    .then((config) => {
      if (!config || config.botActive === false) return;

      // Extract options with sensible fallbacks
      const themeColor = config.themeColor || '#4F46E5';
      const textColor = config.textColor || '#1E293B';
      const bgColor = config.bgColor || '#FFFFFF';
      const position = config.position || 'bottom-right';
      const padding = config.padding ? `${config.padding}px` : '16px';
      const iconPadding = config.iconPadding ? `${config.iconPadding}px` : '12px';
      const customCss = config.customCss || '';
      const welcomeMessage = config.welcomeMessage || 'Hello! How can I help you?';

      // 4. Position Logic
      let positionStyles = 'bottom: 20px; right: 20px;';
      if (position === 'bottom-left') positionStyles = 'bottom: 20px; left: 20px;';
      if (position === 'top-right') positionStyles = 'top: 20px; right: 20px;';
      if (position === 'top-left') positionStyles = 'top: 20px; left: 20px;';

      // 5. Inject Dynamic Custom CSS Tag
      const styleElement = document.createElement('style');
      styleElement.id = `ilf-custom-style-${botId}`;
      styleElement.innerHTML = `
        .ilf-widget-wrapper {
          position: fixed;
          z-index: 999999;
          ${positionStyles}
          font-family: system-ui, -apple-system, sans-serif;
        }

        .ilf-trigger-btn {
          background-color: ${themeColor} !important;
          padding: ${iconPadding} !important;
          border-radius: 50%;
          box-shadow: 0 4px 14px rgba(0,0,0,0.15);
          cursor: pointer;
          border: none;
          outline: none;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s;
        }

        .ilf-trigger-btn:hover {
          transform: scale(1.05);
        }

        .ilf-chat-window {
          display: none;
          flex-direction: column;
          width: 350px;
          height: 480px;
          background-color: ${bgColor} !important;
          color: ${textColor} !important;
          padding: ${padding} !important;
          border-radius: 16px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.15);
          border: 1px solid rgba(0,0,0,0.08);
          margin-bottom: 12px;
        }

        .ilf-chat-window.open {
          display: flex;
        }

        .ilf-chat-header {
          background-color: ${themeColor} !important;
          color: #ffffff;
          padding: 12px 16px;
          border-radius: 12px 12px 0 0;
          font-weight: bold;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        /* Inject User's Custom CSS Override */
        ${customCss}
      `;
      document.head.appendChild(styleElement);

      // 6. Create Widget DOM Container
      const container = document.createElement('div');
      container.id = `ilf-widget-container-${botId}`;
      container.className = 'ilf-widget-wrapper';

      container.innerHTML = `
        <div id="ilf-chat-box-${botId}" class="ilf-chat-window">
          <div class="ilf-chat-header">
            <span>${config.botName || 'Chat Assistant'}</span>
            <button id="ilf-close-${botId}" style="background:none;border:none;color:#fff;cursor:pointer;font-size:16px;">✕</button>
          </div>
          <div style="flex: 1; padding: 12px; overflow-y: auto; font-size: 14px;" id="ilf-messages-${botId}">
            <div style="background: rgba(0,0,0,0.05); padding: 8px 12px; border-radius: 8px; margin-bottom: 8px; max-width: 80%;">
              ${welcomeMessage}
            </div>
          </div>
          <div style="padding: 8px; border-top: 1px solid rgba(0,0,0,0.08); display: flex; gap: 6px;">
            <input type="text" placeholder="Type a message..." style="flex:1; padding: 8px; border: 1px solid #ccc; border-radius: 6px; outline: none; font-size: 13px;" />
            <button style="background: ${themeColor}; color: #fff; border: none; padding: 8px 12px; border-radius: 6px; cursor: pointer; font-size: 13px;">Send</button>
          </div>
        </div>

        <button id="ilf-trigger-${botId}" class="ilf-trigger-btn" title="Open Chat">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>
      `;

      document.body.appendChild(container);

      // 7. Toggle Open/Close Event
      const chatBox = document.getElementById(`ilf-chat-box-${botId}`);
      const triggerBtn = document.getElementById(`ilf-trigger-${botId}`);
      const closeBtn = document.getElementById(`ilf-close-${botId}`);

      triggerBtn.addEventListener('click', () => {
        chatBox.classList.toggle('open');
      });

      closeBtn.addEventListener('click', () => {
        chatBox.classList.remove('open');
      });
    })
    .catch((err) => console.error('Widget failed to load:', err));
})();