(function () {
  'use strict';

  function initWidget() {
    const scriptTag =
      document.currentScript ||
      document.querySelector('script[data-bot-id]');

    if (!scriptTag) {
      console.warn('[ILF Widget] Script tag not found.');
      return;
    }

    const botId = scriptTag.getAttribute('data-bot-id');

    if (!botId) {
      console.warn('[ILF Widget] data-bot-id is missing.');
      return;
    }

    let baseUrl;

    try {
      baseUrl = new URL(scriptTag.src).origin;
    } catch (err) {
      console.error('[ILF Widget] Invalid script URL.', err);
      return;
    }

    /*
     * ---------------------------------------------------------
     * CLEAN OLD INSTANCE
     * ---------------------------------------------------------
     */

    const oldContainer = document.getElementById(
      `ilf-widget-container-${botId}`
    );

    if (oldContainer) oldContainer.remove();

    const oldStyle = document.getElementById(
      `ilf-custom-style-${botId}`
    );

    if (oldStyle) oldStyle.remove();

    /*
     * ---------------------------------------------------------
     * LOAD BOT CONFIG
     * ---------------------------------------------------------
     */

    fetch(`${baseUrl}/api/bot?botId=${encodeURIComponent(botId)}&t=${Date.now()}`)
      .then(function (res) {
        if (!res.ok) {
          throw new Error('Failed to load bot configuration');
        }

        return res.json();
      })
      .then(function (config) {
        if (!config || config.botActive === false) {
          return;
        }

        /*
         * ---------------------------------------------------------
         * CONFIG
         * ---------------------------------------------------------
         */

        const themeColor = config.themeColor || '#8B5CF6';
        const textColor = config.textColor || '#172033';
        const bgColor = config.bgColor || '#FFFFFF';

        const position = config.position || 'bottom-right';

        const welcomeMessage =
          config.welcomeMessage ||
          'Hello! How can I help you today?';

        const quickOptions = Array.isArray(config.quickOptions)
          ? config.quickOptions
          : [];

        const leadCaptureEnabled =
          !!config.leadCaptureEnabled;

        const leadCapturePrompt =
          config.leadCapturePrompt ||
          "Want us to follow up? Leave your details and we'll get back to you.";

        const leadCaptureTriggerCount =
          Number(config.leadCaptureTriggerCount) || 0;

        const sessionTimeoutMinutes =
          Number(config.sessionTimeout) || 30;

        const preChatFormEnabled =
          !!config.preChatFormEnabled;

        const customCss = config.customCss || '';

        // Trigger label lines (configurable via config or fallback)
        const triggerHeading =
          config.triggerHeading ||
          config.botName ||
          'Chat Assistant';

        const triggerSubtext =
          config.triggerSubtext ||
          'Ask me anything · Online now';

        /*
         * ---------------------------------------------------------
         * POSITION
         * ---------------------------------------------------------
         */

        let positionCSS = `
          right: 24px;
          bottom: 24px;
          align-items: flex-end;
        `;

        if (position === 'bottom-left') {
          positionCSS = `
            left: 24px;
            bottom: 24px;
            align-items: flex-start;
          `;
        }

        if (position === 'top-right') {
          positionCSS = `
            right: 24px;
            top: 24px;
            align-items: flex-end;
          `;
        }

        if (position === 'top-left') {
          positionCSS = `
            left: 24px;
            top: 24px;
            align-items: flex-start;
          `;
        }

        /*
         * ---------------------------------------------------------
         * PREMIUM STYLES
         * ---------------------------------------------------------
         */

        const style = document.createElement('style');

        style.id = `ilf-custom-style-${botId}`;

        style.textContent = `

          /*
           * ROOT
           */

          .ilf-widget-wrapper {
            position: fixed !important;
            ${positionCSS}

            z-index: 2147483646 !important;

            display: flex !important;
            flex-direction: column !important;

            gap: 12px;

            font-family:
              Inter,
              ui-sans-serif,
              system-ui,
              -apple-system,
              BlinkMacSystemFont,
              "Segoe UI",
              sans-serif;

            isolation: isolate;

            color: ${textColor};

            -webkit-font-smoothing: antialiased;

            box-sizing: border-box;
          }

          .ilf-widget-wrapper *,
          .ilf-widget-wrapper *::before,
          .ilf-widget-wrapper *::after {
            box-sizing: border-box;
          }


          /*
           * =====================================================
           * CHAT WINDOW
           * =====================================================
           */

          .ilf-chat-window {
            position: relative;

            width: 370px;
            height: 540px;

            max-width: calc(100vw - 32px);
            max-height: calc(100vh - 100px);

            display: flex;
            flex-direction: column;

            overflow: visible;

            background:
              linear-gradient(
                145deg,
                rgba(255,255,255,0.98),
                rgba(248,250,252,0.98)
              ) !important;

            border:
              1px solid rgba(255,255,255,0.75) !important;

            border-radius: 24px !important;

            box-shadow:
              0 30px 80px rgba(15,23,42,0.22),
              0 12px 30px rgba(15,23,42,0.12),
              inset 0 1px 0 rgba(255,255,255,0.9) !important;

            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);

            opacity: 0;
            visibility: hidden;

            transform:
              translateY(18px)
              scale(.96);

            transform-origin: bottom right;

            transition:
              opacity .25s ease,
              transform .3s cubic-bezier(.22,1,.36,1),
              visibility .25s ease;

            color: ${textColor};

            padding: 0 !important;

            z-index: 20;
          }

          .ilf-chat-window.open {
            opacity: 1;
            visibility: visible;

            transform:
              translateY(0)
              scale(1);
          }


          /*
           * TOP POSITION ANIMATION
           */

          .ilf-widget-wrapper.ilf-top .ilf-chat-window {
            transform-origin: top right;
          }


          /*
           * =====================================================
           * HEADER
           * =====================================================
           */

          .ilf-chat-header {
            position: relative;

            min-height: 76px;

            display: flex;
            align-items: center;
            justify-content: space-between;

            padding: 15px 16px;

            overflow: visible;

            border-radius:
              24px
              24px
              0
              0;

            color: #fff !important;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(in srgb, ${themeColor} 72%, #111827)
              ) !important;

            box-shadow:
              inset 0 -1px 0 rgba(255,255,255,.12);

            z-index: 100;
          }

          .ilf-chat-header::before {
            content: "";

            position: absolute;

            top: -30px;
            right: -20px;

            width: 130px;
            height: 130px;

            border-radius: 50%;

            background:
              radial-gradient(
                circle,
                rgba(255,255,255,.22),
                transparent 68%
              );

            pointer-events: none;
          }

          .ilf-chat-header::after {
            content: "";

            position: absolute;

            left: 18px;
            right: 18px;
            bottom: 0;

            height: 1px;

            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(255,255,255,.4),
                transparent
              );
          }


          /*
           * BRAND
           */

          .ilf-header-brand {
            display: flex;
            align-items: center;

            gap: 11px;

            min-width: 0;

            position: relative;

            z-index: 2;
          }

          .ilf-header-brand img {
            width: 42px;
            height: 42px;

            flex-shrink: 0;

            object-fit: cover;

            border-radius: 13px;

            background: rgba(255,255,255,.18);

            border:
              1px solid rgba(255,255,255,.3);

            box-shadow:
              0 5px 15px rgba(0,0,0,.16);
          }

          .ilf-brand-placeholder {
            width: 42px;
            height: 42px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 13px;

            background:
              rgba(255,255,255,.16);

            border:
              1px solid rgba(255,255,255,.25);

            font-size: 18px;
            font-weight: 800;

            color: #fff;

            box-shadow:
              0 5px 15px rgba(0,0,0,.14);
          }

          .ilf-brand-text {
            min-width: 0;
          }

          .ilf-brand-name {
            display: block;

            font-size: 14px;

            font-weight: 750;

            letter-spacing: -.01em;

            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;

            color: #fff;
          }

          .ilf-brand-status {
            display: flex;
            align-items: center;

            gap: 5px;

            margin-top: 3px;

            font-size: 10px;

            color:
              rgba(255,255,255,.78);
          }

          .ilf-status-dot {
            width: 6px;
            height: 6px;

            border-radius: 50%;

            background: #86efac;

            box-shadow:
              0 0 0 3px rgba(134,239,172,.15),
              0 0 10px rgba(134,239,172,.7);

            animation:
              ilf-status-pulse 2s infinite;
          }


          /*
           * =====================================================
           * HEADER ACTIONS
           * =====================================================
           */

          .ilf-header-actions {
            position: relative;

            display: flex;
            align-items: center;

            gap: 4px;

            z-index: 9999;
          }

          .ilf-icon-btn {
            width: 32px;
            height: 32px;

            display: flex;
            align-items: center;
            justify-content: center;

            padding: 0;

            border: 1px solid rgba(255,255,255,.12);

            border-radius: 10px;

            background:
              rgba(255,255,255,.08);

            color: #fff;

            cursor: pointer;

            font-size: 15px;

            transition:
              background .18s ease,
              transform .18s ease,
              box-shadow .18s ease;
          }

          .ilf-icon-btn:hover {
            background:
              rgba(255,255,255,.18);

            transform:
              translateY(-1px);

            box-shadow:
              0 5px 15px rgba(0,0,0,.12);
          }

          .ilf-icon-btn:active {
            transform:
              scale(.94);
          }


          /*
           * =====================================================
           * DROPDOWN
           * =====================================================
           */

          .ilf-menu-dropdown {
            position: absolute !important;

            top: calc(100% + 10px) !important;
            right: 0 !important;

            width: 190px;

            display: none;

            padding: 6px;

            background:
              rgba(255,255,255,.98);

            border:
              1px solid rgba(15,23,42,.08);

            border-radius: 14px;

            box-shadow:
              0 22px 55px rgba(15,23,42,.2),
              0 5px 15px rgba(15,23,42,.08);

            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);

            z-index: 2147483647 !important;

            animation:
              ilf-menu-in .18s cubic-bezier(.22,1,.36,1);

            overflow: hidden;
          }

          .ilf-menu-dropdown.open {
            display: block !important;
          }

          .ilf-menu-item {
            width: 100%;

            display: flex;
            align-items: center;

            gap: 9px;

            padding: 10px 11px;

            border: 0;

            border-radius: 9px;

            background: transparent;

            color: #334155;

            font-size: 12px;

            font-weight: 600;

            text-align: left;

            cursor: pointer;

            transition:
              background .16s ease,
              color .16s ease,
              transform .16s ease;
          }

          .ilf-menu-item:hover {
            background:
              #f1f5f9;

            color:
              ${themeColor};

            transform:
              translateX(2px);
          }

          .ilf-menu-item + .ilf-menu-item {
            border-top:
              1px solid #f1f5f9;
          }


          /*
           * =====================================================
           * MESSAGES
           * =====================================================
           */

          .ilf-messages {
            position: relative;

            flex: 1;

            min-height: 0;

            overflow-y: auto;

            overflow-x: hidden;

            padding: 17px 15px 12px;

            scroll-behavior: smooth;

            background:
              radial-gradient(
                circle at 10% 10%,
                rgba(139,92,246,.035),
                transparent 35%
              ),
              radial-gradient(
                circle at 90% 80%,
                rgba(59,130,246,.035),
                transparent 35%
              );
          }

          .ilf-messages::-webkit-scrollbar {
            width: 5px;
          }

          .ilf-messages::-webkit-scrollbar-track {
            background: transparent;
          }

          .ilf-messages::-webkit-scrollbar-thumb {
            background:
              rgba(100,116,139,.25);

            border-radius: 20px;
          }


          /*
           * =====================================================
           * BOT MESSAGE
           * =====================================================
           */

          .ilf-message-row {
            display: flex;

            width: 100%;

            margin-bottom: 11px;

            animation:
              ilf-message-in .28s cubic-bezier(.22,1,.36,1);
          }

          .ilf-message-row.bot {
            justify-content: flex-start;
          }

          .ilf-message-row.user {
            justify-content: flex-end;
          }

          .ilf-msg-bot {
            position: relative;

            max-width: 86%;

            padding: 11px 13px;

            border-radius:
              5px
              17px
              17px
              17px;

            background:
              linear-gradient(
                145deg,
                #ffffff,
                #f8fafc
              );

            border:
              1px solid rgba(15,23,42,.065);

            color: ${textColor};

            box-shadow:
              0 5px 18px rgba(15,23,42,.055);

            font-size: 13px;

            line-height: 1.55;

            word-break: break-word;
          }

          .ilf-msg-bot::before {
            content: "";

            position: absolute;

            left: -4px;
            top: 12px;

            width: 8px;
            height: 8px;

            background: #fff;

            border-left:
              1px solid rgba(15,23,42,.065);

            border-bottom:
              1px solid rgba(15,23,42,.065);

            transform: rotate(45deg);
          }


          /*
           * =====================================================
           * USER MESSAGE
           * =====================================================
           */

          .ilf-msg-user {
            max-width: 82%;

            padding: 10px 13px;

            border-radius:
              17px
              5px
              17px
              17px;

            color: #fff;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(in srgb, ${themeColor} 75%, #111827)
              );

            box-shadow:
              0 8px 22px
              color-mix(
                in srgb,
                ${themeColor} 25%,
                transparent
              );

            font-size: 13px;

            line-height: 1.45;

            word-break: break-word;

            animation:
              ilf-message-in .28s cubic-bezier(.22,1,.36,1);
          }


          /*
           * MARKDOWN
           */

          .ilf-msg-bot p {
            margin:
              0 0 7px;
          }

          .ilf-msg-bot p:last-child {
            margin-bottom: 0;
          }

          .ilf-msg-bot strong {
            font-weight: 750;
          }

          .ilf-msg-bot ul,
          .ilf-msg-bot ol {
            margin:
              5px 0 7px;

            padding-left: 20px;
          }

          .ilf-msg-bot li {
            margin-bottom: 3px;
          }

          .ilf-inline-link {
            color:
              ${themeColor} !important;

            font-weight: 650 !important;

            text-decoration:
              underline !important;

            text-underline-offset: 2px;

            word-break: break-word;
          }


          /*
           * =====================================================
           * QUICK OPTIONS
           * =====================================================
           */

          .ilf-reply-options {
            display: flex;

            flex-direction: column;

            gap: 7px;

            margin:
              5px 0 12px;
          }

          .ilf-option-btn {
            position: relative;

            width: 100%;

            padding: 9px 12px;

            border:
              1px solid
              color-mix(
                in srgb,
                ${themeColor} 28%,
                #e2e8f0
              );

            border-radius: 12px;

            background:
              rgba(255,255,255,.85);

            color:
              ${themeColor};

            font-size: 12px;

            font-weight: 650;

            text-align: left;

            cursor: pointer;

            overflow: hidden;

            transition:
              transform .18s ease,
              background .18s ease,
              color .18s ease,
              box-shadow .18s ease;
          }

          .ilf-option-btn::before {
            content: "";

            position: absolute;

            inset: 0;

            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(255,255,255,.5),
                transparent
              );

            transform:
              translateX(-100%);

            transition:
              transform .45s ease;
          }

          .ilf-option-btn:hover {
            transform:
              translateY(-2px);

            color: #fff;

            background:
              ${themeColor};

            box-shadow:
              0 8px 20px
              color-mix(
                in srgb,
                ${themeColor} 20%,
                transparent
              );
          }

          .ilf-option-btn:hover::before {
            transform:
              translateX(100%);
          }


          /*
           * =====================================================
           * INPUT AREA
           * =====================================================
           */

          .ilf-input-area {
            position: relative;

            display: flex;
            align-items: center;

            gap: 8px;

            padding: 11px;

            border-top:
              1px solid rgba(15,23,42,.06);

            background:
              rgba(255,255,255,.92);

            border-radius:
              0 0 24px 24px;

            z-index: 30;
          }

          .ilf-input-wrap {
            position: relative;

            flex: 1;

            display: flex;
            align-items: center;
          }

          .ilf-input-field {
            width: 100%;

            height: 42px;

            padding:
              0 43px
              0 13px;

            border:
              1px solid #e2e8f0;

            border-radius: 13px;

            outline: none;

            background:
              #f8fafc;

            color:
              #172033;

            font-size: 13px;

            transition:
              border .18s ease,
              box-shadow .18s ease,
              background .18s ease;
          }

          .ilf-input-field::placeholder {
            color:
              #94a3b8;
          }

          .ilf-input-field:focus {
            background: #fff;

            border-color:
              ${themeColor};

            box-shadow:
              0 0 0 3px
              color-mix(
                in srgb,
                ${themeColor} 12%,
                transparent
              );
          }

          .ilf-send-btn {
            position: absolute;

            right: 4px;

            width: 34px;
            height: 34px;

            display: flex;
            align-items: center;
            justify-content: center;

            border: 0;

            border-radius: 10px;

            background:
              ${themeColor};

            color: #fff;

            cursor: pointer;

            transition:
              transform .18s ease,
              box-shadow .18s ease,
              opacity .18s ease;
          }

          .ilf-send-btn:hover {
            transform:
              translateY(-1px)
              scale(1.03);

            box-shadow:
              0 6px 15px
              color-mix(
                in srgb,
                ${themeColor} 30%,
                transparent
              );
          }

          .ilf-send-btn:active {
            transform:
              scale(.94);
          }


          /*
           * =====================================================
           * TYPING INDICATOR
           * =====================================================
           */

          .ilf-thinking {
            display: inline-flex;

            align-items: center;

            gap: 4px;

            padding: 12px 14px;

            border-radius: 5px 17px 17px 17px;

            background: #fff;

            border:
              1px solid rgba(15,23,42,.06);

            box-shadow:
              0 5px 18px rgba(15,23,42,.05);
          }

          .ilf-thinking span {
            width: 6px;
            height: 6px;

            border-radius: 50%;

            background:
              ${themeColor};

            animation:
              ilf-thinking 1.2s infinite;
          }

          .ilf-thinking span:nth-child(2) {
            animation-delay: .15s;
          }

          .ilf-thinking span:nth-child(3) {
            animation-delay: .3s;
          }


          /*
           * =====================================================
           * TRIGGER BUTTON — LUXURY PILL
           * =====================================================
           */

          .ilf-trigger-btn {
            position: relative;

            /* Pill dimensions */
            width: auto;
            height: 62px;

            display: inline-flex;
            align-items: center;

            gap: 0;

            padding: 0;

            border: 0;

            border-radius: 31px;

            background:
              linear-gradient(
                145deg,
                #1a1a2e,
                #16213e
              );

            color: #fff;

            cursor: pointer;

            /* Layered luxury shadow */
            box-shadow:
              0 20px 50px rgba(15,23,42,.35),
              0 8px 20px rgba(15,23,42,.2),
              0 2px 6px rgba(15,23,42,.15),
              inset 0 1px 0 rgba(255,255,255,.08);

            transition:
              transform .3s cubic-bezier(.22,1,.36,1),
              box-shadow .3s ease,
              width .3s cubic-bezier(.22,1,.36,1);

            overflow: visible;

            white-space: nowrap;

            /* Remove old ring animation setup from ::before */
          }

          /*
           * OUTER GLOW RING — SUBTLE
           */
          .ilf-trigger-btn::after {
            content: "";

            position: absolute;

            inset: -2px;

            border-radius: 33px;

            background: transparent;

            border:
              1px solid
              color-mix(
                in srgb,
                ${themeColor} 40%,
                transparent
              );

            opacity: 0;

            transition:
              opacity .3s ease;

            pointer-events: none;
          }

          .ilf-trigger-btn:hover::after {
            opacity: 1;
          }

          .ilf-trigger-btn:hover {
            transform:
              translateY(-3px);

            box-shadow:
              0 28px 65px rgba(15,23,42,.42),
              0 12px 28px rgba(15,23,42,.28),
              0 4px 10px rgba(15,23,42,.18),
              inset 0 1px 0 rgba(255,255,255,.1);
          }

          .ilf-trigger-btn:active {
            transform:
              scale(.97)
              translateY(0);
          }


          /*
           * FAVICON AVATAR — LEFT PILL SIDE
           */

          .ilf-trigger-avatar {
            position: relative;

            flex-shrink: 0;

            width: 62px;
            height: 62px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 31px;

            overflow: hidden;

            background:
              linear-gradient(
                145deg,
                ${themeColor},
                color-mix(in srgb, ${themeColor} 72%, #111827)
              );
          }

          .ilf-trigger-avatar img {
            width: 38px;
            height: 38px;

            object-fit: cover;

            border-radius: 50%;

            display: block;

            /* Smooth load */
            transition: opacity .2s ease;
          }

          .ilf-trigger-avatar-placeholder {
            width: 38px;
            height: 38px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 50%;

            background: rgba(255,255,255,.15);

            font-size: 16px;
            font-weight: 800;

            color: #fff;
          }

          /* Chat icon shown when open */
          .ilf-trigger-avatar-close {
            font-size: 22px;
            font-weight: 400;
            color: #fff;
            line-height: 1;
            display: none;
          }


          /*
           * TEXT SECTION — RIGHT OF PILL
           */

          .ilf-trigger-text {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: center;

            padding: 0 20px 0 12px;

            gap: 2px;

            min-width: 0;
          }

          .ilf-trigger-heading {
            font-size: 13px;

            font-weight: 700;

            letter-spacing: -.01em;

            color: #ffffff;

            white-space: nowrap;

            overflow: hidden;

            text-overflow: ellipsis;

            max-width: 160px;

            line-height: 1.2;
          }

          .ilf-trigger-subtext {
            font-size: 10.5px;

            font-weight: 400;

            color: rgba(255,255,255,.62);

            white-space: nowrap;

            letter-spacing: .01em;

            line-height: 1.2;
          }


          /*
           * ONLINE DOT — TOP RIGHT of PILL
           */

          .ilf-trigger-online-dot {
            position: absolute;

            top: 9px;
            right: 12px;

            width: 9px;
            height: 9px;

            border-radius: 50%;

            background: #22c55e;

            border:
              2px solid #1a1a2e;

            box-shadow:
              0 0 0 0 rgba(34,197,94,.6);

            animation:
              ilf-online-ping 2s ease-out infinite;

            z-index: 10;
          }


          /*
           * CLOSE STATE — text changes when open
           */

          .ilf-trigger-btn.ilf-open
          .ilf-trigger-avatar img,
          .ilf-trigger-btn.ilf-open
          .ilf-trigger-avatar-placeholder {
            display: none;
          }

          .ilf-trigger-btn.ilf-open
          .ilf-trigger-avatar-close {
            display: flex;
          }

          .ilf-trigger-btn.ilf-open
          .ilf-trigger-heading {
            content: 'Close';
          }

          .ilf-trigger-btn.ilf-open
          .ilf-trigger-text {
            opacity: 0.8;
          }


          /*
           * =====================================================
           * LEAD FORM
           * =====================================================
           */

          .ilf-lead-form,
          .ilf-pre-chat-form {
            padding: 13px;

            margin-bottom: 10px;

            border:
              1px solid rgba(15,23,42,.07);

            border-radius: 16px;

            background:
              linear-gradient(
                145deg,
                #ffffff,
                #f8fafc
              );

            box-shadow:
              0 8px 25px rgba(15,23,42,.06);

            display: flex;

            flex-direction: column;

            gap: 8px;

            animation:
              ilf-message-in .25s ease;
          }

          .ilf-lead-form p,
          .ilf-pre-chat-form p {
            margin: 0 0 3px;

            color: ${textColor};

            font-size: 12px;

            line-height: 1.5;
          }

          .ilf-lead-input,
          .ilf-lead-textarea {
            width: 100%;

            padding: 9px 10px;

            border:
              1px solid #e2e8f0;

            border-radius: 10px;

            outline: none;

            background: #fff;

            color: #172033;

            font-family: inherit;

            font-size: 12px;

            transition:
              border .18s ease,
              box-shadow .18s ease;
          }

          .ilf-lead-input:focus,
          .ilf-lead-textarea:focus {
            border-color:
              ${themeColor};

            box-shadow:
              0 0 0 3px
              color-mix(
                in srgb,
                ${themeColor} 10%,
                transparent
              );
          }

          .ilf-lead-textarea {
            resize: vertical;

            min-height: 55px;
          }

          .ilf-lead-submit {
            border: 0;

            padding: 10px 13px;

            border-radius: 10px;

            background:
              ${themeColor};

            color: #fff;

            font-size: 12px;

            font-weight: 700;

            cursor: pointer;

            transition:
              transform .18s ease,
              box-shadow .18s ease;
          }

          .ilf-lead-submit:hover {
            transform:
              translateY(-1px);

            box-shadow:
              0 7px 18px
              color-mix(
                in srgb,
                ${themeColor} 22%,
                transparent
              );
          }

          .ilf-lead-cancel {
            border: 0;

            background: transparent;

            color: #94a3b8;

            font-size: 11px;

            cursor: pointer;
          }


          /*
           * =====================================================
           * END CHAT
           * =====================================================
           */

          .ilf-ended-block {
            text-align: center;

            padding: 16px 10px;
          }

          .ilf-ended-block p {
            color: #94a3b8;

            font-size: 11px;

            margin: 0 0 10px;
          }

          .ilf-restart-btn {
            border: 0;

            padding: 9px 15px;

            border-radius: 12px;

            background:
              ${themeColor};

            color: #fff;

            font-size: 12px;

            font-weight: 700;

            cursor: pointer;

            box-shadow:
              0 7px 18px
              color-mix(
                in srgb,
                ${themeColor} 20%,
                transparent
              );
          }


          /*
           * =====================================================
           * CARDS
           * =====================================================
           */

          .ilf-cards-single {
            margin:
              5px 0 12px;
          }

          .ilf-cards-slider {
            display: flex;

            gap: 9px;

            overflow-x: auto;

            margin:
              5px 0 12px;

            padding:
              2px 2px 7px;

            scroll-snap-type:
              x proximity;

            -webkit-overflow-scrolling:
              touch;
          }

          .ilf-cards-slider::-webkit-scrollbar {
            height: 4px;
          }

          .ilf-cards-slider::-webkit-scrollbar-thumb {
            background:
              rgba(100,116,139,.2);

            border-radius: 20px;
          }

          .ilf-card {
            flex-shrink: 0;

            display: block;

            width: 155px;

            overflow: hidden;

            text-decoration: none;

            border:
              1px solid rgba(15,23,42,.08);

            border-radius: 14px;

            background: #fff;

            box-shadow:
              0 5px 18px rgba(15,23,42,.06);

            scroll-snap-align: start;

            transition:
              transform .22s ease,
              box-shadow .22s ease;
          }

          .ilf-cards-single .ilf-card {
            width: 100%;
          }

          .ilf-card:hover {
            transform:
              translateY(-3px);

            box-shadow:
              0 12px 28px rgba(15,23,42,.12);
          }

          .ilf-card-img-wrap {
            position: relative;

            width: 100%;

            aspect-ratio: 4 / 3;

            overflow: hidden;

            background:
              #eef2f7;

            display: flex;

            align-items: center;

            justify-content: center;
          }

          .ilf-card-img-wrap img {
            width: 100%;
            height: 100%;

            object-fit: cover;

            display: block;

            transition:
              transform .35s ease;
          }

          .ilf-card:hover
          .ilf-card-img-wrap img {
            transform:
              scale(1.04);
          }

          .ilf-card-logo-fallback img {
            width: 40% !important;
            height: 40% !important;

            object-fit: contain !important;
          }

          .ilf-card-title {
            padding: 9px 10px;

            color: ${textColor};

            font-size: 11px;

            font-weight: 650;

            line-height: 1.35;
          }

          .ilf-play-overlay {
            position: absolute;

            inset: 0;

            display: flex;

            align-items: center;

            justify-content: center;

            background:
              rgba(15,23,42,.16);
          }

          .ilf-play-overlay svg {
            width: 42px;
            height: 42px;

            filter:
              drop-shadow(
                0 5px 10px rgba(0,0,0,.2)
              );

            transition:
              transform .2s ease;
          }

          .ilf-card:hover
          .ilf-play-overlay svg {
            transform:
              scale(1.08);
          }


          /*
           * =====================================================
           * VIDEO MODAL
           * =====================================================
           */

          .ilf-video-modal-backdrop {
            position: fixed;

            inset: 0;

            display: flex;

            align-items: center;

            justify-content: center;

            padding: 20px;

            background:
              rgba(2,6,23,.72);

            backdrop-filter:
              blur(8px);

            z-index:
              2147483647;

            animation:
              ilf-fade .2s ease;
          }

          .ilf-video-modal {
            position: relative;

            width: min(680px, 94vw);

            aspect-ratio: 16 / 9;

            overflow: visible;

            background: #000;

            border-radius: 16px;

            box-shadow:
              0 30px 90px rgba(0,0,0,.4);

            animation:
              ilf-modal-in .25s cubic-bezier(.22,1,.36,1);
          }

          .ilf-video-modal iframe,
          .ilf-video-modal video {
            width: 100%;
            height: 100%;

            display: block;

            border: 0;

            border-radius: 16px;
          }

          .ilf-video-modal-close {
            position: absolute;

            right: 0;

            top: -38px;

            width: 32px;
            height: 32px;

            border: 0;

            border-radius: 50%;

            background:
              rgba(255,255,255,.12);

            color: #fff;

            cursor: pointer;
          }


          /*
           * =====================================================
           * EXPANDED MODE
           * =====================================================
           */

          .ilf-widget-wrapper.ilf-expanded
          .ilf-chat-window {
            position: fixed !important;

            left: 50% !important;
            right: auto !important;

            top: 50% !important;
            bottom: auto !important;

            width:
              min(520px, calc(100vw - 32px)) !important;

            height:
              min(680px, calc(100vh - 50px)) !important;

            max-width: none !important;
            max-height: none !important;

            transform:
              translate(-50%, -50%) !important;

            border-radius: 24px !important;

            z-index:
              2147483647 !important;
          }

          .ilf-expand-backdrop {
            position: fixed !important;

            inset: 0 !important;

            display: none;

            background:
              rgba(2,6,23,.38);

            backdrop-filter:
              blur(5px);

            -webkit-backdrop-filter:
              blur(5px);

            z-index:
              2147483645 !important;
          }

          .ilf-widget-wrapper.ilf-expanded
          .ilf-expand-backdrop {
            display: block !important;
          }


          /*
           * =====================================================
           * DISABLED
           * =====================================================
           */

          .ilf-input-field:disabled,
          .ilf-send-btn:disabled {
            opacity: .5 !important;

            cursor:
              not-allowed !important;
          }


          /*
           * =====================================================
           * ANIMATIONS
           * =====================================================
           */

          @keyframes ilf-message-in {
            from {
              opacity: 0;
              transform:
                translateY(7px)
                scale(.985);
            }

            to {
              opacity: 1;
              transform:
                translateY(0)
                scale(1);
            }
          }

          @keyframes ilf-menu-in {
            from {
              opacity: 0;
              transform:
                translateY(-5px)
                scale(.97);
            }

            to {
              opacity: 1;
              transform:
                translateY(0)
                scale(1);
            }
          }

          @keyframes ilf-thinking {
            0%,
            60%,
            100% {
              transform:
                translateY(0);
              opacity: .35;
            }

            30% {
              transform:
                translateY(-4px);
              opacity: 1;
            }
          }

          @keyframes ilf-status-pulse {
            0%,
            100% {
              opacity: 1;
            }

            50% {
              opacity: .45;
            }
          }

          /*
           * ONLINE DOT PING ANIMATION
           */
          @keyframes ilf-online-ping {
            0% {
              box-shadow:
                0 0 0 0 rgba(34,197,94,.7);
            }

            60% {
              box-shadow:
                0 0 0 6px rgba(34,197,94,.0);
            }

            100% {
              box-shadow:
                0 0 0 0 rgba(34,197,94,.0);
            }
          }

          @keyframes ilf-fade {
            from {
              opacity: 0;
            }

            to {
              opacity: 1;
            }
          }

          @keyframes ilf-modal-in {
            from {
              opacity: 0;
              transform:
                scale(.95)
                translateY(10px);
            }

            to {
              opacity: 1;
              transform:
                scale(1)
                translateY(0);
            }
          }


          /*
           * =====================================================
           * MOBILE
           * =====================================================
           */

          @media (max-width: 600px) {

            .ilf-widget-wrapper {
              left: 12px !important;
              right: 12px !important;
              bottom: 12px !important;

              align-items:
                flex-end !important;
            }

            .ilf-chat-window {
              width:
                min(
                  100%,
                  390px
                );

              height:
                min(
                  600px,
                  calc(100vh - 90px)
                );

              max-width:
                100vw;

              border-radius:
                21px !important;
            }

            .ilf-widget-wrapper.ilf-expanded
            .ilf-chat-window {
              width:
                calc(100vw - 20px) !important;

              height:
                calc(100vh - 20px) !important;

              max-height:
                calc(100vh - 20px) !important;

              border-radius:
                21px !important;
            }

            /* Pill trigger — keep compact on mobile */
            .ilf-trigger-btn {
              height: 56px;
              border-radius: 28px;
            }

            .ilf-trigger-avatar {
              width: 56px;
              height: 56px;
              border-radius: 28px;
            }

            .ilf-trigger-heading {
              font-size: 12px;
              max-width: 130px;
            }

            .ilf-trigger-subtext {
              font-size: 10px;
            }

            .ilf-trigger-online-dot {
              top: 7px;
              right: 10px;
              width: 8px;
              height: 8px;
            }

            .ilf-chat-header {
              border-radius:
                21px 21px 0 0;
            }

            .ilf-input-area {
              border-radius:
                0 0 21px 21px;
            }

            .ilf-menu-dropdown {
              right: 0 !important;

              width: 180px;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .ilf-widget-wrapper *,
            .ilf-widget-wrapper *::before,
            .ilf-widget-wrapper *::after {
              animation-duration: .01ms !important;
              transition-duration: .01ms !important;
            }
          }

          ${customCss}
        `;

        document.head.appendChild(style);

        /*
         * ---------------------------------------------------------
         * HELPERS
         * ---------------------------------------------------------
         */

        function escapeHtml(str) {
          const div = document.createElement('div');
          div.textContent = String(str || '');
          return div.innerHTML;
        }

        const LINK_RE =
          /(https?:\/\/[^\s<]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})|(\+?\d[\d\-.\s()]{7,}\d)/g;

        function linkify(text) {
          return text.replace(
            LINK_RE,
            function (match, url, email, phone) {
              if (url) {
                const trailMatch =
                  url.match(/[).,!?]+$/);

                const trail =
                  trailMatch
                    ? trailMatch[0]
                    : '';

                const clean =
                  trail
                    ? url.slice(0, -trail.length)
                    : url;

                let label;

                try {
                  label =
                    new URL(clean)
                      .hostname
                      .replace(/^www\./, '');
                } catch (err) {
                  label = clean;
                }

                return (
                  `<a href="${clean}" target="_blank" rel="noopener noreferrer" class="ilf-inline-link">${label}</a>` +
                  trail
                );
              }

              if (email) {
                return `<a href="mailto:${email}" class="ilf-inline-link">${email}</a>`;
              }

              if (phone) {
                const digits =
                  phone.replace(/[^\d+]/g, '');

                if (
                  digits.replace(/\D/g, '').length < 7
                ) {
                  return match;
                }

                return `<a href="tel:${digits}" class="ilf-inline-link">${phone.trim()}</a>`;
              }

              return match;
            }
          );
        }

        function formatMessage(raw) {
          let html =
            escapeHtml(raw);

          html =
            html.replace(
              /\*\*(.+?)\*\*/g,
              '<strong>$1</strong>'
            );

          html =
            linkify(html);

          const lines =
            html.split('\n');

          let out = '';

          let listBuffer = [];

          let listType = null;

          function flushList() {
            if (!listBuffer.length) return;

            out +=
              `<${listType}>` +
              listBuffer
                .map(
                  function (li) {
                    return `<li>${li}</li>`;
                  }
                )
                .join('') +
              `</${listType}>`;

            listBuffer = [];
            listType = null;
          }

          lines.forEach(function (line) {
            const trimmed =
              line.trim();

            const bullet =
              trimmed.match(
                /^[-*•+]\s+(.*)/
              );

            const numbered =
              trimmed.match(
                /^\d+[.)]\s+(.*)/
              );

            if (bullet) {
              if (listType !== 'ul') {
                flushList();
                listType = 'ul';
              }

              listBuffer.push(
                bullet[1]
              );
            } else if (numbered) {
              if (listType !== 'ol') {
                flushList();
                listType = 'ol';
              }

              listBuffer.push(
                numbered[1]
              );
            } else {
              flushList();

              if (trimmed) {
                out += `<p>${trimmed}</p>`;
              }
            }
          });

          flushList();

          return (
            out ||
            `<p>${html}</p>`
          );
        }

        /*
         * ---------------------------------------------------------
         * STORAGE
         * ---------------------------------------------------------
         */

        const STORAGE_KEY =
          `ilf_chat_${botId}`;

        function loadStoredState() {
          try {
            const raw =
              localStorage.getItem(
                STORAGE_KEY
              );

            if (!raw) return null;

            const parsed =
              JSON.parse(raw);

            const age =
              Date.now() -
              (parsed.lastActivity || 0);

            if (
              age >
              sessionTimeoutMinutes *
              60 *
              1000
            ) {
              localStorage.removeItem(
                STORAGE_KEY
              );

              return null;
            }

            return parsed;
          } catch (err) {
            return null;
          }
        }

        function createSessionId() {
          if (
            window.crypto &&
            window.crypto.randomUUID
          ) {
            return window.crypto.randomUUID();
          }

          return (
            'sid_' +
            Date.now() +
            '_' +
            Math.random()
              .toString(36)
              .slice(2)
          );
        }

        const restored =
          loadStoredState();

        const state = {
          messages:
            restored &&
            Array.isArray(restored.messages)
              ? restored.messages
              : [
                  {
                    role: 'bot',
                    text: welcomeMessage,
                    cards: [],
                  },
                ],

          visitorMessageCount:
            restored
              ? Number(
                  restored.visitorMessageCount
                ) || 0
              : 0,

          leadPromptResolved:
            restored
              ? !!restored.leadPromptResolved
              : false,

          isOpen:
            restored
              ? !!restored.isOpen
              : false,

          ended:
            restored
              ? !!restored.ended
              : false,

          sessionId:
            restored &&
            restored.sessionId
              ? restored.sessionId
              : createSessionId(),

          visitorIdentity:
            restored
              ? restored.visitorIdentity ||
                null
              : null,

          persistChat:
            restored &&
            typeof restored.persistChat ===
              'boolean'
              ? restored.persistChat
              : true,

          testingPromptAnswered:
            restored
              ? !!restored.testingPromptAnswered
              : false,
        };

        function saveState() {
          try {
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({
                messages:
                  state.messages,

                visitorMessageCount:
                  state.visitorMessageCount,

                leadPromptResolved:
                  state.leadPromptResolved,

                isOpen:
                  state.isOpen,

                ended:
                  state.ended,

                sessionId:
                  state.sessionId,

                visitorIdentity:
                  state.visitorIdentity,

                persistChat:
                  state.persistChat,

                testingPromptAnswered:
                  state.testingPromptAnswered,

                lastActivity:
                  Date.now(),
              })
            );
          } catch (err) {}
        }

        function substituteName(text) {
          const first =
            state.visitorIdentity &&
            state.visitorIdentity.name
              ? state.visitorIdentity.name
                  .trim()
                  .split(/\s+/)[0]
              : '';

          return String(text || '')
            .replace(
              /\{name\}/g,
              first || 'there'
            );
        }

        /*
         * ---------------------------------------------------------
         * CONTAINER
         * ---------------------------------------------------------
         */

        const container =
          document.createElement('div');

        container.id =
          `ilf-widget-container-${botId}`;

        container.className =
          'ilf-widget-wrapper';

        if (
          position === 'top-right' ||
          position === 'top-left'
        ) {
          container.classList.add(
            'ilf-top'
          );
        }

        /*
         * ---------------------------------------------------------
         * HTML
         * ---------------------------------------------------------
         */

        const initials =
          String(
            config.botName ||
              'AI'
          )
            .trim()
            .charAt(0)
            .toUpperCase();

        /*
         * Build trigger avatar inner HTML
         * — shows logo image if available, else initials placeholder
         */
        const triggerAvatarInner = config.logoUrl
          ? `<img src="${escapeHtml(config.logoUrl)}" alt="" />`
          : `<div class="ilf-trigger-avatar-placeholder">${initials}</div>`;

        container.innerHTML = `

          <div
            id="ilf-expand-backdrop-${botId}"
            class="ilf-expand-backdrop">
          </div>


          <div
            id="ilf-chat-box-${botId}"
            class="ilf-chat-window"
            role="dialog"
            aria-label="${escapeHtml(
              config.botName ||
                'Chat Assistant'
            )}"
          >

            <div class="ilf-chat-header">

              <div class="ilf-header-brand">

                ${
                  config.logoUrl
                    ? `
                      <img
                        src="${escapeHtml(
                          config.logoUrl
                        )}"
                        alt=""
                      />
                    `
                    : `
                      <div class="ilf-brand-placeholder">
                        ${initials}
                      </div>
                    `
                }

                <div class="ilf-brand-text">

                  <span class="ilf-brand-name">
                    ${escapeHtml(
                      config.botName ||
                        'Chat Assistant'
                    )}
                  </span>

                  <span class="ilf-brand-status">
                    <span class="ilf-status-dot"></span>
                    Online · Ready to help
                  </span>

                </div>

              </div>


              <div class="ilf-header-actions">

                <button
                  id="ilf-menu-toggle-${botId}"
                  class="ilf-icon-btn"
                  type="button"
                  title="More options"
                  aria-label="More options"
                >
                  ⋯
                </button>

                <button
                  id="ilf-minimize-${botId}"
                  class="ilf-icon-btn"
                  type="button"
                  title="Minimize"
                  aria-label="Minimize"
                >
                  −
                </button>


                <div
                  id="ilf-menu-dropdown-${botId}"
                  class="ilf-menu-dropdown"
                >

                  <button
                    id="ilf-menu-expand-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    <span>⛶</span>
                    <span>Expand window</span>
                  </button>

                  <button
                    id="ilf-menu-transcript-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    <span>↓</span>
                    <span>Download transcript</span>
                  </button>

                  <button
                    id="ilf-menu-ticket-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    <span>✦</span>
                    <span>Contact support</span>
                  </button>

                  <button
                    id="ilf-menu-end-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    <span>×</span>
                    <span>End chat</span>
                  </button>

                </div>

              </div>

            </div>


            <div
              id="ilf-messages-${botId}"
              class="ilf-messages"
            ></div>


            <div class="ilf-input-area">

              <div class="ilf-input-wrap">

                <input
                  type="text"
                  id="ilf-input-${botId}"
                  class="ilf-input-field"
                  placeholder="Ask me anything..."
                  autocomplete="off"
                  aria-label="Message"
                />

                <button
                  type="button"
                  id="ilf-send-${botId}"
                  class="ilf-send-btn"
                  aria-label="Send message"
                  title="Send"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M22 2L11 13"></path>
                    <path d="M22 2L15 22L11 13L2 9L22 2Z"></path>
                  </svg>
                </button>

              </div>

            </div>

          </div>


          <!-- ================================================
               LUXURY PILL TRIGGER BUTTON
               ================================================ -->
          <button
            id="ilf-trigger-${botId}"
            class="ilf-trigger-btn"
            type="button"
            title="Open Chat"
            aria-label="Open Chat"
          >

            <!-- Animated green online dot — top right -->
            <span class="ilf-trigger-online-dot"></span>

            <!-- Left: avatar / favicon -->
            <span class="ilf-trigger-avatar">
              ${triggerAvatarInner}
              <!-- Close icon shown when chat is open -->
              <span class="ilf-trigger-avatar-close">×</span>
            </span>

            <!-- Right: heading + subtext -->
            <span
              id="ilf-trigger-text-${botId}"
              class="ilf-trigger-text"
            >
              <span
                id="ilf-trigger-heading-${botId}"
                class="ilf-trigger-heading"
              >
                ${escapeHtml(triggerHeading)}
              </span>
              <span
                id="ilf-trigger-subtext-${botId}"
                class="ilf-trigger-subtext"
              >
                ${escapeHtml(triggerSubtext)}
              </span>
            </span>

          </button>
        `;

        document.body.appendChild(
          container
        );

        /*
         * ---------------------------------------------------------
         * ELEMENTS
         * ---------------------------------------------------------
         */

        const chatBox =
          document.getElementById(
            `ilf-chat-box-${botId}`
          );

        const triggerBtn =
          document.getElementById(
            `ilf-trigger-${botId}`
          );

        const minimizeBtn =
          document.getElementById(
            `ilf-minimize-${botId}`
          );

        const menuToggleBtn =
          document.getElementById(
            `ilf-menu-toggle-${botId}`
          );

        const menuDropdown =
          document.getElementById(
            `ilf-menu-dropdown-${botId}`
          );

        const menuExpandBtn =
          document.getElementById(
            `ilf-menu-expand-${botId}`
          );

        const menuTranscriptBtn =
          document.getElementById(
            `ilf-menu-transcript-${botId}`
          );

        const menuTicketBtn =
          document.getElementById(
            `ilf-menu-ticket-${botId}`
          );

        const menuEndBtn =
          document.getElementById(
            `ilf-menu-end-${botId}`
          );

        const sendBtn =
          document.getElementById(
            `ilf-send-${botId}`
          );

        const inputField =
          document.getElementById(
            `ilf-input-${botId}`
          );

        const messagesContainer =
          document.getElementById(
            `ilf-messages-${botId}`
          );

        const expandBackdrop =
          document.getElementById(
            `ilf-expand-backdrop-${botId}`
          );

        const triggerHeadingEl =
          document.getElementById(
            `ilf-trigger-heading-${botId}`
          );

        const triggerSubtextEl =
          document.getElementById(
            `ilf-trigger-subtext-${botId}`
          );

        /*
         * ---------------------------------------------------------
         * OPEN / CLOSE
         * ---------------------------------------------------------
         */

        function setOpen(open) {
          chatBox.classList.toggle(
            'open',
            !!open
          );

          /*
           * Pill trigger — toggle open class
           * which swaps avatar to × and dims text
           */
          triggerBtn.classList.toggle(
            'ilf-open',
            !!open
          );

          /*
           * Update heading text to reflect state
           */
          if (triggerHeadingEl) {
            triggerHeadingEl.textContent =
              open
                ? 'Close chat'
                : triggerHeading;
          }

          if (triggerSubtextEl) {
            triggerSubtextEl.textContent =
              open
                ? 'Click to minimise'
                : triggerSubtext;
          }

          state.isOpen =
            !!open;

          saveState();

          if (open) {
            setTimeout(function () {
              inputField.focus();
            }, 220);
          }
        }

        function toggleChat() {
          setOpen(
            !chatBox.classList.contains(
              'open'
            )
          );
        }

        triggerBtn.addEventListener(
          'click',
          toggleChat
        );

        minimizeBtn.addEventListener(
          'click',
          function () {
            setOpen(false);
            menuDropdown.classList.remove(
              'open'
            );
          }
        );

        /*
         * ---------------------------------------------------------
         * MENU
         * ---------------------------------------------------------
         */

        menuToggleBtn.addEventListener(
          'click',
          function (event) {
            event.stopPropagation();

            menuDropdown.classList.toggle(
              'open'
            );
          }
        );

        menuDropdown.addEventListener(
          'click',
          function (event) {
            event.stopPropagation();
          }
        );

        document.addEventListener(
          'click',
          function (event) {
            if (
              !menuDropdown.contains(
                event.target
              ) &&
              event.target !==
                menuToggleBtn
            ) {
              menuDropdown.classList.remove(
                'open'
              );
            }
          }
        );

        /*
         * ---------------------------------------------------------
         * EXPAND
         * ---------------------------------------------------------
         */

        function setExpanded(expanded) {
          container.classList.toggle(
            'ilf-expanded',
            !!expanded
          );

          menuExpandBtn.innerHTML =
            expanded
              ? '<span>⛶</span><span>Collapse window</span>'
              : '<span>⛶</span><span>Expand window</span>';
        }

        menuExpandBtn.addEventListener(
          'click',
          function () {
            const expanded =
              container.classList.contains(
                'ilf-expanded'
              );

            setExpanded(!expanded);

            menuDropdown.classList.remove(
              'open'
            );
          }
        );

        expandBackdrop.addEventListener(
          'click',
          function () {
            setExpanded(false);
          }
        );

        /*
         * ESC closes menu/expanded
         */

        document.addEventListener(
          'keydown',
          function (event) {
            if (event.key !== 'Escape')
              return;

            menuDropdown.classList.remove(
              'open'
            );

            if (
              container.classList.contains(
                'ilf-expanded'
              )
            ) {
              setExpanded(false);
            }
          }
        );

        /*
         * RESTORE OPEN STATE
         */

        if (state.isOpen) {
          setOpen(true);
        }

        /*
         * ---------------------------------------------------------
         * STORAGE SYNC
         * ---------------------------------------------------------
         */

        window.addEventListener(
          'storage',
          function (event) {
            if (
              event.key !== STORAGE_KEY ||
              !event.newValue
            ) {
              return;
            }

            try {
              const updated =
                JSON.parse(
                  event.newValue
                );

              if (
                typeof updated.isOpen ===
                  'boolean' &&
                updated.isOpen !==
                  chatBox.classList.contains(
                    'open'
                  )
              ) {
                setOpen(
                  updated.isOpen
                );
              }
            } catch (err) {}
          }
        );

        /*
         * ---------------------------------------------------------
         * RENDER BOT
         * ---------------------------------------------------------
         */

        function renderBotMessage(
          text,
          options,
          clickable,
          cards
        ) {
          const row =
            document.createElement(
              'div'
            );

          row.className =
            'ilf-message-row bot';

          const bubble =
            document.createElement(
              'div'
            );

          bubble.className =
            'ilf-msg-bot';

          bubble.innerHTML =
            formatMessage(text);

          row.appendChild(
            bubble
          );

          messagesContainer.appendChild(
            row
          );

          if (
            options &&
            options.length &&
            clickable
          ) {
            const optionsWrap =
              document.createElement(
                'div'
              );

            optionsWrap.className =
              'ilf-reply-options';

            options.forEach(
              function (option) {
                const btn =
                  document.createElement(
                    'button'
                  );

                btn.className =
                  'ilf-option-btn';

                btn.type = 'button';

                btn.textContent =
                  option;

                btn.addEventListener(
                  'click',
                  function () {
                    optionsWrap.style.display =
                      'none';

                    if (
                      isContactTrigger(
                        option
                      )
                    ) {
                      renderUserMessage(
                        option
                      );

                      state.messages.push({
                        role: 'user',
                        text: option,
                      });

                      saveState();

                      showLeadForm();
                    } else {
                      sendMessage(
                        option
                      );
                    }
                  }
                );

                optionsWrap.appendChild(
                  btn
                );
              }
            );

            messagesContainer.appendChild(
              optionsWrap
            );
          }

          if (
            cards &&
            cards.length
          ) {
            renderCards(cards);
          }

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
        }

        function renderUserMessage(text) {
          const row =
            document.createElement(
              'div'
            );

          row.className =
            'ilf-message-row user';

          const bubble =
            document.createElement(
              'div'
            );

          bubble.className =
            'ilf-msg-user';

          bubble.textContent =
            text;

          row.appendChild(
            bubble
          );

          messagesContainer.appendChild(
            row
          );
        }

        /*
         * ---------------------------------------------------------
         * THINKING
         * ---------------------------------------------------------
         */

        function showThinking() {
          const row =
            document.createElement(
              'div'
            );

          row.className =
            'ilf-message-row bot';

          const thinking =
            document.createElement(
              'div'
            );

          thinking.className =
            'ilf-thinking';

          thinking.innerHTML =
            '<span></span><span></span><span></span>';

          row.appendChild(
            thinking
          );

          messagesContainer.appendChild(
            row
          );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          return row;
        }

        /*
         * ---------------------------------------------------------
         * QUICK OPTIONS
         * ---------------------------------------------------------
         */

        function renderQuickOptions() {
          if (
            !quickOptions.length
          ) {
            return;
          }

          const existing =
            document.getElementById(
              `ilf-options-container-${botId}`
            );

          if (existing)
            existing.remove();

          const allOptions =
            quickOptions.concat([
              {
                label:
                  'Something else',
                answer:
                  'custom',
              },
            ]);

          const box =
            document.createElement(
              'div'
            );

          box.id =
            `ilf-options-container-${botId}`;

          box.className =
            'ilf-reply-options';

          allOptions.forEach(
            function (option) {
              const btn =
                document.createElement(
                  'button'
                );

              btn.className =
                'ilf-option-btn';

              btn.type =
                'button';

              btn.textContent =
                option.label;

              btn.addEventListener(
                'click',
                function () {
                  box.style.display =
                    'none';

                  const label =
                    option.label;

                  const answer =
                    option.answer;

                  renderUserMessage(
                    label
                  );

                  state.messages.push({
                    role: 'user',
                    text: label,
                  });

                  saveState();

                  if (
                    isContactTrigger(
                      label
                    ) ||
                    isContactTrigger(
                      answer
                    )
                  ) {
                    showLeadForm();
                  } else if (
                    answer === 'custom'
                  ) {
                    inputField.focus();

                    setTimeout(
                      function () {
                        const followUp =
                          'How can I help you today? Please type your request below.';

                        renderBotMessage(
                          followUp,
                          [],
                          false
                        );

                        state.messages.push({
                          role: 'bot',
                          text: followUp,
                        });

                        saveState();

                        messagesContainer.scrollTop =
                          messagesContainer.scrollHeight;
                      },
                      250
                    );
                  } else {
                    setTimeout(
                      function () {
                        renderBotMessage(
                          answer,
                          [],
                          false
                        );

                        state.messages.push({
                          role: 'bot',
                          text: answer,
                        });

                        saveState();

                        messagesContainer.scrollTop =
                          messagesContainer.scrollHeight;
                      },
                      250
                    );
                  }
                }
              );

              box.appendChild(
                btn
              );
            }
          );

          messagesContainer.appendChild(
            box
          );
        }

        /*
         * ---------------------------------------------------------
         * HISTORY
         * ---------------------------------------------------------
         */

        function renderConversationHistory() {
          messagesContainer.innerHTML =
            '';

          state.messages.forEach(
            function (message, index) {
              const isLast =
                index ===
                state.messages.length - 1;

              if (
                message.role ===
                'user'
              ) {
                renderUserMessage(
                  message.text
                );
              } else {
                renderBotMessage(
                  message.text,
                  message.options,
                  isLast,
                  message.cards
                );
              }
            }
          );

          if (
            !restored &&
            quickOptions.length
          ) {
            renderQuickOptions();
          }

          if (state.ended) {
            renderEndedBlock();
          }

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
        }

        /*
         * ---------------------------------------------------------
         * PRE CHAT
         * ---------------------------------------------------------
         */

        function formatPhoneAsTyped(
          value
        ) {
          const cleaned =
            String(value || '')
              .replace(/[^\d+]/g, '');

          if (
            cleaned.startsWith('+') &&
            !cleaned.startsWith('+1')
          ) {
            return cleaned;
          }

          const digits =
            cleaned.replace(
              /\+/g,
              ''
            );

          if (digits.length <= 3)
            return digits;

          if (digits.length <= 6) {
            return `(${digits.slice(
              0,
              3
            )}) ${digits.slice(3)}`;
          }

          return `(${digits.slice(
            0,
            3
          )}) ${digits.slice(
            3,
            6
          )}-${digits.slice(6, 10)}`;
        }

        function renderPreChatForm() {
          const form =
            document.createElement(
              'div'
            );

          form.className =
            'ilf-pre-chat-form';

          form.innerHTML = `

            <p>
              Before we get started, could you share a few details?
            </p>

            <input
              type="text"
              class="ilf-lead-input"
              placeholder="Your name"
            />

            <input
              type="email"
              class="ilf-lead-input"
              placeholder="Your email"
            />

            <input
              type="tel"
              class="ilf-lead-input"
              placeholder="Phone number"
            />

            <button
              type="button"
              class="ilf-lead-submit"
            >
              Start chat
            </button>

          `;

          messagesContainer.appendChild(
            form
          );

          const inputs =
            form.querySelectorAll(
              'input'
            );

          const nameInput =
            inputs[0];

          const emailInput =
            inputs[1];

          const phoneInput =
            inputs[2];

          const submit =
            form.querySelector(
              '.ilf-lead-submit'
            );

          phoneInput.addEventListener(
            'input',
            function (event) {
              event.target.value =
                formatPhoneAsTyped(
                  event.target.value
                );
            }
          );

          submit.addEventListener(
            'click',
            async function () {
              const name =
                nameInput.value.trim();

              const email =
                emailInput.value.trim();

              const phone =
                phoneInput.value.trim();

              if (
                !name ||
                !email ||
                !phone
              ) {
                alert(
                  'Please fill in your name, email, and phone.'
                );

                return;
              }

              submit.disabled =
                true;

              submit.textContent =
                'Starting...';

              state.visitorIdentity =
                {
                  name,
                  email,
                  phone,
                };

              state.messages[0].text =
                substituteName(
                  welcomeMessage
                );

              saveState();

              try {
                await fetch(
                  `${baseUrl}/api/leads`,
                  {
                    method: 'POST',

                    headers: {
                      'Content-Type':
                        'application/json',
                    },

                    body: JSON.stringify({
                      botId,
                      name,
                      email,
                      phone,
                      message:
                        '(Captured automatically when the visitor started a chat)',

                      sourceUrl:
                        window.location.href,
                    }),
                  }
                );
              } catch (err) {}

              form.remove();

              renderConversationHistory();
            }
          );
        }

        /*
         * ---------------------------------------------------------
         * LEAD FORM
         * ---------------------------------------------------------
         */

        function showLeadForm() {
          if (
            state.leadPromptResolved
          ) {
            return;
          }

          if (
            document.getElementById(
              `ilf-lead-form-${botId}`
            )
          ) {
            return;
          }

          const form =
            document.createElement(
              'div'
            );

          form.id =
            `ilf-lead-form-${botId}`;

          form.className =
            'ilf-lead-form';

          form.innerHTML = `

            <p>
              ${escapeHtml(
                leadCapturePrompt
              )}
            </p>

            <input
              type="text"
              class="ilf-lead-input"
              placeholder="Your name"
            />

            <input
              type="email"
              class="ilf-lead-input"
              placeholder="Your email"
            />

            <input
              type="tel"
              class="ilf-lead-input"
              placeholder="Phone number (optional)"
            />

            <textarea
              class="ilf-lead-textarea"
              placeholder="Anything else we should know? (optional)"
              rows="2"
            ></textarea>

            <button
              type="button"
              class="ilf-lead-submit"
            >
              Send details
            </button>

            <button
              type="button"
              class="ilf-lead-cancel"
            >
              No thanks
            </button>

          `;

          messagesContainer.appendChild(
            form
          );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          const inputs =
            form.querySelectorAll(
              'input'
            );

          const nameInput =
            inputs[0];

          const emailInput =
            inputs[1];

          const phoneInput =
            inputs[2];

          const textarea =
            form.querySelector(
              'textarea'
            );

          const submit =
            form.querySelector(
              '.ilf-lead-submit'
            );

          const cancel =
            form.querySelector(
              '.ilf-lead-cancel'
            );

          phoneInput.addEventListener(
            'input',
            function (event) {
              event.target.value =
                formatPhoneAsTyped(
                  event.target.value
                );
            }
          );

          cancel.addEventListener(
            'click',
            function () {
              form.remove();

              state.leadPromptResolved =
                true;

              saveState();
            }
          );

          submit.addEventListener(
            'click',
            async function () {
              const name =
                nameInput.value.trim();

              const email =
                emailInput.value.trim();

              const phone =
                phoneInput.value.trim();

              const message =
                textarea.value.trim();

              if (
                !name ||
                !email
              ) {
                alert(
                  'Please enter your name and email.'
                );

                return;
              }

              submit.disabled =
                true;

              submit.textContent =
                'Sending...';

              try {
                const response =
                  await fetch(
                    `${baseUrl}/api/leads`,
                    {
                      method: 'POST',

                      headers: {
                        'Content-Type':
                          'application/json',
                      },

                      body: JSON.stringify({
                        botId,

                        name,

                        email,

                        phone:
                          phone ||
                          undefined,

                        message:
                          message ||
                          undefined,

                        sourceUrl:
                          window.location.href,
                      }),
                    }
                  );

                if (!response.ok) {
                  throw new Error(
                    'Lead submission failed'
                  );
                }

                state.leadPromptResolved =
                  true;

                saveState();

                form.innerHTML = `
                  <p>
                    Thanks, ${escapeHtml(
                      name
                    )}! We'll be in touch soon.
                  </p>
                `;
              } catch (err) {
                alert(
                  'Could not submit. Please try again.'
                );

                submit.disabled =
                  false;

                submit.textContent =
                  'Send details';
              }

              messagesContainer.scrollTop =
                messagesContainer.scrollHeight;
            }
          );
        }

        /*
         * ---------------------------------------------------------
         * CARDS
         * ---------------------------------------------------------
         */

        function siteLogoUrl(pageUrl) {
          try {
            const host =
              new URL(
                pageUrl
              ).hostname;

            return (
              'https://www.google.com/s2/favicons?sz=128&domain=' +
              encodeURIComponent(host)
            );
          } catch (err) {
            return null;
          }
        }

        function playIconSvg() {
          return `
            <svg
              viewBox="0 0 24 24"
              fill="white"
            >
              <circle
                cx="12"
                cy="12"
                r="11"
                fill="rgba(0,0,0,.35)"
              />
              <path
                d="M10 8l6 4-6 4V8z"
                fill="white"
              />
            </svg>
          `;
        }

        function openVideoModal(card) {
          const backdrop =
            document.createElement(
              'div'
            );

          backdrop.className =
            'ilf-video-modal-backdrop';

          const modal =
            document.createElement(
              'div'
            );

          modal.className =
            'ilf-video-modal';

          const close =
            document.createElement(
              'button'
            );

          close.className =
            'ilf-video-modal-close';

          close.type =
            'button';

          close.textContent =
            '×';

          let player;

          if (
            /\.(mp4|webm|ogg)(\?|$)/i.test(
              card.embedUrl
            )
          ) {
            player =
              document.createElement(
                'video'
              );

            player.src =
              card.embedUrl;

            player.controls =
              true;

            player.autoplay =
              true;

            player.playsInline =
              true;
          } else {
            player =
              document.createElement(
                'iframe'
              );

            player.src =
              card.embedUrl;

            player.allow =
              'autoplay; encrypted-media; picture-in-picture';

            player.allowFullscreen =
              true;
          }

          modal.appendChild(
            close
          );

          modal.appendChild(
            player
          );

          backdrop.appendChild(
            modal
          );

          document.body.appendChild(
            backdrop
          );

          function closeModal() {
            backdrop.remove();
          }

          close.addEventListener(
            'click',
            closeModal
          );

          backdrop.addEventListener(
            'click',
            function (event) {
              if (
                event.target ===
                backdrop
              ) {
                closeModal();
              }
            }
          );
        }

        function buildCardEl(card) {
          const element =
            document.createElement(
              card.type === 'video'
                ? 'div'
                : 'a'
            );

          element.className =
            'ilf-card';

          if (
            card.type === 'page'
          ) {
            element.href =
              card.url;

            element.target =
              '_blank';

            element.rel =
              'noopener noreferrer';
          }

          const imageWrap =
            document.createElement(
              'div'
            );

          imageWrap.className =
            'ilf-card-img-wrap';

          const fallback =
            siteLogoUrl(
              card.url
            );

          const imageUrl =
            card.image ||
            fallback;

          if (imageUrl) {
            const image =
              document.createElement(
                'img'
              );

            image.src =
              imageUrl;

            image.alt =
              card.title ||
              '';

            image.loading =
              'lazy';

            if (!card.image) {
              imageWrap.classList.add(
                'ilf-card-logo-fallback'
              );
            }

            image.addEventListener(
              'error',
              function () {
                if (
                  card.image &&
                  fallback &&
                  image.src !==
                    fallback
                ) {
                  image.src =
                    fallback;

                  imageWrap.classList.add(
                    'ilf-card-logo-fallback'
                  );
                } else {
                  image.remove();
                }
              }
            );

            imageWrap.appendChild(
              image
            );
          }

          if (
            card.type === 'video'
          ) {
            const overlay =
              document.createElement(
                'div'
              );

            overlay.className =
              'ilf-play-overlay';

            overlay.innerHTML =
              playIconSvg();

            imageWrap.appendChild(
              overlay
            );

            element.addEventListener(
              'click',
              function () {
                openVideoModal(
                  card
                );
              }
            );
          }

          const title =
            document.createElement(
              'div'
            );

          title.className =
            'ilf-card-title';

          title.textContent =
            card.title ||
            card.url ||
            '';

          element.appendChild(
            imageWrap
          );

          element.appendChild(
            title
          );

          return element;
        }

        function renderCards(cards) {
          if (
            !cards ||
            !cards.length
          ) {
            return;
          }

          const wrap =
            document.createElement(
              'div'
            );

          wrap.className =
            cards.length > 1
              ? 'ilf-cards-slider'
              : 'ilf-cards-single';

          cards.forEach(
            function (card) {
              wrap.appendChild(
                buildCardEl(card)
              );
            }
          );

          messagesContainer.appendChild(
            wrap
          );
        }

        /*
         * ---------------------------------------------------------
         * END CHAT
         * ---------------------------------------------------------
         */

        function renderEndedBlock() {
          if (
            document.getElementById(
              `ilf-ended-${botId}`
            )
          ) {
            return;
          }

          const block =
            document.createElement(
              'div'
            );

          block.id =
            `ilf-ended-${botId}`;

          block.className =
            'ilf-ended-block';

          block.innerHTML = `
            <p>
              This conversation has ended.
            </p>

            <button
              type="button"
              class="ilf-restart-btn"
            >
              Start New Chat
            </button>
          `;

          messagesContainer.appendChild(
            block
          );

          block
            .querySelector(
              '.ilf-restart-btn'
            )
            .addEventListener(
              'click',
              restartChat
            );
        }

        function buildTranscriptText() {
          const botLabel =
            config.botName ||
            'Assistant';

          const lines =
            state.messages.map(
              function (message) {
                const speaker =
                  message.role ===
                  'user'
                    ? 'You'
                    : botLabel;

                let entry =
                  `${speaker}: ${message.text}`;

                if (
                  message.cards &&
                  message.cards.length
                ) {
                  entry +=
                    '\n' +
                    message.cards
                      .map(
                        function (card) {
                          return (
                            `  • ${card.title}: ${card.url}`
                          );
                        }
                      )
                      .join('\n');
                }

                return entry;
              }
            );

          return (
            `Chat Transcript — ${botLabel}\n` +
            `${new Date().toLocaleString()}\n` +
            `${'='.repeat(40)}\n\n` +
            lines.join('\n\n') +
            '\n'
          );
        }

        function downloadTranscript() {
          try {
            const blob =
              new Blob(
                [
                  buildTranscriptText(),
                ],
                {
                  type:
                    'text/plain;charset=utf-8',
                }
              );

            const url =
              URL.createObjectURL(
                blob
              );

            const a =
              document.createElement(
                'a'
              );

            a.href =
              url;

            a.download =
              `chat-transcript-${botId}-${Date.now()}.txt`;

            document.body.appendChild(
              a
            );

            a.click();

            a.remove();

            setTimeout(
              function () {
                URL.revokeObjectURL(
                  url
                );
              },
              1000
            );
          } catch (err) {
            console.error(
              '[ILF Widget] Transcript failed',
              err
            );
          }
        }

        function endChat() {
          if (state.ended)
            return;

          if (
            !confirm(
              'Are you sure you want to end this chat?'
            )
          ) {
            return;
          }

          if (
            confirm(
              'Would you like to download a transcript of this chat?'
            )
          ) {
            downloadTranscript();
          }

          state.ended =
            true;

          saveState();

          inputField.disabled =
            true;

          sendBtn.disabled =
            true;

          menuEndBtn.disabled =
            true;

          menuTicketBtn.disabled =
            true;

          renderEndedBlock();
        }

        function resetConversationState() {
          try {
            localStorage.removeItem(
              STORAGE_KEY
            );
          } catch (err) {}

          state.sessionId =
            createSessionId();

          state.messages = [
            {
              role: 'bot',
              text:
                substituteName(
                  welcomeMessage
                ),
              cards: [],
            },
          ];

          state.visitorMessageCount =
            0;

          state.leadPromptResolved =
            false;

          state.ended =
            false;

          state.persistChat =
            true;

          state.testingPromptAnswered =
            false;

          messagesContainer.innerHTML =
            '';

          renderBotMessage(
            state.messages[0].text,
            [],
            false,
            []
          );

          renderQuickOptions();

          inputField.disabled =
            false;

          sendBtn.disabled =
            false;

          menuEndBtn.disabled =
            false;

          menuTicketBtn.disabled =
            false;

          saveState();
        }

        function restartChat() {
          resetConversationState();
        }

        /*
         * ---------------------------------------------------------
         * MENU ACTIONS
         * ---------------------------------------------------------
         */

        menuTranscriptBtn.addEventListener(
          'click',
          function () {
            menuDropdown.classList.remove(
              'open'
            );

            downloadTranscript();
          }
        );

        menuTicketBtn.addEventListener(
          'click',
          function () {
            menuDropdown.classList.remove(
              'open'
            );

            showLeadForm();
          }
        );

        menuEndBtn.addEventListener(
          'click',
          function () {
            menuDropdown.classList.remove(
              'open'
            );

            endChat();
          }
        );

        /*
         * ---------------------------------------------------------
         * CONTACT / TESTING
         * ---------------------------------------------------------
         */

        const CONTACT_RE =
          /contact\s*(us|support)|talk\s*to\s*(a\s*|our\s*)?(support|human|team|agent|someone)|speak\s*(to|with)\s*(a\s*|our\s*)?(support|human|team|agent|someone)|open\s*a\s*ticket|get\s*in\s*touch|customer\s*support/i;

        const TESTING_RE =
          /^(test|testing)([\s.!]+(test|testing))*[\s.!]*$/i;

        function isContactTrigger(text) {
          return !!text &&
            CONTACT_RE.test(
              text
            );
        }

        /*
         * ---------------------------------------------------------
         * SEND MESSAGE
         * ---------------------------------------------------------
         */

        async function sendMessage(
          presetText
        ) {
          if (state.ended)
            return;

          const text =
            presetText !==
            undefined
              ? String(
                  presetText
                ).trim()
              : inputField.value.trim();

          if (!text)
            return;

          if (
            isContactTrigger(text)
          ) {
            renderUserMessage(
              text
            );

            state.messages.push({
              role: 'user',
              text,
            });

            saveState();

            if (
              presetText ===
              undefined
            ) {
              inputField.value =
                '';
            }

            showLeadForm();

            return;
          }

          renderUserMessage(
            text
          );

          state.messages.push({
            role: 'user',
            text,
          });

          state.visitorMessageCount +=
            1;

          saveState();

          if (
            presetText ===
            undefined
          ) {
            inputField.value =
              '';
          }

          const optionsBox =
            document.getElementById(
              `ilf-options-container-${botId}`
            );

          if (optionsBox) {
            optionsBox.style.display =
              'none';
          }

          await sendMessageToApi(
            text
          );
        }

        /*
         * ---------------------------------------------------------
         * API
         * ---------------------------------------------------------
         */

        async function sendMessageToApi(
          text
        ) {
          const thinking =
            showThinking();

          let replyText =
            'Sorry, something went wrong processing your request.';

          let replyOptions =
            [];

          let replyCards =
            [];

          try {
            const history =
              state.messages
                .slice(0, -1)
                .slice(-8)
                .map(
                  function (message) {
                    return {
                      role:
                        message.role ===
                        'user'
                          ? 'user'
                          : 'assistant',

                      content:
                        message.text,
                    };
                  }
                );

            const response =
              await fetch(
                `${baseUrl}/api/chat`,
                {
                  method: 'POST',

                  headers: {
                    'Content-Type':
                      'application/json',
                  },

                  body: JSON.stringify({
                    botId,

                    message: text,

                    history,

                    sessionId:
                      state.sessionId,

                    visitorName:
                      state.visitorIdentity
                        ? state
                            .visitorIdentity
                            .name
                        : undefined,

                    visitorEmail:
                      state.visitorIdentity
                        ? state
                            .visitorIdentity
                            .email
                        : undefined,

                    visitorPhone:
                      state.visitorIdentity
                        ? state
                            .visitorIdentity
                            .phone
                        : undefined,

                    persist:
                      state.persistChat,
                  }),
                }
              );

            const data =
              await response.json();

            replyText =
              data.reply ||
              data.error ||
              replyText;

            replyOptions =
              Array.isArray(
                data.options
              )
                ? data.options
                : [];

            replyCards =
              Array.isArray(
                data.cards
              )
                ? data.cards
                : [];
          } catch (err) {
            console.error(
              '[ILF Widget] Chat API error',
              err
            );

            replyText =
              'Network error. Could not reach the AI engine.';
          }

          if (thinking) {
            thinking.remove();
          }

          renderBotMessage(
            replyText,
            replyOptions,
            true,
            replyCards
          );

          state.messages.push({
            role: 'bot',
            text: replyText,
            options:
              replyOptions,
            cards:
              replyCards,
          });

          saveState();

          if (
            leadCaptureEnabled &&
            leadCaptureTriggerCount >
              0 &&
            state.visitorMessageCount >=
              leadCaptureTriggerCount
          ) {
            showLeadForm();
          }
        }

        /*
         * ---------------------------------------------------------
         * EVENTS
         * ---------------------------------------------------------
         */

        sendBtn.addEventListener(
          'click',
          function () {
            sendMessage();
          }
        );

        inputField.addEventListener(
          'keydown',
          function (event) {
            if (
              event.key ===
              'Enter'
            ) {
              event.preventDefault();

              sendMessage();
            }
          }
        );

        /*
         * ---------------------------------------------------------
         * INITIAL RENDER
         * ---------------------------------------------------------
         */

        const needsPreChat =
          preChatFormEnabled &&
          !state.visitorIdentity;

        if (needsPreChat) {
          renderPreChatForm();
        } else {
          if (
            !state.messages[0] ||
            !state.messages[0].text
          ) {
            state.messages = [
              {
                role: 'bot',
                text:
                  substituteName(
                    welcomeMessage
                  ),
                cards: [],
              },
            ];
          }

          renderConversationHistory();
        }

        if (state.ended) {
          inputField.disabled =
            true;

          sendBtn.disabled =
            true;

          menuEndBtn.disabled =
            true;

          menuTicketBtn.disabled =
            true;
        }

        /*
         * ---------------------------------------------------------
         * FINAL SAFETY
         * ---------------------------------------------------------
         */

        console.log(
          `[ILF Widget] ${config.botName || 'Chat Assistant'} loaded successfully.`
        );
      })
      .catch(function (error) {
        console.error(
          '[ILF Widget] Initialization failed:',
          error
        );
      });
  }

  /*
   * -----------------------------------------------------------
   * INITIALIZE
   * -----------------------------------------------------------
   */

  if (
    document.readyState ===
    'loading'
  ) {
    document.addEventListener(
      'DOMContentLoaded',
      initWidget
    );
  } else {
    initWidget();
  }
})();