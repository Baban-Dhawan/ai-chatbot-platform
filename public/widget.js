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

    const existingStyle = document.getElementById(`ilf-custom-style-${botId}`);
    if (existingStyle) existingStyle.remove();

    fetch(`${baseUrl}/api/bot?botId=${botId}&t=${Date.now()}`)
      .then((res) => res.json())
      .then((config) => {
        if (!config || config.botActive === false) return;

        const themeColor = config.themeColor || '#4F46E5';
        const textColor = config.textColor || '#1E293B';
        const bgColor = config.bgColor || '#FFFFFF';
        const position = config.position || 'bottom-right';
        const padding = config.padding ? `${config.padding}px` : '16px';
        const iconPadding = config.iconPadding ? `${config.iconPadding}px` : '12px';
        const customCss = config.customCss || '';
        const welcomeMessage = config.welcomeMessage || 'Hello! How can I help you?';
        const quickOptions = config.quickOptions || [];

        // Check if options are present to initially disable input fields
        const hasOptions = quickOptions.length > 0;

        let posStyles = 'bottom: 24px; right: 24px; flex-direction: column; align-items: flex-end;';
        if (position === 'bottom-left') posStyles = 'bottom: 24px; left: 24px; flex-direction: column; align-items: flex-start;';
        if (position === 'top-right') posStyles = 'top: 24px; right: 24px; flex-direction: column-reverse; align-items: flex-end;';
        if (position === 'top-left') posStyles = 'top: 24px; left: 24px; flex-direction: column-reverse; align-items: flex-start;';

        const styleElement = document.createElement('style');
        styleElement.id = `ilf-custom-style-${botId}`;
        styleElement.innerHTML = `
          .ilf-widget-wrapper {
            position: fixed !important;
            z-index: 999999 !important;
            display: flex !important;
            gap: 12px;
            ${posStyles}
            font-family: system-ui, -apple-system, sans-serif;
          }

          .ilf-trigger-btn {
            background-color: ${themeColor} !important;
            padding: ${iconPadding} !important;
            border-radius: 50% !important;
            box-shadow: 0 4px 14px rgba(0,0,0,0.2) !important;
            cursor: pointer !important;
            border: none !important;
            outline: none !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 48px;
            height: 48px;
            flex-shrink: 0;
          }

          .ilf-chat-window {
            display: none;
            flex-direction: column;
            width: 340px;
            height: 460px;
            background-color: ${bgColor} !important;
            color: ${textColor} !important;
            padding: ${padding} !important;
            border-radius: 16px !important;
            box-shadow: 0 10px 25px rgba(0,0,0,0.18) !important;
            border: 1px solid rgba(0,0,0,0.08) !important;
            overflow: hidden;
            box-sizing: border-box;
          }

          .ilf-chat-window.open {
            display: flex !important;
          }

          .ilf-chat-header {
            background-color: ${themeColor} !important;
            color: #FFFFFF !important;
            padding: 12px 16px;
            border-radius: 10px 10px 0 0;
            font-weight: 600;
            font-size: 14px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .ilf-msg-user {
            background: ${themeColor};
            color: #ffffff;
            padding: 8px 12px;
            border-radius: 12px 12px 0px 12px;
            margin-bottom: 8px;
            max-width: 80%;
            margin-left: auto;
            word-break: break-word;
            font-size: 13px;
          }

          .ilf-msg-bot {
            background: rgba(0,0,0,0.05);
            color: ${textColor};
            padding: 8px 12px;
            border-radius: 12px 12px 12px 0px;
            margin-bottom: 8px;
            max-width: 80%;
            word-break: break-word;
            font-size: 13px;
            white-space: pre-wrap;
          }

          .ilf-option-btn {
            background: #ffffff;
            border: 1px solid ${themeColor};
            color: ${themeColor};
            padding: 6px 12px;
            border-radius: 16px;
            font-size: 12px;
            cursor: pointer;
            transition: all 0.2s;
            text-align: left;
          }

          .ilf-option-btn:hover:not(:disabled) {
            background: ${themeColor};
            color: #ffffff;
          }

          .ilf-option-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          .ilf-input-field:disabled,
          .ilf-send-btn:disabled {
            opacity: 0.5 !important;
            cursor: not-allowed !important;
          }

          ${customCss}
        `;
        document.head.appendChild(styleElement);

        // Build HTML Quick Options List with "Something else" as the final option
        let optionsMarkup = '';
        if (hasOptions) {
          const allOptions = [
            ...quickOptions,
            { label: 'Something else', answer: 'custom' }
          ];

          optionsMarkup = `
            <div id="ilf-options-container-${botId}" style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px;">
              ${allOptions
                .map(
                  (opt) =>
                    `<button class="ilf-option-btn" data-answer="${opt.answer}">${opt.label}</button>`
                )
                .join('')}
            </div>
          `;
        }

        const container = document.createElement('div');
        container.id = `ilf-widget-container-${botId}`;
        container.className = 'ilf-widget-wrapper';

        container.innerHTML = `
          <div id="ilf-chat-box-${botId}" class="ilf-chat-window">
            <div class="ilf-chat-header">
              <span>${config.botName || 'Chat Assistant'}</span>
              <button id="ilf-close-${botId}" style="background:none;border:none;color:#fff;cursor:pointer;font-size:16px;">✕</button>
            </div>
            <div style="flex: 1; padding: 12px; overflow-y: auto;" id="ilf-messages-${botId}">
              <div class="ilf-msg-bot">${welcomeMessage}</div>
              ${optionsMarkup}
            </div>
            <div style="padding: 10px; border-top: 1px solid rgba(0,0,0,0.08); display: flex; gap: 6px; background: #fff;">
              <input 
                type="text" 
                id="ilf-input-${botId}" 
                class="ilf-input-field"
                placeholder="${hasOptions ? 'Select an option above...' : 'Type a message...'}" 
                ${hasOptions ? 'disabled' : ''} 
                style="flex:1; padding: 8px 10px; border: 1px solid #ddd; border-radius: 6px; outline: none; font-size: 13px; color: #333;" 
              />
              <button 
                id="ilf-send-${botId}" 
                class="ilf-send-btn"
                ${hasOptions ? 'disabled' : ''} 
                style="background: ${themeColor}; color: #fff; border: none; padding: 8px 12px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600;"
              >
                Send
              </button>
            </div>
          </div>

          <button id="ilf-trigger-${botId}" class="ilf-trigger-btn" title="Open Chat">
            <svg id="ilf-icon-chat-${botId}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span id="ilf-icon-close-${botId}" style="display:none; color:#ffffff; font-size:20px; font-weight:bold;">✕</span>
          </button>
        `;

        document.body.appendChild(container);

        // Bind Elements
        const chatBox = document.getElementById(`ilf-chat-box-${botId}`);
        const triggerBtn = document.getElementById(`ilf-trigger-${botId}`);
        const closeBtn = document.getElementById(`ilf-close-${botId}`);
        const sendBtn = document.getElementById(`ilf-send-${botId}`);
        const inputField = document.getElementById(`ilf-input-${botId}`);
        const messagesContainer = document.getElementById(`ilf-messages-${botId}`);
        const chatIcon = document.getElementById(`ilf-icon-chat-${botId}`);
        const closeIcon = document.getElementById(`ilf-icon-close-${botId}`);

        function toggleChat() {
          const isOpen = chatBox.classList.toggle('open');
          chatIcon.style.display = isOpen ? 'none' : 'block';
          closeIcon.style.display = isOpen ? 'block' : 'none';
        }

        triggerBtn.addEventListener('click', toggleChat);
        closeBtn.addEventListener('click', toggleChat);

        // Helper function to unlock text field and send button
        function enableInput() {
          inputField.disabled = false;
          sendBtn.disabled = false;
          inputField.placeholder = 'Type a message...';
        }

        // Quick Option click listener
        const optionButtons = container.querySelectorAll('.ilf-option-btn');
        optionButtons.forEach((btn) => {
          btn.addEventListener('click', () => {
            const label = btn.textContent;
            const answer = btn.getAttribute('data-answer');

            // Append user choice message
            const userMsg = document.createElement('div');
            userMsg.className = 'ilf-msg-user';
            userMsg.textContent = label;
            messagesContainer.appendChild(userMsg);

            // ALWAYS unlock the chat input as soon as any option is selected
            enableInput();

            if (answer === 'custom') {
              // Hide the option box when "Something else" is picked
              const optBox = document.getElementById(`ilf-options-container-${botId}`);
              if (optBox) optBox.style.display = 'none';

              inputField.focus();

              setTimeout(() => {
                const botMsg = document.createElement('div');
                botMsg.className = 'ilf-msg-bot';
                botMsg.textContent = 'How can I help you today? Please type your request below.';
                messagesContainer.appendChild(botMsg);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
              }, 300);
            } else {
              // Disable clicked button so user doesn't spam same option
              btn.disabled = true;

              // Append standard preset answer
              setTimeout(() => {
                const botMsg = document.createElement('div');
                botMsg.className = 'ilf-msg-bot';
                botMsg.textContent = answer;
                messagesContainer.appendChild(botMsg);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
              }, 300);
            }

            messagesContainer.scrollTop = messagesContainer.scrollHeight;
          });
        });

        async function sendMessage() {
          if (inputField.disabled) return;

          const text = inputField.value.trim();
          if (!text) return;

          // Hide option set completely once user manually sends a custom text message
          const optBox = document.getElementById(`ilf-options-container-${botId}`);
          if (optBox) optBox.style.display = 'none';

          const userMsg = document.createElement('div');
          userMsg.className = 'ilf-msg-user';
          userMsg.textContent = text;
          messagesContainer.appendChild(userMsg);

          inputField.value = '';
          messagesContainer.scrollTop = messagesContainer.scrollHeight;

          // Show temporary loading indicator
          const loadingMsg = document.createElement('div');
          loadingMsg.className = 'ilf-msg-bot';
          loadingMsg.textContent = 'Thinking...';
          messagesContainer.appendChild(loadingMsg);
          messagesContainer.scrollTop = messagesContainer.scrollHeight;

          try {
            const res = await fetch(`${baseUrl}/api/chat`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                botId: botId,
                message: text,
              }),
            });

            const data = await res.json();
            loadingMsg.remove();

            const botMsg = document.createElement('div');
            botMsg.className = 'ilf-msg-bot';
            botMsg.textContent = data.reply || data.error || 'Sorry, something went wrong processing your request.';
            messagesContainer.appendChild(botMsg);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
          } catch (err) {
            loadingMsg.remove();
            const botMsg = document.createElement('div');
            botMsg.className = 'ilf-msg-bot';
            botMsg.textContent = 'Network error. Could not reach AI engine.';
            messagesContainer.appendChild(botMsg);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
          }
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