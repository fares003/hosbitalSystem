/**
 * Browser compatibility detection for gradient support
 * Adds appropriate classes to the document element based on browser capabilities
 */

// Feature detection for various CSS features
const BrowserCompat = {
  // Check if browser supports modern gradients
  supportsGradients: () => {
    const element = document.createElement('div');
    const prefixes = ['-webkit-', '-moz-', '-o-', '-ms-', ''];
    
    for (let i = 0; i < prefixes.length; i++) {
      element.style.backgroundImage = `${prefixes[i]}linear-gradient(top, #000, #fff)`;
      if (element.style.backgroundImage.indexOf('gradient') !== -1) {
        return true;
      }
    }
    return false;
  },

  // Check if browser supports background-clip: text
  supportsBackgroundClipText: () => {
    const element = document.createElement('div');
    element.style.backgroundClip = 'text';
    element.style.webkitBackgroundClip = 'text';
    
    return element.style.backgroundClip === 'text' || 
           element.style.webkitBackgroundClip === 'text';
  },

  // Check if browser supports CSS3 transitions
  supportsTransitions: () => {
    const element = document.createElement('div');
    const prefixes = ['transition', 'WebkitTransition', 'MozTransition', 'OTransition', 'msTransition'];
    
    return prefixes.some(prefix => prefix in element.style);
  },

  // Check if browser supports modern CSS (flexbox, grid, etc.)
  supportsModernCSS: () => {
    const element = document.createElement('div');
    return 'flexWrap' in element.style && 'grid' in element.style;
  },

  // Detect Internet Explorer
  isIE: () => {
    return navigator.userAgent.indexOf('MSIE') !== -1 || 
           navigator.userAgent.indexOf('Trident') !== -1;
  },

  // Detect old versions of browsers that might have issues
  isOldBrowser: () => {
    const ua = navigator.userAgent;
    
    // Check for old Chrome (< 26)
    const chromeMatch = ua.match(/Chrome\/(\d+)/);
    if (chromeMatch && parseInt(chromeMatch[1]) < 26) return true;
    
    // Check for old Firefox (< 16)
    const firefoxMatch = ua.match(/Firefox\/(\d+)/);
    if (firefoxMatch && parseInt(firefoxMatch[1]) < 16) return true;
    
    // Check for old Safari (< 6.1)
    const safariMatch = ua.match(/Version\/(\d+\.\d+).*Safari/);
    if (safariMatch && parseFloat(safariMatch[1]) < 6.1) return true;
    
    // Check for IE (any version)
    if (BrowserCompat.isIE()) return true;
    
    return false;
  },

  // Initialize browser detection and add appropriate classes
  init: () => {
    const html = document.documentElement;
    
    // Add browser capability classes
    if (!BrowserCompat.supportsGradients()) {
      html.classList.add('no-gradients');
    } else {
      html.classList.add('has-gradients');
    }
    
    if (!BrowserCompat.supportsBackgroundClipText()) {
      html.classList.add('no-background-clip-text');
    } else {
      html.classList.add('has-background-clip-text');
    }
    
    if (!BrowserCompat.supportsTransitions()) {
      html.classList.add('no-transitions');
    } else {
      html.classList.add('has-transitions');
    }
    
    if (!BrowserCompat.supportsModernCSS()) {
      html.classList.add('no-modern-css');
    } else {
      html.classList.add('has-modern-css');
    }
    
    if (BrowserCompat.isIE()) {
      html.classList.add('ie-browser');
    }
    
    if (BrowserCompat.isOldBrowser()) {
      html.classList.add('old-browser');
    } else {
      html.classList.add('modern-browser');
    }
  }
};

// Auto-initialize when DOM is ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', BrowserCompat.init);
  } else {
    BrowserCompat.init();
  }
}

export default BrowserCompat;