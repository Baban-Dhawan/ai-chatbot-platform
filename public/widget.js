(function () {
  function initWidget() {
    const scriptTag =
      document.querySelector('script[data-bot-id="bot_1786440523191"]') ||
      document.querySelector('script[data-bot-id]') ||
      document.currentScript;

    if (!scriptTag) return;
    const botId = scriptTag.getAttribute('data-bot-id');
    if (!botId) return;

    const baseUrl = new URL(scriptTag.src).origin;

    const existingContainer = document.getElementById(`ilf-widget-container-${botId}`);
    if (existingContainer) existingContainer.remove();

    fetch(`${baseUrl}/api/bot?botId=${botId}&t=${Date.now()}`)
      .then((res) => res.json())
      .then((config) => {
        if (!config || config.botActive === false) return;

        const themeColor = config.themeColor || '#4F46E5';
        const textColor = config.textColor || '#1E293B';
        const bgColor = config.bgColor || '#FFFFFF';
        const welcomeMessage = config.welcomeMessage || 'Hello! How can I help you?';
        const quickOptions = config.quickOptions || [];

        // Dynamic Styling
        const styleElement = document.createElement('style');
        styleElement.id = `ilf-custom-style-${botId}`;
        styleElement.innerHTML = `
          .ilf-widget-wrapper {
            position: fixed !important;
            z-index: 999999 !important;
            bottom: 24px;
            right: 24px;
            display: flex !important;
            flex-direction: column;
            align-items: flex-end;
            gap: 12px;
            font-family: system-ui, -apple-system, sans-serif;
          }

          .ilf-trigger-btn {
            background-color: ${themeColor} !important;
            width: 48px;
            height: 48px;
            border-radius: 50% !important;
            cursor: pointer !important;
            border: none !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }

          .ilf-chat-window {
            display: none;
            flex-direction: column;
            width: 340px;
            height: 460px;
            background-color: ${bgColor} !important;
            color: ${textColor} !important;
            border-radius: 16px !important;
            box-shadow: 0 10px 25px rgba(0,0,0,0.18) !important;
            overflow: hidden;
          }

          .ilf-chat-window.open {
            display: flex !important;
          }

          .ilf-chat-header {
            background-color: ${themeColor} !important;
            color: #FFFFFF !important;
            padding: 12px 16px;
            font-weight: 600;
            display: flex;
            justify-content: space-between;
          }

          .ilf-msg-user {
            background: ${themeColor};
            color: #ffffff;
            padding: 8px 12px;
            border-radius: 12px 12px 0 12px;
            margin-bottom: 8px;
            max-width: 80%;
            margin-left: auto;
            font-size: 13px;
          }

          .ilf-msg-bot {
            background: rgba(0,0,0,0.05);
            color: ${textColor};
            padding: 8px 12px;
            border-radius: 12px 12px 12px 0;
            margin-bottom: 8px;
            max-width: 80%;
            font-size: 13px;
          }

          .ilf-option-btn {
            background: #ffffff;
            border: 1px solid ${themeColor};
            color: ${themeColor};
            padding: 6px 12px;
            border-radius: 16px;
            font-size: 12px;
            cursor: pointer;
            text-align: left;
            margin-bottom: 4px;
          }

          .ilf-option-btn:hover {
            background: ${themeColor};
            color: #ffffff;
          }
        `;
        document.head.appendChild(styleElement);

        // Build HTML Option list including "Something Else"
        let optionsMarkup = `
          <div id="ilf-options-container-${botId}" style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px;">
            ${quickOptions
              .map((opt) => `<button class="ilf-option-btn" data-answer="${opt.answer}">${opt.label}</button>`)
              .join('')}
            <button class="ilf-option-btn ilf-something-else-btn" style="border-dash: 1px dashed;">Something else...</button>
          </div>
        `;

        const container = document.createElement('div');
        container.id = `ilf-widget-container-${botId}`;
        container.className = 'ilf-widget-wrapper';

        container.innerHTML = `
          <div id="ilf-chat-box-${botId}" class="ilf-chat-window">
            <div class="ilf-chat-header">
              <span>${config.botName || 'Chat Assistant'}</span>
              <button id="ilf-close-${botId}" style="background:none;border:none;color:#fff;cursor:pointer;">✕</button>
            </div>
            <div style="flex: 1; padding: 12px; overflow-y: auto;" id="ilf-messages-${botId}">
              <div class="ilf-msg-bot">${welcomeMessage}</div>
              ${optionsMarkup}
            </div>
            <!-- Input Bar (Initially hidden until "Something Else" clicked) -->
            <div id="ilf-input-bar-${botId}" style="display: none; padding: 10px; border-top: 1px solid rgba(0,0,0,0.08); gap: 6px; background: #fff;">
              <input type="text" id="ilf-input-${botId}" placeholder="Type your message..." style="flex:1; padding: 8px 10px; border: 1px solid #ddd; border-radius: 6px; outline: none; font-size: 13px;" />
              <button id="ilf-send-${botId}" style="background: ${themeColor}; color: #fff; border: none; padding: 8px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Send</button>
            </div>
          </div>

          <button id="ilf-trigger-${botId}" class="ilf-trigger-btn">
            <svg id="ilf-icon-chat-${botId}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span id="ilf-icon-close-${botId}" style="display:none; color:#ffffff; font-weight:bold;">✕</span>
          </button>
        `;

        document.body.appendChild(container);

        const chatBox = document.getElementById(`ilf-chat-box-${botId}`);
        const triggerBtn = document.getElementById(`ilf-trigger-${botId}`);
        const closeBtn = document.getElementById(`ilf-close-${botId}`);
        const sendBtn = document.getElementById(`ilf-send-${botId}`);
        const inputField = document.getElementById(`ilf-input-${botId}`);
        const inputBar = document.getElementById(`ilf-input-bar-${botId}`);
        const messagesContainer = document.getElementById(`ilf-messages-${botId}`);

        function toggleChat() {
          chatBox.classList.toggle('open');
        }

        triggerBtn.addEventListener('click', toggleChat);
        closeBtn.addEventListener('click', toggleChat);

        // Click Handler for Option buttons
        container.querySelectorAll('.ilf-option-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.classList.contains('ilf-something-else-btn')) {
              // Enable & display the custom text input bar
              inputBar.style.display = 'flex';
              inputField.focus();
              return;
            }

            const label = btn.textContent;
            const answer = btn.getAttribute('data-answer');

            const userMsg = document.createElement('div');
            userMsg.className = 'ilf-msg-user';
            userMsg.textContent = label;
            messagesContainer.appendChild(userMsg);

            setTimeout(() => {
              const botMsg = document.createElement('div');
              botMsg.className = 'ilf-msg-bot';
              botMsg.textContent = answer;
              messagesContainer.appendChild(botMsg);
              messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }, 300);
          });
        });

        // Send Custom Input Message
        function sendMessage() {
          const text = inputField.value.trim();
          if (!text) return;

          const userMsg = document.createElement('div');
          userMsg.className = 'ilf-msg-user';
          userMsg.textContent = text;
          messagesContainer.appendChild(userMsg);

          inputField.value = '';
          messagesContainer.scrollTop = messagesContainer.scrollHeight;

          setTimeout(() => {
            const botMsg = document.createElement('div');
            botMsg.className = 'ilf-msg-bot';
            botMsg.textContent = `Thanks! Our team will get back to you regarding: "${text}"`;
            messagesContainer.appendChild(botMsg);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
          }, 500);
        }

        sendBtn.addEventListener('click', sendMessage);
        inputField.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            sendMessage();
          }
        });
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWidget);
  } else {
    initWidget();
  }
})();