/**
 * Shared LocalStorage & IndexedDB Data Layer
 * Used by both index.html (main website) and admin.html (dashboard)
 * Provides CRUD operations, cross-tab sync, and image storage
 */

(function() {
  'use strict';

  // ============ CONSTANTS ============
  var STORAGE_KEYS = {
    MENU: 'hp_menu_data',
    SETTINGS: 'hp_settings',
    AREAS: 'hp_areas',
    OFFERS: 'hp_offers',
    IMAGES: 'hp_images_index',
    CART: 'hp_cart',
    THEME: 'hp_theme',
    ADMIN_SESSION: 'hp_admin_session'
  };

  var IMAGE_DB_NAME = 'hp_images_db';
  var IMAGE_DB_VERSION = 1;
  var IMAGE_STORE_NAME = 'images';

  // ============ DEFAULT DATA ============
  var DEFAULT_MENU = {
    sections: [
      {
        id: 'meals',
        title: 'وجبات البروست',
        kicker: 'قرمشة على أصولها',
        en: 'Single Meals',
        items: [
          { name: 'وجبة ٢ قطعة', desc: '٢ قطعة بروست مع بطاطس وكولسلو وخبز', prices: [['', 110]] },
          { name: 'وجبة ٤ قطع', desc: '٤ قطع بروست مع بطاطس وكولسلو وخبز', prices: [['', 190]] },
          { name: 'وجبة ٦ قطع', desc: '٦ قطع بروست مع أرز وبطاطس وكولسلو وخبز', prices: [['', 270]] },
          { name: 'كرسبي استريس', desc: '٥ قطع استريس مع بطاطس وكولسلو', prices: [['', 150]] }
        ]
      },
      {
        id: 'sandwiches',
        title: 'الساندوتشات',
        kicker: 'سنجل · دبل',
        en: 'Sandwiches',
        items: [
          { name: 'كلاسيك', desc: 'صدور الدجاج الطازة مع مايونيز', prices: [['سنجل', 80], ['دبل', 140]] },
          { name: 'زنجر', desc: 'دجاج مقرمش مع صوص حار', prices: [['سنجل', 95], ['دبل', 170]] },
          { name: 'تشيزي', desc: 'دجاج مع جبنة شيدر وصوص خاص', prices: [['سنجل', 100], ['دبل', 180]] },
          { name: 'بيف برجر', desc: 'بيف برجر مع جبنة وصوص خاص', prices: [['', 95]] }
        ]
      },
      {
        id: 'family',
        title: 'الوجبات العائلية',
        kicker: 'للمشاركة',
        en: 'Family Meals',
        items: [
          { name: 'وجبة العيلة ٨ قطع', desc: '٨ قطع بروست مع بطاطس وكولسلو وخبز', prices: [['', 380]] },
          { name: 'وجبة العيلة ١٢ قطعة', desc: '١٢ قطعة بروست مع بطاطس وكولسلو وخبز', prices: [['', 540]] }
        ]
      },
      {
        id: 'sides',
        title: 'المقبلات',
        kicker: 'على الجانب',
        en: 'Appetizers',
        items: [
          { name: 'بطاطس', desc: '', prices: [['صغير', 20], ['كبير', 35]] },
          { name: 'كولسلو', desc: '', prices: [['صغير', 15], ['كبير', 25]] },
          { name: 'أرز', desc: '', prices: [['', 25]] },
          { name: 'حلقات بصل', desc: 'حلقات بصل مقرمشة', prices: [['', 30]] },
          { name: 'أصابع موتزاريلا', desc: '', prices: [['', 45]] }
        ]
      },
      {
        id: 'sauces',
        title: 'الصوصات والمشروبات',
        kicker: 'غمّسها',
        en: 'Sauces',
        items: [
          { name: 'صوص ثوم', desc: '', prices: [['', 10]] },
          { name: 'صوص حار', desc: '', prices: [['', 10]] },
          { name: 'كولا', desc: '', prices: [['', 20]] },
          { name: 'عصير', desc: '', prices: [['', 25]] }
        ]
      }
    ]
  };

  var DEFAULT_SETTINGS = {
    whatsapp: '201012345678',
    delivery_fee: '40'
  };

  var DEFAULT_AREAS = [];
  var DEFAULT_OFFERS = [];

  // ============ IMAGE DATABASE (IndexedDB) ============
  var imageDb = null;

  function openImageDb() {
    return new Promise(function(resolve, reject) {
      if (imageDb) return resolve(imageDb);
      var request = indexedDB.open(IMAGE_DB_NAME, IMAGE_DB_VERSION);
      request.onerror = function() { reject(request.error); };
      request.onsuccess = function() { imageDb = request.result; resolve(imageDb); };
      request.onupgradeneeded = function(e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(IMAGE_STORE_NAME)) {
          db.createObjectStore(IMAGE_STORE_NAME, { keyPath: 'id' });
        }
      };
    });
  }

  function saveImage(id, blob) {
    return openImageDb().then(function(db) {
      return new Promise(function(resolve, reject) {
        var tx = db.transaction(IMAGE_STORE_NAME, 'readwrite');
        var store = tx.objectStore(IMAGE_STORE_NAME);
        var request = store.put({ id: id, blob: blob, createdAt: Date.now() });
        request.onsuccess = function() { resolve(id); };
        request.onerror = function() { reject(request.error); };
      });
    });
  }

  function getImage(id) {
    return openImageDb().then(function(db) {
      return new Promise(function(resolve, reject) {
        var tx = db.transaction(IMAGE_STORE_NAME, 'readonly');
        var store = tx.objectStore(IMAGE_STORE_NAME);
        var request = store.get(id);
        request.onsuccess = function() { resolve(request.result ? request.result.blob : null); };
        request.onerror = function() { reject(request.error); };
      });
    });
  }

  function deleteImage(id) {
    return openImageDb().then(function(db) {
      return new Promise(function(resolve, reject) {
        var tx = db.transaction(IMAGE_STORE_NAME, 'readwrite');
        var store = tx.objectStore(IMAGE_STORE_NAME);
        var request = store.delete(id);
        request.onsuccess = function() { resolve(); };
        request.onerror = function() { reject(request.error); };
      });
    });
  }

  function getImageUrl(id) {
    return getImage(id).then(function(blob) {
      return blob ? URL.createObjectURL(blob) : null;
    });
  }

  // ============ LOCALSTORAGE HELPERS ============
  function safeGet(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val ? JSON.parse(val) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('LocalStorage set failed:', key, e);
      return false;
    }
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }

  // ============ DATA INITIALIZATION ============
  function generateId(prefix) {
    return (prefix || 'id') + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function initializeDefaults() {
    var initialized = false;
    
    if (!localStorage.getItem(STORAGE_KEYS.MENU)) {
      var menuData = { sections: [] };
      var itemCounter = 0;
      DEFAULT_MENU.sections.forEach(function(section) {
        var items = section.items.map(function(item) {
          itemCounter++;
          return {
            id: 'i' + itemCounter,
            dbid: 'i' + itemCounter,
            name: item.name,
            description: item.desc,
            prices: item.prices,
            image_url: '',
            group_title: '',
            hidden: false,
            pos: itemCounter * 10
          };
        });
        menuData.sections.push({
          id: section.id,
          title: section.title,
          kicker: section.kicker,
          en: section.en,
          items: items,
          pos: itemCounter * 10
        });
      });
      safeSet(STORAGE_KEYS.MENU, menuData);
      initialized = true;
    }

    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      safeSet(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      initialized = true;
    }

    if (!localStorage.getItem(STORAGE_KEYS.AREAS)) {
      safeSet(STORAGE_KEYS.AREAS, DEFAULT_AREAS);
      initialized = true;
    }

    if (!localStorage.getItem(STORAGE_KEYS.OFFERS)) {
      safeSet(STORAGE_KEYS.OFFERS, DEFAULT_OFFERS);
      initialized = true;
    }

    if (!localStorage.getItem(STORAGE_KEYS.IMAGES)) {
      safeSet(STORAGE_KEYS.IMAGES, {});
      initialized = true;
    }

    return initialized;
  }

  // ============ PUBLIC API ============
  window.HPStorage = {
    STORAGE_KEYS: STORAGE_KEYS,

    // --- Initialization ---
    init: initializeDefaults,

    // --- Menu/Products ---
    getMenu: function() {
      return safeGet(STORAGE_KEYS.MENU, { sections: [] });
    },

    setMenu: function(menuData) {
      var result = safeSet(STORAGE_KEYS.MENU, menuData);
      if (result) this.notifyChange('menu');
      return result;
    },

    getAllItems: function() {
      var menu = this.getMenu();
      var all = [];
      menu.sections.forEach(function(s) {
        (s.items || []).forEach(function(item) {
          item.sectionId = s.id;
          item.sectionTitle = s.title;
          all.push(item);
        });
      });
      return all;
    },

    getItem: function(id) {
      return this.getAllItems().find(function(i) { return i.id === id; });
    },

    addItem: function(item, sectionId) {
      var menu = this.getMenu();
      var section = menu.sections.find(function(s) { return s.id === sectionId; });
      if (!section) return false;
      var newItem = Object.assign({}, item, {
        id: generateId('i'),
        dbid: generateId('i'),
        pos: (section.items || []).reduce(function(m, x) { return Math.max(m, x.pos || 0); }, 0) + 10
      });
      if (!section.items) section.items = [];
      section.items.push(newItem);
      return this.setMenu(menu) && newItem.id;
    },

    updateItem: function(id, updates) {
      var menu = this.getMenu();
      var found = false;
      menu.sections.forEach(function(s) {
        (s.items || []).forEach(function(item) {
          if (item.id === id) {
            Object.assign(item, updates);
            item.updated_at = new Date().toISOString();
            found = true;
          }
        });
      });
      return found && this.setMenu(menu);
    },

    deleteItem: function(id) {
      var menu = this.getMenu();
      var deleted = false;
      menu.sections.forEach(function(s) {
        if (s.items) {
          var len = s.items.length;
          s.items = s.items.filter(function(item) { return item.id !== id; });
          if (s.items.length !== len) deleted = true;
        }
      });
      if (deleted) {
        this.deleteImageReferences(id);
        return this.setMenu(menu);
      }
      return false;
    },

    reorderItems: function(sectionId, fromIndex, toIndex) {
      var menu = this.getMenu();
      var section = menu.sections.find(function(s) { return s.id === sectionId; });
      if (!section || !section.items) return false;
      var items = section.items;
      if (fromIndex < 0 || fromIndex >= items.length || toIndex < 0 || toIndex >= items.length) return false;
      var item = items.splice(fromIndex, 1)[0];
      items.splice(toIndex, 0, item);
      items.forEach(function(it, i) { it.pos = (i + 1) * 10; });
      return this.setMenu(menu);
    },

    // --- Categories/Sections ---
    getSections: function() {
      return this.getMenu().sections || [];
    },

    addSection: function(section) {
      var menu = this.getMenu();
      var newSection = Object.assign({}, section, {
        id: section.id || generateId('sec'),
        items: [],
        pos: (menu.sections || []).reduce(function(m, s) { return Math.max(m, s.pos || 0); }, 0) + 10
      });
      if (!menu.sections) menu.sections = [];
      menu.sections.push(newSection);
      return this.setMenu(menu) && newSection.id;
    },

    updateSection: function(id, updates) {
      var menu = this.getMenu();
      var section = menu.sections.find(function(s) { return s.id === id; });
      if (!section) return false;
      Object.assign(section, updates);
      return this.setMenu(menu);
    },

    deleteSection: function(id) {
      var menu = this.getMenu();
      var len = menu.sections.length;
      menu.sections = menu.sections.filter(function(s) { return s.id !== id; });
      if (menu.sections.length !== len) return this.setMenu(menu);
      return false;
    },

    reorderSections: function(fromIndex, toIndex) {
      var menu = this.getMenu();
      var sections = menu.sections;
      if (fromIndex < 0 || fromIndex >= sections.length || toIndex < 0 || toIndex >= sections.length) return false;
      var section = sections.splice(fromIndex, 1)[0];
      sections.splice(toIndex, 0, section);
      sections.forEach(function(s, i) { s.pos = (i + 1) * 10; });
      return this.setMenu(menu);
    },

    // --- Settings ---
    getSettings: function() {
      return safeGet(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    },

    setSettings: function(settings) {
      var result = safeSet(STORAGE_KEYS.SETTINGS, settings);
      if (result) this.notifyChange('settings');
      return result;
    },

    // --- Areas ---
    getAreas: function() {
      return safeGet(STORAGE_KEYS.AREAS, DEFAULT_AREAS);
    },

    setAreas: function(areas) {
      var result = safeSet(STORAGE_KEYS.AREAS, areas);
      if (result) this.notifyChange('areas');
      return result;
    },

    addArea: function(area) {
      var areas = this.getAreas();
      var newArea = Object.assign({}, area, {
        id: generateId('area'),
        pos: areas.reduce(function(m, a) { return Math.max(m, a.pos || 0); }, 0) + 10
      });
      areas.push(newArea);
      return this.setAreas(areas) && newArea.id;
    },

    updateArea: function(id, updates) {
      var areas = this.getAreas();
      var area = areas.find(function(a) { return a.id === id; });
      if (!area) return false;
      Object.assign(area, updates);
      return this.setAreas(areas);
    },

    deleteArea: function(id) {
      var areas = this.getAreas();
      var len = areas.length;
      areas = areas.filter(function(a) { return a.id !== id; });
      if (areas.length !== len) return this.setAreas(areas);
      return false;
    },

    reorderAreas: function(fromIndex, toIndex) {
      var areas = this.getAreas();
      if (fromIndex < 0 || fromIndex >= areas.length || toIndex < 0 || toIndex >= areas.length) return false;
      var area = areas.splice(fromIndex, 1)[0];
      areas.splice(toIndex, 0, area);
      areas.forEach(function(a, i) { a.pos = (i + 1) * 10; });
      return this.setAreas(areas);
    },

    // --- Offers ---
    getOffers: function() {
      return safeGet(STORAGE_KEYS.OFFERS, DEFAULT_OFFERS);
    },

    setOffers: function(offers) {
      var result = safeSet(STORAGE_KEYS.OFFERS, offers);
      if (result) this.notifyChange('offers');
      return result;
    },

    addOffer: function(offer) {
      var offers = this.getOffers();
      var newOffer = Object.assign({}, offer, {
        id: generateId('offer'),
        pos: offers.reduce(function(m, o) { return Math.max(m, o.pos || 0); }, 0) + 10
      });
      offers.push(newOffer);
      return this.setOffers(offers) && newOffer.id;
    },

    updateOffer: function(id, updates) {
      var offers = this.getOffers();
      var offer = offers.find(function(o) { return o.id === id; });
      if (!offer) return false;
      Object.assign(offer, updates);
      return this.setOffers(offers);
    },

    deleteOffer: function(id) {
      var offers = this.getOffers();
      var len = offers.length;
      offers = offers.filter(function(o) { return o.id !== id; });
      if (offers.length !== len) {
        this.deleteImageReferences(id);
        return this.setOffers(offers);
      }
      return false;
    },

    reorderOffers: function(fromIndex, toIndex) {
      var offers = this.getOffers();
      if (fromIndex < 0 || fromIndex >= offers.length || toIndex < 0 || toIndex >= offers.length) return false;
      var offer = offers.splice(fromIndex, 1)[0];
      offers.splice(toIndex, 0, offer);
      offers.forEach(function(o, i) { o.pos = (i + 1) * 10; });
      return this.setOffers(offers);
    },

    // --- Images (IndexedDB) ---
    saveImage: saveImage,
    getImage: getImage,
    deleteImage: deleteImage,
    getImageUrl: getImageUrl,

    // Store image reference in localStorage for quick lookup
    setImageReference: function(itemId, imageId) {
      var refs = safeGet(STORAGE_KEYS.IMAGES, {});
      refs[itemId] = imageId;
      return safeSet(STORAGE_KEYS.IMAGES, refs);
    },

    getImageReference: function(itemId) {
      var refs = safeGet(STORAGE_KEYS.IMAGES, {});
      return refs[itemId] || null;
    },

    deleteImageReferences: function(itemId) {
      var refs = safeGet(STORAGE_KEYS.IMAGES, {});
      var imageId = refs[itemId];
      if (imageId) {
        deleteImage(imageId);
        delete refs[itemId];
        safeSet(STORAGE_KEYS.IMAGES, refs);
      }
    },

    // --- Admin Session ---
    setAdminSession: function(session) {
      return safeSet(STORAGE_KEYS.ADMIN_SESSION, session);
    },

    getAdminSession: function() {
      return safeGet(STORAGE_KEYS.ADMIN_SESSION, null);
    },

    clearAdminSession: function() {
      return safeRemove(STORAGE_KEYS.ADMIN_SESSION);
    },

    // --- Cart (for main website) ---
    getCart: function() {
      return safeGet(STORAGE_KEYS.CART, {});
    },

    setCart: function(cart) {
      return safeSet(STORAGE_KEYS.CART, cart);
    },

    // --- Theme ---
    getTheme: function() {
      return safeGet(STORAGE_KEYS.THEME, 'dark');
    },

    setTheme: function(theme) {
      return safeSet(STORAGE_KEYS.THEME, theme);
    },

    // --- Cross-tab Synchronization ---
    _listeners: {},

    notifyChange: function(type) {
      var event = new CustomEvent('hp:storage-change', { detail: { type: type, timestamp: Date.now() } });
      window.dispatchEvent(event);
      try {
        localStorage.setItem('hp_sync_trigger', Date.now().toString());
      } catch (e) {}
    },

    onChange: function(type, callback) {
      if (!this._listeners[type]) this._listeners[type] = [];
      this._listeners[type].push(callback);
      
      var handler = function(e) {
        if (e.detail && e.detail.type === type) {
          callback(e.detail);
        }
      };
      window.addEventListener('hp:storage-change', handler);
      
      // Also listen for storage events from other tabs
      var storageHandler = function(e) {
        if (e.key && Object.values(STORAGE_KEYS).includes(e.key)) {
          // Find which type changed
          var changedType = null;
          Object.keys(STORAGE_KEYS).forEach(function(k) {
            if (STORAGE_KEYS[k] === e.key) changedType = k.toLowerCase();
          });
          if (changedType === type || type === 'all') {
            callback({ type: changedType, timestamp: Date.now() });
          }
        }
      };
      window.addEventListener('storage', storageHandler);

      return function() {
        window.removeEventListener('hp:storage-change', handler);
        window.removeEventListener('storage', storageHandler);
        var idx = this._listeners[type].indexOf(callback);
        if (idx > -1) this._listeners[type].splice(idx, 1);
      }.bind(this);
    },

    // --- Utility ---
    generateId: generateId
  };

  // Initialize on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeDefaults);
  } else {
    initializeDefaults();
  }
})();