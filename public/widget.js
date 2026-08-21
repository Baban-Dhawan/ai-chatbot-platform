(function () {
  function initWidget() {
    const scriptTag =
      document.currentScript ||
      document.querySelector('script[data-bot-id]');

    if (!scriptTag) return;

    const botId = scriptTag.getAttribute('data-bot-id');
    if (!botId) return;

    const baseUrl = new URL(scriptTag.src).origin;

    const existingContainer = document.getElementById(
      `ilf-widget-container-${botId}`
    );

    if (existingContainer) existingContainer.remove();

    const existingStyle = document.getElementById(
      `ilf-custom-style-${botId}`
    );

    if (existingStyle) existingStyle.remove();

    fetch(`${baseUrl}/api/bot?botId=${botId}&t=${Date.now()}`)
      .then((res) => res.json())
      .then((config) => {
        if (!config || config.botActive === false) return;

        /* ============================================================
           CONFIG
        ============================================================ */

        const themeColor = config.themeColor || '#6366F1';
        const textColor = config.textColor || '#172033';
        const bgColor = config.bgColor || '#FFFFFF';

        const position = config.position || 'bottom-right';

        const padding = config.padding
          ? `${config.padding}px`
          : '14px';

        const iconPadding = config.iconPadding
          ? `${config.iconPadding}px`
          : '12px';

        const customCss = config.customCss || '';

        const welcomeMessage =
          config.welcomeMessage ||
          'Hello! How can I help you today?';

        const quickOptions = config.quickOptions || [];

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

        const hasOptions = quickOptions.length > 0;

        /* ============================================================
           POSITION
        ============================================================ */

        let posStyles =
          'bottom:24px;right:24px;flex-direction:column;align-items:flex-end;';

        if (position === 'bottom-left') {
          posStyles =
            'bottom:24px;left:24px;flex-direction:column;align-items:flex-start;';
        }

        if (position === 'top-right') {
          posStyles =
            'top:24px;right:24px;flex-direction:column-reverse;align-items:flex-end;';
        }

        if (position === 'top-left') {
          posStyles =
            'top:24px;left:24px;flex-direction:column-reverse;align-items:flex-start;';
        }

        /* ============================================================
           STYLES
        ============================================================ */

        const styleElement = document.createElement('style');

        styleElement.id =
          `ilf-custom-style-${botId}`;

        styleElement.innerHTML = `

          /* ========================================================
             ROOT
          ======================================================== */

          .ilf-widget-wrapper {
            position: fixed !important;
            z-index: 999999 !important;

            display: flex !important;

            gap: 14px;

            ${posStyles}

            font-family:
              Inter,
              ui-sans-serif,
              system-ui,
              -apple-system,
              BlinkMacSystemFont,
              "Segoe UI",
              sans-serif;

            color: ${textColor};

            -webkit-font-smoothing: antialiased;
          }

          .ilf-widget-wrapper *,
          .ilf-widget-wrapper *::before,
          .ilf-widget-wrapper *::after {
            box-sizing: border-box;
          }


          /* ========================================================
             FLOATING BUTTON
          ======================================================== */

          .ilf-trigger-btn {
            position: relative;

            width: 58px;
            height: 58px;

            padding: ${iconPadding};

            border-radius: 18px !important;

            border: 0 !important;

            outline: none !important;

            cursor: pointer !important;

            display: flex !important;
            align-items: center !important;
            justify-content: center !important;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(in srgb, ${themeColor} 72%, #000)
              ) !important;

            color: #fff;

            box-shadow:
              0 12px 30px rgba(0,0,0,.20),
              0 3px 8px rgba(0,0,0,.10);

            transition:
              transform .25s ease,
              box-shadow .25s ease,
              border-radius .25s ease;

            animation:
              ilfFloatIn .45s cubic-bezier(.2,.8,.2,1);
          }

          .ilf-trigger-btn::before {
            content: "";

            position: absolute;

            inset: -5px;

            border-radius: 22px;

            border: 1px solid ${themeColor};

            opacity: .35;

            animation: ilfPulse 2.8s infinite;

            pointer-events: none;
          }

          .ilf-trigger-btn:hover {
            transform:
              translateY(-3px)
              scale(1.04);

            box-shadow:
              0 18px 38px rgba(0,0,0,.24),
              0 5px 12px rgba(0,0,0,.12);
          }

          .ilf-trigger-btn:active {
            transform: scale(.96);
          }

          .ilf-trigger-btn svg {
            width: 25px;
            height: 25px;

            transition:
              transform .25s ease;
          }

          .ilf-trigger-btn:hover svg {
            transform: scale(1.08);
          }


          /* ========================================================
             CHAT WINDOW
          ======================================================== */

          .ilf-chat-window {
            position: relative;

            display: flex;

            flex-direction: column;

            width: 370px;
            height: 560px;

            max-width: calc(100vw - 32px);
            max-height: calc(100vh - 100px);

            background:
              ${bgColor};

            color: ${textColor};

            padding: 0 !important;

            border-radius: 22px !important;

            overflow: hidden;

            border:
              1px solid rgba(15,23,42,.08) !important;

            box-shadow:
              0 30px 70px rgba(15,23,42,.20),
              0 8px 24px rgba(15,23,42,.10);

            backdrop-filter: blur(18px);

            transform-origin:
              bottom right;

            opacity: 0;

            transform:
              translateY(12px)
              scale(.96);

            pointer-events: none;

            transition:
              opacity .25s ease,
              transform .25s cubic-bezier(.2,.8,.2,1);
          }

          .ilf-chat-window.open {
            display: flex !important;

            opacity: 1;

            transform:
              translateY(0)
              scale(1);

            pointer-events: auto;

            animation:
              ilfChatOpen .28s cubic-bezier(.2,.8,.2,1);
          }


          /* ========================================================
             HEADER
          ======================================================== */

          .ilf-chat-header {
            position: relative;

            min-height: 72px;

            padding:
              13px 14px 13px 16px;

            display: flex;

            align-items: center;

            justify-content: space-between;

            gap: 12px;

            color: #fff !important;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(in srgb, ${themeColor} 75%, #111827)
              ) !important;

            overflow: hidden;
          }

          .ilf-chat-header::before {
            content: "";

            position: absolute;

            width: 180px;
            height: 180px;

            right: -70px;
            top: -100px;

            border-radius: 50%;

            background:
              rgba(255,255,255,.14);

            filter: blur(3px);
          }

          .ilf-chat-header::after {
            content: "";

            position: absolute;

            width: 100px;
            height: 100px;

            left: -60px;
            bottom: -70px;

            border-radius: 50%;

            background:
              rgba(255,255,255,.08);
          }


          .ilf-header-brand {
            position: relative;

            z-index: 1;

            display: flex;

            align-items: center;

            gap: 11px;

            min-width: 0;
          }

          .ilf-header-brand img {
            width: 40px;
            height: 40px;

            border-radius: 13px;

            object-fit: cover;

            flex-shrink: 0;

            background: rgba(255,255,255,.18);

            border:
              1px solid rgba(255,255,255,.25);

            box-shadow:
              0 4px 12px rgba(0,0,0,.12);
          }

          .ilf-header-brand span {
            max-width: 210px;

            white-space: nowrap;

            overflow: hidden;

            text-overflow: ellipsis;

            font-size: 14px;

            font-weight: 700;

            letter-spacing: -.01em;
          }


          .ilf-header-status {
            display: flex;

            align-items: center;

            gap: 5px;

            margin-top: 3px;

            font-size: 10.5px;

            font-weight: 500;

            opacity: .82;
          }

          .ilf-header-status-dot {
            width: 7px;
            height: 7px;

            border-radius: 50%;

            background: #86efac;

            box-shadow:
              0 0 0 3px rgba(134,239,172,.16);

            animation:
              ilfStatusPulse 2s infinite;
          }


          .ilf-header-actions {
            position: relative;

            z-index: 5;

            display: flex;

            align-items: center;

            gap: 2px;
          }

          .ilf-icon-btn {
            width: 31px;
            height: 31px;

            padding: 0;

            display: flex;

            align-items: center;
            justify-content: center;

            background:
              rgba(255,255,255,.10);

            border:
              1px solid rgba(255,255,255,.10);

            color: #fff;

            cursor: pointer;

            font-size: 16px;

            line-height: 1;

            border-radius: 9px;

            transition:
              background .18s ease,
              transform .18s ease;
          }

          .ilf-icon-btn:hover {
            background:
              rgba(255,255,255,.20);

            transform:
              translateY(-1px);
          }


          /* ========================================================
             MENU
          ======================================================== */

          .ilf-menu-dropdown {
            position: absolute;

            top: calc(100% + 9px);

            right: 0;

            min-width: 190px;

            padding: 6px;

            background: #fff;

            color: #172033;

            border-radius: 13px;

            box-shadow:
              0 18px 45px rgba(15,23,42,.18);

            border:
              1px solid rgba(15,23,42,.08);

            overflow: hidden;

            z-index: 50;

            opacity: 0;

            transform:
              translateY(-5px)
              scale(.97);

            pointer-events: none;

            transition:
              opacity .18s ease,
              transform .18s ease;
          }

          .ilf-menu-dropdown.open {
            opacity: 1;

            transform:
              translateY(0)
              scale(1);

            pointer-events: auto;
          }

          .ilf-menu-item {
            display: flex;

            align-items: center;

            width: 100%;

            text-align: left;

            background: transparent;

            border: 0;

            padding: 10px 11px;

            font-size: 12px;

            font-weight: 600;

            color: #334155;

            cursor: pointer;

            border-radius: 8px;

            transition:
              background .15s ease,
              color .15s ease;
          }

          .ilf-menu-item:hover {
            background: #f1f5f9;

            color: ${themeColor};
          }


          /* ========================================================
             EXPANDED MODE
             MUCH SMALLER THAN OLD 760px WIDTH
          ======================================================== */

          .ilf-widget-wrapper.ilf-expanded
            .ilf-chat-window {

            position: fixed !important;

            top: 50% !important;
            left: 50% !important;

            right: auto !important;
            bottom: auto !important;

            transform:
              translate(-50%, -50%) !important;

            width:
              min(560px, calc(100vw - 32px)) !important;

            height:
              min(680px, calc(100vh - 40px)) !important;

            max-height: calc(100vh - 40px);

            border-radius: 24px !important;

            animation:
              ilfExpandOpen .25s cubic-bezier(.2,.8,.2,1);
          }

          .ilf-expand-backdrop {
            position: fixed;

            inset: 0;

            background:
              rgba(15,23,42,.42);

            backdrop-filter:
              blur(5px);

            -webkit-backdrop-filter:
              blur(5px);

            z-index: 999998;

            opacity: 0;

            pointer-events: none;

            transition:
              opacity .25s ease;
          }

          .ilf-widget-wrapper.ilf-expanded
            .ilf-expand-backdrop {

            opacity: 1;

            pointer-events: auto;
          }


          /* ========================================================
             MESSAGES AREA
          ======================================================== */

          .ilf-messages-area {
            flex: 1;

            min-height: 0;

            padding:
              16px;

            overflow-y: auto;

            scroll-behavior: smooth;

            background:
              linear-gradient(
                180deg,
                rgba(248,250,252,.85),
                rgba(255,255,255,.98)
              );
          }

          .ilf-messages-area::-webkit-scrollbar {
            width: 5px;
          }

          .ilf-messages-area::-webkit-scrollbar-thumb {
            background:
              rgba(100,116,139,.22);

            border-radius: 10px;
          }


          /* ========================================================
             MESSAGE BUBBLES
          ======================================================== */

          .ilf-msg-user {
            width: fit-content;

            max-width: 82%;

            margin-left: auto;

            margin-bottom: 10px;

            padding:
              10px 13px;

            border-radius:
              16px 16px 5px 16px;

            color: #fff;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(in srgb, ${themeColor} 78%, #000)
              );

            font-size: 13px;

            line-height: 1.45;

            word-break: break-word;

            box-shadow:
              0 4px 12px rgba(15,23,42,.10);

            animation:
              ilfMessageIn .22s ease;
          }


          .ilf-msg-bot {
            width: fit-content;

            max-width: 88%;

            margin-bottom: 10px;

            padding:
              10px 13px;

            border-radius:
              16px 16px 16px 5px;

            color: ${textColor};

            background:
              #ffffff;

            border:
              1px solid rgba(15,23,42,.07);

            font-size: 13px;

            line-height: 1.5;

            word-break: break-word;

            box-shadow:
              0 3px 12px rgba(15,23,42,.045);

            animation:
              ilfMessageIn .22s ease;
          }

          .ilf-msg-bot p {
            margin:
              0 0 7px;
          }

          .ilf-msg-bot p:last-child {
            margin-bottom: 0;
          }

          .ilf-msg-bot strong {
            font-weight: 700;
          }


          /* ========================================================
             LINKS
          ======================================================== */

          .ilf-inline-link {
            color:
              ${themeColor} !important;

            font-weight:
              650 !important;

            text-decoration:
              none !important;

            border-bottom:
              1px solid
              color-mix(in srgb, ${themeColor} 35%, transparent);

            transition:
              border-color .15s ease;
          }

          .ilf-inline-link:hover {
            border-color:
              ${themeColor};
          }


          /* ========================================================
             LISTS
          ======================================================== */

          .ilf-msg-bot ul,
          .ilf-msg-bot ol {
            margin:
              0 0 7px 0 !important;

            padding-left:
              20px !important;
          }

          .ilf-msg-bot ul {
            list-style:
              disc !important;
          }

          .ilf-msg-bot ol {
            list-style:
              decimal !important;
          }

          .ilf-msg-bot li {
            display:
              list-item !important;

            margin-bottom:
              3px !important;
          }


          /* ========================================================
             QUICK OPTIONS
          ======================================================== */

          .ilf-reply-options {
            display:
              flex;

            flex-direction:
              column;

            gap:
              7px;

            margin:
              3px 0 12px;
          }

          .ilf-option-btn {
            position:
              relative;

            width:
              100%;

            padding:
              9px 12px;

            border-radius:
              11px;

            border:
              1px solid
              color-mix(
                in srgb,
                ${themeColor} 28%,
                #e2e8f0
              );

            background:
              #fff;

            color:
              ${themeColor};

            font-size:
              12px;

            font-weight:
              600;

            text-align:
              left;

            cursor:
              pointer;

            transition:
              transform .18s ease,
              background .18s ease,
              color .18s ease,
              border-color .18s ease,
              box-shadow .18s ease;
          }

          .ilf-option-btn:hover:not(:disabled) {
            background:
              color-mix(
                in srgb,
                ${themeColor} 8%,
                #fff
              );

            border-color:
              color-mix(
                in srgb,
                ${themeColor} 50%,
                #e2e8f0
              );

            transform:
              translateY(-1px);

            box-shadow:
              0 5px 14px
              color-mix(
                in srgb,
                ${themeColor} 12%,
                transparent
              );
          }

          .ilf-option-btn:active:not(:disabled) {
            transform:
              scale(.98);
          }


          /* ========================================================
             INPUT AREA
          ======================================================== */

          .ilf-input-area {
            display:
              flex;

            align-items:
              flex-end;

            gap:
              8px;

            padding:
              10px;

            background:
              rgba(255,255,255,.96);

            border-top:
              1px solid rgba(15,23,42,.07);

            box-shadow:
              0 -4px 18px rgba(15,23,42,.035);
          }

          .ilf-input-field {
            flex:
              1;

            min-width:
              0;

            height:
              42px;

            padding:
              10px 12px;

            border:
              1px solid #e2e8f0;

            border-radius:
              12px;

            outline:
              none;

            background:
              #f8fafc;

            color:
              #172033;

            font-family:
              inherit;

            font-size:
              13px;

            transition:
              border-color .18s ease,
              box-shadow .18s ease,
              background .18s ease;
          }

          .ilf-input-field::placeholder {
            color:
              #94a3b8;
          }

          .ilf-input-field:focus {
            background:
              #fff;

            border-color:
              color-mix(
                in srgb,
                ${themeColor} 55%,
                #e2e8f0
              );

            box-shadow:
              0 0 0 3px
              color-mix(
                in srgb,
                ${themeColor} 12%,
                transparent
              );
          }


          .ilf-send-btn {
            flex:
              0 0 42px;

            width:
              42px;

            height:
              42px;

            padding:
              0;

            display:
              flex;

            align-items:
              center;

            justify-content:
              center;

            border:
              0;

            border-radius:
              12px;

            color:
              #fff;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(in srgb, ${themeColor} 72%, #000)
              );

            cursor:
              pointer;

            box-shadow:
              0 5px 14px
              color-mix(
                in srgb,
                ${themeColor} 28%,
                transparent
              );

            transition:
              transform .18s ease,
              box-shadow .18s ease;
          }

          .ilf-send-btn:hover:not(:disabled) {
            transform:
              translateY(-2px);

            box-shadow:
              0 8px 18px
              color-mix(
                in srgb,
                ${themeColor} 35%,
                transparent
              );
          }

          .ilf-send-btn:active:not(:disabled) {
            transform:
              scale(.94);
          }


          /* ========================================================
             TYPING INDICATOR
          ======================================================== */

          .ilf-typing {
            display:
              inline-flex;

            align-items:
              center;

            gap:
              4px;

            padding:
              3px 2px;
          }

          .ilf-typing span {
            width:
              6px;

            height:
              6px;

            border-radius:
              50%;

            background:
              #94a3b8;

            animation:
              ilfTyping 1.2s infinite;
          }

          .ilf-typing span:nth-child(2) {
            animation-delay:
              .15s;
          }

          .ilf-typing span:nth-child(3) {
            animation-delay:
              .30s;
          }


          /* ========================================================
             LEAD FORM
          ======================================================== */

          .ilf-lead-form {
            padding:
              13px;

            margin:
              4px 0 12px;

            border-radius:
              15px;

            background:
              linear-gradient(
                135deg,
                rgba(248,250,252,.95),
                rgba(255,255,255,.98)
              );

            border:
              1px solid rgba(15,23,42,.08);

            box-shadow:
              0 6px 20px rgba(15,23,42,.05);

            display:
              flex;

            flex-direction:
              column;

            gap:
              8px;

            animation:
              ilfMessageIn .25s ease;
          }

          .ilf-lead-form p {
            margin:
              0 0 3px;

            font-size:
              12.5px;

            line-height:
              1.45;

            color:
              ${textColor};

            font-weight:
              500;
          }

          .ilf-lead-input,
          .ilf-lead-textarea {
            width:
              100%;

            padding:
              9px 10px;

            border:
              1px solid #e2e8f0;

            border-radius:
              9px;

            outline:
              none;

            background:
              #fff;

            color:
              #172033;

            font-family:
              inherit;

            font-size:
              12px;

            transition:
              border-color .18s ease,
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
            resize:
              vertical;

            min-height:
              55px;
          }

          .ilf-lead-submit {
            min-height:
              36px;

            border:
              0;

            border-radius:
              9px;

            background:
              ${themeColor};

            color:
              #fff;

            cursor:
              pointer;

            font-size:
              12px;

            font-weight:
              700;

            transition:
              transform .18s ease,
              opacity .18s ease;
          }

          .ilf-lead-submit:hover {
            transform:
              translateY(-1px);
          }

          .ilf-lead-cancel {
            background:
              transparent;

            border:
              0;

            color:
              #94a3b8;

            font-size:
              11px;

            cursor:
              pointer;
          }


          /* ========================================================
             ENDED CHAT
          ======================================================== */

          .ilf-ended-block {
            text-align:
              center;

            margin:
              16px 0 8px;

            padding:
              14px;

            border-radius:
              13px;

            background:
              #f8fafc;
          }

          .ilf-ended-block p {
            font-size:
              11.5px;

            color:
              #64748b;

            margin:
              0 0 9px;
          }

          .ilf-restart-btn {
            background:
              ${themeColor};

            color:
              #fff;

            border:
              0;

            padding:
              8px 15px;

            border-radius:
              10px;

            font-size:
              12px;

            font-weight:
              700;

            cursor:
              pointer;

            transition:
              transform .18s ease;
          }

          .ilf-restart-btn:hover {
            transform:
              translateY(-1px);
          }


          /* ========================================================
             RICH CARDS
          ======================================================== */

          .ilf-cards-single {
            margin:
              5px 0 12px;
          }

          .ilf-cards-slider {
            display:
              flex;

            gap:
              9px;

            overflow-x:
              auto;

            scroll-snap-type:
              x proximity;

            margin:
              5px 0 12px;

            padding:
              2px 2px 6px;

            -webkit-overflow-scrolling:
              touch;
          }

          .ilf-cards-slider::-webkit-scrollbar {
            height:
              4px;
          }

          .ilf-cards-slider::-webkit-scrollbar-thumb {
            background:
              rgba(100,116,139,.20);

            border-radius:
              5px;
          }

          .ilf-card {
            display:
              block;

            text-decoration:
              none;

            background:
              #fff;

            border:
              1px solid rgba(15,23,42,.08);

            border-radius:
              13px;

            overflow:
              hidden;

            cursor:
              pointer;

            flex-shrink:
              0;

            scroll-snap-align:
              start;

            box-shadow:
              0 4px 12px rgba(15,23,42,.05);

            transition:
              transform .2s ease,
              box-shadow .2s ease;
          }

          .ilf-card:hover {
            transform:
              translateY(-2px);

            box-shadow:
              0 9px 20px rgba(15,23,42,.10);
          }

          .ilf-cards-single .ilf-card {
            width:
              100%;
          }

          .ilf-cards-slider .ilf-card {
            width:
              155px;
          }

          .ilf-card-img-wrap {
            position:
              relative;

            width:
              100%;

            aspect-ratio:
              4 / 3;

            background:
              #eef2f7;

            display:
              flex;

            align-items:
              center;

            justify-content:
              center;

            overflow:
              hidden;
          }

          .ilf-card-img-wrap img {
            width:
              100%;

            height:
              100%;

            object-fit:
              cover;

            display:
              block;

            transition:
              transform .3s ease;
          }

          .ilf-card:hover
            .ilf-card-img-wrap img {
            transform:
              scale(1.035);
          }

          .ilf-card-img-wrap.ilf-card-logo-fallback img {
            width:
              40% !important;

            height:
              40% !important;

            object-fit:
              contain !important;
          }

          .ilf-card-title {
            padding:
              8px 9px;

            color:
              ${textColor};

            font-size:
              11.5px;

            font-weight:
              650;

            line-height:
              1.35;
          }

          .ilf-card-video
            .ilf-card-img-wrap {
            aspect-ratio:
              16 / 9;
          }

          .ilf-cards-slider
            .ilf-card-video {
            width:
              205px;
          }

          .ilf-play-overlay {
            position:
              absolute;

            inset:
              0;

            display:
              flex;

            align-items:
              center;

            justify-content:
              center;

            background:
              rgba(15,23,42,.22);

            transition:
              background .2s ease;
          }

          .ilf-card:hover
            .ilf-play-overlay {
            background:
              rgba(15,23,42,.12);
          }

          .ilf-play-overlay svg {
            width:
              43px;

            height:
              43px;

            filter:
              drop-shadow(
                0 4px 8px
                rgba(0,0,0,.25)
              );
          }


          /* ========================================================
             VIDEO MODAL
          ======================================================== */

          .ilf-video-modal-backdrop {
            position:
              fixed;

            inset:
              0;

            background:
              rgba(2,6,23,.78);

            backdrop-filter:
              blur(6px);

            z-index:
              9999999;

            display:
              flex;

            align-items:
              center;

            justify-content:
              center;

            padding:
              20px;

            animation:
              ilfFadeIn .2s ease;
          }

          .ilf-video-modal {
            position:
              relative;

            width:
              100%;

            max-width:
              720px;

            aspect-ratio:
              16 / 9;

            background:
              #000;

            border-radius:
              16px;

            overflow:
              visible;

            box-shadow:
              0 30px 80px rgba(0,0,0,.45);

            animation:
              ilfModalIn .25s ease;
          }

          .ilf-video-modal iframe,
          .ilf-video-modal video {
            width:
              100%;

            height:
              100%;

            border:
              none;

            display:
              block;

            border-radius:
              16px;
          }

          .ilf-video-modal-close {
            position:
              absolute;

            top:
              -42px;

            right:
              0;

            width:
              32px;

            height:
              32px;

            border:
              1px solid rgba(255,255,255,.25);

            border-radius:
              50%;

            background:
              rgba(255,255,255,.12);

            color:
              #fff;

            font-size:
              15px;

            cursor:
              pointer;

            display:
              flex;

            align-items:
              center;

            justify-content:
              center;
          }


          /* ========================================================
             PRE CHAT
          ======================================================== */

          .ilf-pre-chat-form {
            display:
              flex;

            flex-direction:
              column;

            gap:
              9px;

            padding:
              4px 2px 12px;
          }

          .ilf-pre-chat-form p {
            margin:
              0 0 4px;

            font-size:
              13px;

            line-height:
              1.5;

            color:
              ${textColor};
          }


          /* ========================================================
             DISABLED
          ======================================================== */

          .ilf-input-field:disabled,
          .ilf-send-btn:disabled,
          .ilf-option-btn:disabled {
            opacity:
              .45 !important;

            cursor:
              not-allowed !important;
          }


          /* ========================================================
             ANIMATIONS
          ======================================================== */

          @keyframes ilfFloatIn {
            from {
              opacity: 0;
              transform:
                translateY(15px)
                scale(.8);
            }

            to {
              opacity: 1;
              transform:
                translateY(0)
                scale(1);
            }
          }

          @keyframes ilfPulse {
            0% {
              transform: scale(.92);
              opacity: .35;
            }

            70% {
              transform: scale(1.18);
              opacity: 0;
            }

            100% {
              transform: scale(1.18);
              opacity: 0;
            }
          }

          @keyframes ilfChatOpen {
            from {
              opacity: 0;
              transform:
                translateY(15px)
                scale(.94);
            }

            to {
              opacity: 1;
              transform:
                translateY(0)
                scale(1);
            }
          }

          @keyframes ilfExpandOpen {
            from {
              opacity: 0;
              transform:
                translate(-50%, -48%)
                scale(.96);
            }

            to {
              opacity: 1;
              transform:
                translate(-50%, -50%)
                scale(1);
            }
          }

          @keyframes ilfMessageIn {
            from {
              opacity: 0;
              transform:
                translateY(5px);
            }

            to {
              opacity: 1;
              transform:
                translateY(0);
            }
          }

          @keyframes ilfTyping {
            0%,
            60%,
            100% {
              transform:
                translateY(0);

              opacity:
                .45;
            }

            30% {
              transform:
                translateY(-4px);

              opacity:
                1;
            }
          }

          @keyframes ilfStatusPulse {
            0%,
            100% {
              box-shadow:
                0 0 0 3px rgba(134,239,172,.15);
            }

            50% {
              box-shadow:
                0 0 0 5px rgba(134,239,172,.05);
            }
          }

          @keyframes ilfFadeIn {
            from {
              opacity: 0;
            }

            to {
              opacity: 1;
            }
          }

          @keyframes ilfModalIn {
            from {
              opacity: 0;
              transform:
                scale(.95)
                translateY(8px);
            }

            to {
              opacity: 1;
              transform:
                scale(1)
                translateY(0);
            }
          }


          /* ========================================================
             MOBILE
          ======================================================== */

          @media (max-width: 640px) {

            .ilf-widget-wrapper {
              left:
                12px !important;

              right:
                12px !important;

              bottom:
                12px !important;

              align-items:
                flex-end !important;
            }

            .ilf-trigger-btn {
              width:
                54px;

              height:
                54px;

              border-radius:
                17px !important;
            }

            .ilf-chat-window {
              width:
                calc(100vw - 24px) !important;

              height:
                min(620px, calc(100vh - 90px)) !important;

              max-width:
                none;

              border-radius:
                20px !important;
            }

            .ilf-widget-wrapper.ilf-expanded
              .ilf-chat-window {

              width:
                calc(100vw - 20px) !important;

              height:
                calc(100vh - 20px) !important;

              max-height:
                none;

              border-radius:
                20px !important;
            }

            .ilf-chat-header {
              min-height:
                68px;
            }

            .ilf-header-brand span {
              max-width:
                150px;
            }

            .ilf-messages-area {
              padding:
                13px;
            }

            .ilf-msg-bot,
            .ilf-msg-user {
              max-width:
                90%;
            }
          }

          ${customCss}
        `;

        document.head.appendChild(styleElement);


        /* ============================================================
           HELPERS
        ============================================================ */

        function escapeHtml(str) {
          const div = document.createElement('div');
          div.textContent = str;
          return div.innerHTML;
        }

        const LINK_RE =
          /(https?:\/\/[^\s<]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})|(\+?\d[\d\-.\s()]{7,}\d)/g;

        function linkify(text) {
          return text.replace(
            LINK_RE,
            (match, url, email, phone) => {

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
                } catch {
                  label = clean;
                }

                return `
                  <a
                    href="${clean}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="ilf-inline-link"
                  >
                    ${label}
                  </a>${trail}
                `;
              }

              if (email) {
                return `
                  <a
                    href="mailto:${email}"
                    class="ilf-inline-link"
                  >
                    ${email}
                  </a>
                `;
              }

              if (phone) {
                const digits =
                  phone.replace(/[^\d+]/g, '');

                if (
                  digits.replace(/\D/g, '').length < 7
                ) {
                  return match;
                }

                return `
                  <a
                    href="tel:${digits}"
                    class="ilf-inline-link"
                  >
                    ${phone.trim()}
                  </a>
                `;
              }

              return match;
            }
          );
        }

        function formatMessage(raw) {
          let html = escapeHtml(raw);

          html =
            html.replace(
              /\*\*(.+?)\*\*/g,
              '<strong>$1</strong>'
            );

          html = linkify(html);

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
                  (li) =>
                    `<li>${li}</li>`
                )
                .join('') +
              `</${listType}>`;

            listBuffer = [];
            listType = null;
          }

          lines.forEach((line) => {

            const trimmed =
              line.trim();

            const bulletMatch =
              trimmed.match(
                /^[-*•+]\s+(.*)/
              );

            const numberedMatch =
              trimmed.match(
                /^\d+[.)]\s+(.*)/
              );

            if (bulletMatch) {

              if (listType !== 'ul') {
                flushList();
                listType = 'ul';
              }

              listBuffer.push(
                bulletMatch[1]
              );

            } else if (numberedMatch) {

              if (listType !== 'ol') {
                flushList();
                listType = 'ol';
              }

              listBuffer.push(
                numberedMatch[1]
              );

            } else {

              flushList();

              if (trimmed !== '') {
                out +=
                  `<p>${trimmed}</p>`;
              }
            }
          });

          flushList();

          return (
            out ||
            `<p>${html}</p>`
          );
        }


        /* ============================================================
           STORAGE
        ============================================================ */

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

            const ageMs =
              Date.now() -
              (parsed.lastActivity || 0);

            if (
              ageMs >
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

          } catch {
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

          return `sid_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2)}`;
        }

        const restored =
          loadStoredState();

        const isFreshSession =
          !restored;

        const state = {

          messages:
            restored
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
              ? restored.visitorMessageCount
              : 0,

          leadPromptResolved:
            restored
              ? restored.leadPromptResolved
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
              ? restored.visitorIdentity || null
              : null,

          persistChat:
            restored &&
            typeof restored.persistChat === 'boolean'
              ? restored.persistChat
              : true,

          testingPromptAnswered:
            restored
              ? !!restored.testingPromptAnswered
              : false,
        };

        let sessionId =
          state.sessionId;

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

          } catch {}
        }

        function substituteName(text) {

          const first =
            state.visitorIdentity &&
            state.visitorIdentity.name
              ? state.visitorIdentity.name
                  .trim()
                  .split(/\s+/)[0]
              : '';

          return text.replace(
            /\{name\}/g,
            first || 'there'
          );
        }

        if (isFreshSession) {
          state.messages[0].text =
            substituteName(
              state.messages[0].text
            );
        }


        /* ============================================================
           CONTAINER
        ============================================================ */

        const container =
          document.createElement('div');

        container.id =
          `ilf-widget-container-${botId}`;

        container.className =
          'ilf-widget-wrapper';

        container.innerHTML = `

          <div
            id="ilf-expand-backdrop-${botId}"
            class="ilf-expand-backdrop"
          ></div>

          <div
            id="ilf-chat-box-${botId}"
            class="ilf-chat-window"
          >

            <div class="ilf-chat-header">

              <div class="ilf-header-brand">

                ${
                  config.logoUrl
                    ? `
                      <img
                        src="${config.logoUrl}"
                        alt=""
                      />
                    `
                    : ''
                }

                <div>

                  <span>
                    ${
                      config.botName ||
                      'Chat Assistant'
                    }
                  </span>

                  <div class="ilf-header-status">

                    <span class="ilf-header-status-dot"></span>

                    <span>
                      Online
                    </span>

                  </div>

                </div>

              </div>

              <div class="ilf-header-actions">

                <button
                  id="ilf-menu-toggle-${botId}"
                  class="ilf-icon-btn"
                  type="button"
                  title="More options"
                >
                  ⋯
                </button>

                <button
                  id="ilf-minimize-${botId}"
                  class="ilf-icon-btn"
                  type="button"
                  title="Minimize"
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
                    Expand window
                  </button>

                  <button
                    id="ilf-menu-transcript-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    Download transcript
                  </button>

                  <button
                    id="ilf-menu-ticket-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    Open a ticket
                  </button>

                  <button
                    id="ilf-menu-end-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    End chat
                  </button>

                </div>

              </div>

            </div>

            <div
              class="ilf-messages-area"
              id="ilf-messages-${botId}"
            ></div>

            <div class="ilf-input-area">

              <input
                type="text"
                id="ilf-input-${botId}"
                class="ilf-input-field"
                placeholder="Type your message..."
                autocomplete="off"
              />

              <button
                id="ilf-send-${botId}"
                class="ilf-send-btn"
                type="button"
                aria-label="Send message"
              >

                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M22 2L11 13"></path>
                  <path d="M22 2L15 22L11 13L2 9L22 2Z"></path>
                </svg>

              </button>

            </div>

          </div>

          <button
            id="ilf-trigger-${botId}"
            class="ilf-trigger-btn"
            title="Open Chat"
            aria-label="Open Chat"
          >

            <svg
              id="ilf-icon-chat-${botId}"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
              ></path>
            </svg>

            <span
              id="ilf-icon-close-${botId}"
              style="
                display:none;
                color:#ffffff;
                font-size:19px;
                font-weight:700;
              "
            >
              ✕
            </span>

          </button>
        `;

        document.body.appendChild(
          container
        );


        /* ============================================================
           ELEMENTS
        ============================================================ */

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

        const chatIcon =
          document.getElementById(
            `ilf-icon-chat-${botId}`
          );

        const closeIcon =
          document.getElementById(
            `ilf-icon-close-${botId}`
          );

        const expandBackdrop =
          document.getElementById(
            `ilf-expand-backdrop-${botId}`
          );


        /* ============================================================
           OPEN / CLOSE
        ============================================================ */

        function setOpen(isOpen) {

          chatBox.classList.toggle(
            'open',
            isOpen
          );

          chatIcon.style.display =
            isOpen
              ? 'none'
              : 'block';

          closeIcon.style.display =
            isOpen
              ? 'block'
              : 'none';

          state.isOpen =
            isOpen;

          saveState();

          if (isOpen) {
            setTimeout(() => {
              messagesContainer.scrollTop =
                messagesContainer.scrollHeight;

              if (
                !state.ended &&
                !inputField.disabled
              ) {
                inputField.focus();
              }
            }, 120);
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
          toggleChat
        );


        /* ============================================================
           MENU
        ============================================================ */

        menuToggleBtn.addEventListener(
          'click',
          (e) => {

            e.stopPropagation();

            menuDropdown.classList.toggle(
              'open'
            );
          }
        );

        document.addEventListener(
          'click',
          (e) => {

            if (
              !menuDropdown.contains(
                e.target
              ) &&
              e.target !==
                menuToggleBtn
            ) {
              menuDropdown.classList.remove(
                'open'
              );
            }
          }
        );


        /* ============================================================
           EXPAND
        ============================================================ */

        function setExpanded(
          isExpanded
        ) {

          container.classList.toggle(
            'ilf-expanded',
            isExpanded
          );

          menuExpandBtn.textContent =
            isExpanded
              ? 'Collapse window'
              : 'Expand window';

          document.body.style.overflow =
            isExpanded
              ? 'hidden'
              : '';
        }

        menuExpandBtn.addEventListener(
          'click',
          () => {

            menuDropdown.classList.remove(
              'open'
            );

            setExpanded(
              !container.classList.contains(
                'ilf-expanded'
              )
            );
          }
        );

        expandBackdrop.addEventListener(
          'click',
          () => setExpanded(false)
        );


        /* ============================================================
           STORAGE SYNC
        ============================================================ */

        if (state.isOpen) {
          setOpen(true);
        }

        window.addEventListener(
          'storage',
          (e) => {

            if (
              e.key !== STORAGE_KEY ||
              !e.newValue
            ) return;

            try {

              const updated =
                JSON.parse(
                  e.newValue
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

            } catch {}
          }
        );


        /* ============================================================
           VIDEO
        ============================================================ */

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

          const closeBtn =
            document.createElement(
              'button'
            );

          closeBtn.className =
            'ilf-video-modal-close';

          closeBtn.type =
            'button';

          closeBtn.textContent =
            '✕';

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
            closeBtn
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

          function close() {
            backdrop.remove();
          }

          closeBtn.addEventListener(
            'click',
            close
          );

          backdrop.addEventListener(
            'click',
            (e) => {
              if (
                e.target === backdrop
              ) {
                close();
              }
            }
          );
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


        /* ============================================================
           CARD HELPERS
        ============================================================ */

        function siteLogoUrl(
          pageUrl
        ) {

          try {

            const host =
              new URL(
                pageUrl
              ).hostname;

            return `
              https://www.google.com/s2/favicons
              ?sz=128&domain=${host}
            `.replace(/\s/g, '');

          } catch {
            return null;
          }
        }

        function buildCardEl(
          card
        ) {

          const el =
            document.createElement(
              card.type === 'video'
                ? 'div'
                : 'a'
            );

          el.className =
            card.type === 'video'
              ? 'ilf-card ilf-card-video'
              : 'ilf-card';

          if (
            card.type === 'page'
          ) {

            el.href =
              card.url;

            el.target =
              '_blank';

            el.rel =
              'noopener noreferrer';
          }

          const imgWrap =
            document.createElement(
              'div'
            );

          imgWrap.className =
            'ilf-card-img-wrap';

          const hasPreviewImage =
            !!card.image;

          const logoFallback =
            siteLogoUrl(
              card.url
            );

          const initialSrc =
            card.image ||
            logoFallback;

          if (initialSrc) {

            const img =
              document.createElement(
                'img'
              );

            img.alt =
              card.title || '';

            img.loading =
              'lazy';

            img.src =
              initialSrc;

            if (!hasPreviewImage) {
              imgWrap.classList.add(
                'ilf-card-logo-fallback'
              );
            }

            img.addEventListener(
              'error',
              () => {

                if (
                  hasPreviewImage &&
                  logoFallback &&
                  img.src !==
                    logoFallback
                ) {

                  img.src =
                    logoFallback;

                  imgWrap.classList.add(
                    'ilf-card-logo-fallback'
                  );

                } else {

                  img.remove();
                }
              }
            );

            imgWrap.appendChild(
              img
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

            imgWrap.appendChild(
              overlay
            );

            el.addEventListener(
              'click',
              () =>
                openVideoModal(card)
            );
          }

          const titleEl =
            document.createElement(
              'div'
            );

          titleEl.className =
            'ilf-card-title';

          titleEl.textContent =
            card.title ||
            card.url;

          el.appendChild(
            imgWrap
          );

          el.appendChild(
            titleEl
          );

          return el;
        }

        function renderCards(
          cards
        ) {

          if (
            !cards ||
            !cards.length
          ) return;

          const wrap =
            document.createElement(
              'div'
            );

          wrap.className =
            cards.length > 1
              ? 'ilf-cards-slider'
              : 'ilf-cards-single';

          cards.forEach(
            (card) =>
              wrap.appendChild(
                buildCardEl(card)
              )
          );

          messagesContainer.appendChild(
            wrap
          );
        }


        /* ============================================================
           MESSAGE RENDERING
        ============================================================ */

        function renderBotMessage(
          text,
          options,
          clickable,
          cards
        ) {

          const wrap =
            document.createElement(
              'div'
            );

          const bubble =
            document.createElement(
              'div'
            );

          bubble.className =
            'ilf-msg-bot';

          bubble.innerHTML =
            formatMessage(text);

          wrap.appendChild(
            bubble
          );

          if (
            options &&
            options.length &&
            clickable
          ) {

            const optWrap =
              document.createElement(
                'div'
              );

            optWrap.className =
              'ilf-reply-options';

            options.forEach(
              (opt) => {

                const btn =
                  document.createElement(
                    'button'
                  );

                btn.className =
                  'ilf-option-btn';

                btn.type =
                  'button';

                btn.textContent =
                  opt;

                btn.addEventListener(
                  'click',
                  () => {

                    optWrap.style.display =
                      'none';

                    if (
                      isContactTrigger(
                        opt
                      )
                    ) {

                      renderUserMessage(
                        opt
                      );

                      showLeadForm();

                    } else {

                      sendMessage(opt);
                    }
                  }
                );

                optWrap.appendChild(
                  btn
                );
              }
            );

            wrap.appendChild(
              optWrap
            );
          }

          messagesContainer.appendChild(
            wrap
          );

          if (
            cards &&
            cards.length
          ) {
            renderCards(cards);
          }
        }

        function renderUserMessage(
          text
        ) {

          const el =
            document.createElement(
              'div'
            );

          el.className =
            'ilf-msg-user';

          el.textContent =
            text;

          messagesContainer.appendChild(
            el
          );
        }


        /* ============================================================
           QUICK OPTIONS
        ============================================================ */

        function renderQuickOptions() {

          if (!hasOptions) return;

          const existing =
            document.getElementById(
              `ilf-options-container-${botId}`
            );

          if (existing) {
            existing.remove();
          }

          const allOptions = [
            ...quickOptions,
            {
              label:
                'Something else',
              answer:
                'custom',
            },
          ];

          const optBox =
            document.createElement(
              'div'
            );

          optBox.id =
            `ilf-options-container-${botId}`;

          optBox.className =
            'ilf-reply-options';

          allOptions.forEach(
            (opt) => {

              const btn =
                document.createElement(
                  'button'
                );

              btn.className =
                'ilf-option-btn';

              btn.textContent =
                opt.label;

              btn.setAttribute(
                'data-answer',
                opt.answer
              );

              optBox.appendChild(
                btn
              );
            }
          );

          messagesContainer.appendChild(
            optBox
          );

          Array.from(
            optBox.querySelectorAll(
              '.ilf-option-btn'
            )
          ).forEach(
            (btn) => {

              btn.addEventListener(
                'click',
                () => {

                  const label =
                    btn.textContent;

                  const answer =
                    btn.getAttribute(
                      'data-answer'
                    );

                  optBox.style.display =
                    'none';

                  renderUserMessage(
                    label
                  );

                  state.messages.push({
                    role:
                      'user',
                    text:
                      label,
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
                      () => {

                        const followUp =
                          'How can I help you today? Please type your request below.';

                        renderBotMessage(
                          followUp,
                          [],
                          false
                        );

                        state.messages.push({
                          role:
                            'bot',
                          text:
                            followUp,
                        });

                        saveState();

                        messagesContainer.scrollTop =
                          messagesContainer.scrollHeight;
                      },
                      300
                    );

                  } else {

                    setTimeout(
                      () => {

                        renderBotMessage(
                          answer,
                          [],
                          false
                        );

                        state.messages.push({
                          role:
                            'bot',
                          text:
                            answer,
                        });

                        saveState();

                        messagesContainer.scrollTop =
                          messagesContainer.scrollHeight;
                      },
                      300
                    );
                  }

                  messagesContainer.scrollTop =
                    messagesContainer.scrollHeight;
                }
              );
            }
          );
        }


        /* ============================================================
           HISTORY
        ============================================================ */

        function renderConversationHistory() {

          state.messages.forEach(
            (msg, i) => {

              const isLast =
                i ===
                state.messages.length - 1;

              if (
                msg.role === 'user'
              ) {

                renderUserMessage(
                  msg.text
                );

              } else {

                renderBotMessage(
                  msg.text,
                  msg.options,
                  isLast,
                  msg.cards
                );
              }
            }
          );

          if (state.ended) {
            renderEndedBlock();
          }

          if (
            isFreshSession &&
            hasOptions
          ) {
            renderQuickOptions();
          }

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
        }


        /* ============================================================
           PRE CHAT FORM
        ============================================================ */

        function renderPreChatForm() {

          const wrap =
            document.createElement(
              'div'
            );

          wrap.className =
            'ilf-pre-chat-form';

          wrap.innerHTML = `
            <p>
              Before we get started,
              could you share a few details?
            </p>

            <input
              type="text"
              class="ilf-lead-input"
              id="ilf-pre-name-${botId}"
              placeholder="Your name"
            />

            <input
              type="email"
              class="ilf-lead-input"
              id="ilf-pre-email-${botId}"
              placeholder="Your email"
            />

            <input
              type="tel"
              class="ilf-lead-input"
              id="ilf-pre-phone-${botId}"
              placeholder="Phone number"
            />

            <button
              type="button"
              class="ilf-lead-submit"
              id="ilf-pre-submit-${botId}"
            >
              Start chat
            </button>
          `;

          messagesContainer.appendChild(
            wrap
          );

          const nameInput =
            document.getElementById(
              `ilf-pre-name-${botId}`
            );

          const emailInput =
            document.getElementById(
              `ilf-pre-email-${botId}`
            );

          const phoneInput =
            document.getElementById(
              `ilf-pre-phone-${botId}`
            );

          const submitBtn =
            document.getElementById(
              `ilf-pre-submit-${botId}`
            );

          phoneInput.addEventListener(
            'input',
            (e) => {

              const atEnd =
                e.target.selectionStart ===
                e.target.value.length;

              e.target.value =
                formatPhoneAsTyped(
                  e.target.value
                );

              if (atEnd) {
                e.target.setSelectionRange(
                  e.target.value.length,
                  e.target.value.length
                );
              }
            }
          );

          submitBtn.addEventListener(
            'click',
            async () => {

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
                  'Please fill in your name, email, and phone to continue.'
                );

                return;
              }

              submitBtn.disabled =
                true;

              submitBtn.textContent =
                'Starting...';

              state.visitorIdentity = {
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
                    method:
                      'POST',

                    headers: {
                      'Content-Type':
                        'application/json',
                    },

                    body:
                      JSON.stringify({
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

              } catch {}

              wrap.remove();

              renderConversationHistory();
            }
          );
        }

        const needsPreChatForm =
          preChatFormEnabled &&
          !state.visitorIdentity;

        if (
          needsPreChatForm
        ) {
          renderPreChatForm();
        } else {
          renderConversationHistory();
        }


        /* ============================================================
           END CHAT
        ============================================================ */

        function renderEndedBlock() {

          if (
            document.getElementById(
              `ilf-ended-${botId}`
            )
          ) return;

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
              This chat has ended.
            </p>

            <button
              id="ilf-restart-${botId}"
              type="button"
              class="ilf-restart-btn"
            >
              Start New Chat
            </button>
          `;

          messagesContainer.appendChild(
            block
          );

          document
            .getElementById(
              `ilf-restart-${botId}`
            )
            .addEventListener(
              'click',
              restartChat
            );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
        }

        function buildTranscriptText() {

          const botLabel =
            config.botName ||
            'Assistant';

          const lines =
            state.messages.map(
              (m) => {

                const speaker =
                  m.role === 'user'
                    ? 'You'
                    : botLabel;

                let entry =
                  `${speaker}: ${m.text}`;

                if (
                  m.cards &&
                  m.cards.length
                ) {

                  entry +=
                    '\n' +
                    m.cards
                      .map(
                        (c) =>
                          `  • ${c.title}: ${c.url}`
                      )
                      .join('\n');
                }

                return entry;
              }
            );

          const header =
            `Chat Transcript — ${botLabel}\n` +
            `${new Date().toLocaleString()}\n` +
            `${'='.repeat(40)}\n\n`;

          return (
            header +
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
              () =>
                URL.revokeObjectURL(
                  url
                ),
              1000
            );

          } catch (err) {
            console.error(
              'Transcript download failed:',
              err
            );
          }
        }

        function endChat() {

          if (state.ended)
            return;

          const proceed =
            confirm(
              'Are you sure you want to end this chat?'
            );

          if (!proceed) return;

          const wantsTranscript =
            confirm(
              'Would you like to download a transcript of this chat?'
            );

          if (wantsTranscript) {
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
          } catch {}

          sessionId =
            createSessionId();

          state.sessionId =
            sessionId;

          state.messages = [
            {
              role:
                'bot',
              text:
                substituteName(
                  welcomeMessage
                ),
              cards:
                [],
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

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          inputField.disabled =
            false;

          sendBtn.disabled =
            false;

          menuEndBtn.disabled =
            false;

          menuTicketBtn.disabled =
            false;

          saveState();

          inputField.focus();
        }

        function restartChat() {
          resetConversationState();
        }

        menuEndBtn.addEventListener(
          'click',
          () => {

            menuDropdown.classList.remove(
              'open'
            );

            endChat();
          }
        );

        menuTranscriptBtn.addEventListener(
          'click',
          () => {

            menuDropdown.classList.remove(
              'open'
            );

            downloadTranscript();
          }
        );

        menuTicketBtn.addEventListener(
          'click',
          () => {

            menuDropdown.classList.remove(
              'open'
            );

            showLeadForm();
          }
        );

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


        /* ============================================================
           LEAD CAPTURE
        ============================================================ */

        function formatPhoneAsTyped(
          value
        ) {

          const cleaned =
            value.replace(
              /[^\d+]/g,
              ''
            );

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

          if (
            digits.length <= 3
          ) {
            return digits;
          }

          if (
            digits.length <= 6
          ) {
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
          )}-${digits.slice(
            6,
            10
          )}`;
        }

        function showLeadForm() {

          if (
            state.leadPromptResolved
          ) return;

          if (
            document.getElementById(
              `ilf-lead-form-${botId}`
            )
          ) {
            return;
          }

          const formWrapper =
            document.createElement(
              'div'
            );

          formWrapper.className =
            'ilf-lead-form';

          formWrapper.id =
            `ilf-lead-form-${botId}`;

          formWrapper.innerHTML = `
            <p>
              ${escapeHtml(
                leadCapturePrompt
              )}
            </p>

            <input
              type="text"
              class="ilf-lead-input"
              id="ilf-lead-name-${botId}"
              placeholder="Your name"
            />

            <input
              type="email"
              class="ilf-lead-input"
              id="ilf-lead-email-${botId}"
              placeholder="Your email"
            />

            <input
              type="tel"
              class="ilf-lead-input"
              id="ilf-lead-phone-${botId}"
              placeholder="Phone number (optional)"
            />

            <textarea
              class="ilf-lead-textarea"
              id="ilf-lead-message-${botId}"
              placeholder="Anything else we should know? (optional)"
              rows="2"
            ></textarea>

            <button
              type="button"
              class="ilf-lead-submit"
              id="ilf-lead-submit-${botId}"
            >
              Send request
            </button>

            <button
              type="button"
              class="ilf-lead-cancel"
              id="ilf-lead-cancel-${botId}"
            >
              No thanks
            </button>
          `;

          messagesContainer.appendChild(
            formWrapper
          );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          const nameInput =
            document.getElementById(
              `ilf-lead-name-${botId}`
            );

          const emailInput =
            document.getElementById(
              `ilf-lead-email-${botId}`
            );

          const phoneInput =
            document.getElementById(
              `ilf-lead-phone-${botId}`
            );

          const messageInput =
            document.getElementById(
              `ilf-lead-message-${botId}`
            );

          const submitBtn =
            document.getElementById(
              `ilf-lead-submit-${botId}`
            );

          const cancelBtn =
            document.getElementById(
              `ilf-lead-cancel-${botId}`
            );

          phoneInput.addEventListener(
            'input',
            (e) => {

              const cursorAtEnd =
                e.target.selectionStart ===
                e.target.value.length;

              e.target.value =
                formatPhoneAsTyped(
                  e.target.value
                );

              if (cursorAtEnd) {
                e.target.setSelectionRange(
                  e.target.value.length,
                  e.target.value.length
                );
              }
            }
          );

          cancelBtn.addEventListener(
            'click',
            () => {

              formWrapper.remove();

              state.leadPromptResolved =
                true;

              saveState();
            }
          );

          submitBtn.addEventListener(
            'click',
            async () => {

              const name =
                nameInput.value.trim();

              const email =
                emailInput.value.trim();

              const phone =
                phoneInput.value.trim();

              const message =
                messageInput.value.trim();

              if (
                !name ||
                !email
              ) {

                alert(
                  'Please enter your name and email.'
                );

                return;
              }

              submitBtn.disabled =
                true;

              submitBtn.textContent =
                'Sending...';

              try {

                const res =
                  await fetch(
                    `${baseUrl}/api/leads`,
                    {
                      method:
                        'POST',

                      headers: {
                        'Content-Type':
                          'application/json',
                      },

                      body:
                        JSON.stringify({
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

                if (res.ok) {

                  state.leadPromptResolved =
                    true;

                  saveState();

                  formWrapper.innerHTML = `
                    <p>
                      Thanks, ${escapeHtml(
                        name
                      )}! We'll be in touch soon.
                    </p>
                  `;

                } else {

                  const data =
                    await res
                      .json()
                      .catch(
                        () => ({})
                      );

                  alert(
                    data.error ||
                      'Could not submit — please try again.'
                  );

                  submitBtn.disabled =
                    false;

                  submitBtn.textContent =
                    'Send request';
                }

              } catch {

                alert(
                  'Network error — please try again.'
                );

                submitBtn.disabled =
                  false;

                submitBtn.textContent =
                  'Send request';
              }

              messagesContainer.scrollTop =
                messagesContainer.scrollHeight;
            }
          );
        }


        /* ============================================================
           CHAT
        ============================================================ */

        const TESTING_RE =
          /^(test|testing)([\s.!]+(test|testing))*[\s.!]*$/i;

        const CONTACT_RE =
          /contact\s*(us|support)|talk\s*to\s*(a\s*|our\s*)?(support|human|team|agent|someone)|speak\s*(to|with)\s*(a\s*|our\s*)?(support|human|team|agent|someone)|open\s*a\s*ticket|get\s*in\s*touch|customer\s*support/i;

        function isContactTrigger(
          text
        ) {
          return !!text &&
            CONTACT_RE.test(
              text
            );
        }

        async function sendMessage(
          presetText
        ) {

          if (state.ended)
            return;

          const text =
            presetText !== undefined
              ? presetText
              : inputField.value.trim();

          if (!text) return;

          if (
            isContactTrigger(text)
          ) {

            renderUserMessage(
              text
            );

            state.messages.push({
              role:
                'user',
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

            const optBox =
              document.getElementById(
                `ilf-options-container-${botId}`
              );

            if (optBox) {
              optBox.style.display =
                'none';
            }

            showLeadForm();

            return;
          }

          const isFirstRealMessage =
            state.messages.filter(
              (m) =>
                m.role ===
                'user'
            ).length === 0;

          if (
            isFirstRealMessage &&
            !state.testingPromptAnswered &&
            TESTING_RE.test(text)
          ) {

            state.testingPromptAnswered =
              true;

            saveState();

            const optBox =
              document.getElementById(
                `ilf-options-container-${botId}`
              );

            if (optBox) {
              optBox.style.display =
                'none';
            }

            renderUserMessage(
              text
            );

            state.messages.push({
              role:
                'user',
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

            const askText =
              "Looks like you might just be testing things out — want me to save this conversation afterward?";

            const wrap =
              document.createElement(
                'div'
              );

            const bubble =
              document.createElement(
                'div'
              );

            bubble.className =
              'ilf-msg-bot';

            bubble.innerHTML =
              formatMessage(
                askText
              );

            wrap.appendChild(
              bubble
            );

            const optWrap =
              document.createElement(
                'div'
              );

            optWrap.className =
              'ilf-reply-options';

            [
              'Yes, save it',
              "No, don't save it",
            ].forEach(
              (label) => {

                const btn =
                  document.createElement(
                    'button'
                  );

                btn.className =
                  'ilf-option-btn';

                btn.type =
                  'button';

                btn.textContent =
                  label;

                btn.addEventListener(
                  'click',
                  () => {

                    optWrap.style.display =
                      'none';

                    state.persistChat =
                      label.startsWith(
                        'Yes'
                      );

                    state.visitorMessageCount +=
                      1;

                    saveState();

                    renderUserMessage(
                      label
                    );

                    sendMessageToApi(
                      text
                    );
                  }
                );

                optWrap.appendChild(
                  btn
                );
              }
            );

            wrap.appendChild(
              optWrap
            );

            messagesContainer.appendChild(
              wrap
            );

            messagesContainer.scrollTop =
              messagesContainer.scrollHeight;

            return;
          }

          renderUserMessage(
            text
          );

          state.messages.push({
            role:
              'user',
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

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          const optBox =
            document.getElementById(
              `ilf-options-container-${botId}`
            );

          if (optBox) {
            optBox.style.display =
              'none';
          }

          await sendMessageToApi(
            text
          );
        }


        /* ============================================================
           API
        ============================================================ */

        async function sendMessageToApi(
          text
        ) {

          const loadingMsg =
            document.createElement(
              'div'
            );

          loadingMsg.className =
            'ilf-msg-bot';

          loadingMsg.innerHTML = `
            <div class="ilf-typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          `;

          messagesContainer.appendChild(
            loadingMsg
          );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          const history =
            state.messages
              .slice(0, -1)
              .slice(-8)
              .map(
                (m) => ({
                  role:
                    m.role ===
                    'user'
                      ? 'user'
                      : 'assistant',

                  content:
                    m.text,
                })
              );

          let replyText =
            'Sorry, something went wrong processing your request.';

          let replyOptions =
            [];

          let replyCards =
            [];

          try {

            const res =
              await fetch(
                `${baseUrl}/api/chat`,
                {
                  method:
                    'POST',

                  headers: {
                    'Content-Type':
                      'application/json',
                  },

                  body:
                    JSON.stringify({
                      botId,
                      message:
                        text,
                      history,
                      sessionId:
                        state.sessionId,

                      visitorName:
                        state.visitorIdentity
                          ? state.visitorIdentity.name
                          : undefined,

                      visitorEmail:
                        state.visitorIdentity
                          ? state.visitorIdentity.email
                          : undefined,

                      visitorPhone:
                        state.visitorIdentity
                          ? state.visitorIdentity.phone
                          : undefined,

                      persist:
                        state.persistChat,
                    }),
                }
              );

            const data =
              await res.json();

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

          } catch {

            replyText =
              'Network error. Could not reach AI engine.';
          }

          loadingMsg.remove();

          renderBotMessage(
            replyText,
            replyOptions,
            true,
            replyCards
          );

          state.messages.push({
            role:
              'bot',
            text:
              replyText,
            options:
              replyOptions,
            cards:
              replyCards,
          });

          saveState();

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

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


        /* ============================================================
           EVENTS
        ============================================================ */

        sendBtn.addEventListener(
          'click',
          () => sendMessage()
        );

        inputField.addEventListener(
          'keydown',
          (e) => {

            if (
              e.key === 'Enter' &&
              !e.shiftKey
            ) {

              e.preventDefault();

              sendMessage();
            }
          }
        );


        /* ============================================================
           ESCAPE KEY
        ============================================================ */

        document.addEventListener(
          'keydown',
          (e) => {

            if (
              e.key === 'Escape'
            ) {

              if (
                container.classList.contains(
                  'ilf-expanded'
                )
              ) {

                setExpanded(
                  false
                );

                return;
              }

              if (
                chatBox.classList.contains(
                  'open'
                )
              ) {
                setOpen(false);
              }
            }
          }
        );
      })

      .catch((err) => {
        console.error(
          'Chat widget initialization failed:',
          err
        );
      });
  }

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