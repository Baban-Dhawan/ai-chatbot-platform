async function sendMessage() {
  if (inputField.disabled) return;

  const text = inputField.value.trim();
  if (!text) return;

  // Hide option set completely once user manually sends a custom text message
  const optBox = document.getElementById(`ilf-options-container-${botId}`);
  if (optBox) optBox.style.display = 'none';

  // Render User Message
  const userMsg = document.createElement('div');
  userMsg.className = 'ilf-msg-user';
  userMsg.textContent = text;
  messagesContainer.appendChild(userMsg);

  inputField.value = '';
  messagesContainer.scrollTop = messagesContainer.scrollHeight;

  // Render Typing Indicator
  const typingMsg = document.createElement('div');
  typingMsg.className = 'ilf-msg-bot';
  typingMsg.id = `ilf-typing-${botId}`;
  typingMsg.textContent = 'Thinking...';
  messagesContainer.appendChild(typingMsg);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;

  // If AI is enabled, fetch response from backend AI route
  if (config.aiEnabled) {
    try {
      const res = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          botId: botId,
          message: text,
          apiKey: config.apiKey,
          aiProvider: config.aiProvider || 'gemini',
        }),
      });

      const data = await res.json();
      typingMsg.textContent = data.reply || data.error || 'No response received.';
    } catch (err) {
      typingMsg.textContent = 'Error connecting to AI service.';
    }
  } else {
    // Default reply if AI is disabled
    typingMsg.textContent = `Thanks! You said: "${text}"`;
  }

  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}