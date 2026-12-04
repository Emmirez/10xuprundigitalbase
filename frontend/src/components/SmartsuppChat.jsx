import { useEffect } from 'react';

const SmartsuppChat = () => {
  useEffect(() => {
    // Prevent loading script twice
    if (document.querySelector('script[src*="smartsuppchat.com/loader.js"]')) return;

    // Configure Smartsupp
    window._smartsupp = window._smartsupp || {};
    window._smartsupp.key = 'e92a23a392cd5402af9789f3f8c19437be935bb2';
    
    // Force small window behavior
    window._smartsupp.autoOpen = false;
    
    // Set custom window size
    window._smartsupp.customData = {
      windowWidth: 380,
      windowHeight: 550
    };
    
    // Load script
    var s = document.createElement('script');
    s.type = 'text/javascript';
    s.charset = 'utf-8';
    s.async = true;
    s.src = 'https://www.smartsuppchat.com/loader.js?';
    document.body.appendChild(s);

    // After script loads, ensure chat opens as small window
    const checkSmartsupp = setInterval(() => {
      if (window.smartsupp) {
        clearInterval(checkSmartsupp);
        
        // Force small window on open
        window.smartsupp('chat:onOpen', function() {
          setTimeout(() => {
            const widget = document.getElementById('smartsupp-widget-container');
            if (widget) {
              widget.style.width = '380px';
              widget.style.height = '550px';
              widget.style.bottom = '20px';
              widget.style.right = '20px';
              widget.style.left = 'auto';
              widget.style.top = 'auto';
            }
          }, 100);
        });
      }
    }, 500);

    return () => {
      clearInterval(checkSmartsupp);
      const script = document.querySelector('script[src*="smartsuppchat.com/loader.js"]');
      if (script) script.remove();
      const widget = document.getElementById('smartsupp-widget-container');
      if (widget) widget.remove();
    };
  }, []);

  return null;
};

export default SmartsuppChat;