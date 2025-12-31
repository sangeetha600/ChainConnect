// src/lib/adService.js
export class AdService {
  constructor() {
    this.ads = [];
    this.currentAdIndex = 0;
    this.isInitialized = false;
  }

  // Initialize ads from various sources
  async initializeAds() {
    if (this.isInitialized) return;

    try {
      // Load ads from multiple sources
      const [staticAds, apiAds, configAds] = await Promise.all([
        this.loadStaticAds(),
        this.loadAdsFromAPI(),
        this.loadAdsFromConfig()
      ]);

      this.ads = [...staticAds, ...apiAds, ...configAds];
      this.shuffleAds();
      this.isInitialized = true;
      
      console.log(`AdService initialized with ${this.ads.length} ads`);
    } catch (error) {
      console.error('Failed to initialize ads:', error);
      // Use fallback ad if initialization fails
      this.ads = [this.getFallbackAd()];
      this.isInitialized = true;
    }
  }

  // Static ads configuration - working ads only
  loadStaticAds() {
    return Promise.resolve([
      {
        id: 'american-tourister-1',
        title: 'Sponsored by American Tourister',
        subtitle: 'Travel with confidence',
        headerIcon: 'FaSuitcase',
        headerGradient: 'from-blue-700 via-blue-600 to-blue-800',
        adIcon: 'FaSuitcase',
        adIconGradient: 'from-blue-500 to-indigo-600',
        adTitle: 'Adventure Awaits',
        adDescription: 'Built tough for every journey. American Tourister luggage combines durability with style, perfect for business trips or vacation getaways.',
        features: [
          '10-year international warranty',
          'TSA-approved combination locks',
          'Lightweight polycarbonate shells'
        ],
        buttonText: 'Explore Collection',
        buttonGradient: 'from-blue-600 to-indigo-600',
        footerText: 'Trusted by travelers worldwide',
        type: 'travel',
        weight: 3,
        isActive: true,
        targetUrl: 'https://americantourister.com',
        schedule: {
          startHour: 6,
          endHour: 23
        }
      },
      {
        id: 'toyota-cars-1',
        title: 'Sponsored by Toyota',
        subtitle: 'Let\'s Go Places',
        headerIcon: 'FaCar',
        headerGradient: 'from-red-700 via-red-600 to-gray-800',
        adIcon: 'FaCar',
        adIconGradient: 'from-red-500 to-red-700',
        adTitle: 'Drive Your Dreams',
        adDescription: 'Experience the new Toyota Camry Hybrid. Combining fuel efficiency with performance, it\'s the perfect blend of innovation and reliability.',
        features: [
          'Up to 52 MPG fuel economy',
          'Toyota Safety Sense 2.0 standard',
          '0% APR financing available'
        ],
        buttonText: 'Schedule Test Drive',
        buttonGradient: 'from-red-600 to-red-800',
        footerText: 'Visit your local Toyota dealer',
        type: 'automotive',
        weight: 3,
        isActive: true,
        targetUrl: 'https://toyota.com',
        targetAudience: 'car buyers'
      },
      {
        id: 'kawasaki-bikes-1',
        title: 'Sponsored by Kawasaki',
        subtitle: 'Let the good times roll',
        headerIcon: 'FaMotorcycle',
        headerGradient: 'from-green-700 via-green-600 to-black',
        adIcon: 'FaMotorcycle',
        adIconGradient: 'from-green-500 to-green-700',
        adTitle: 'Unleash Your Ride',
        adDescription: 'Feel the thrill of the open road with the new Kawasaki Ninja series. Precision engineering meets raw power for the ultimate riding experience.',
        features: [
          'High-performance 636cc engine',
          'Advanced traction control system',
          '2-year unlimited mileage warranty'
        ],
        buttonText: 'Find Dealer',
        buttonGradient: 'from-green-600 to-green-800',
        footerText: 'Ride responsibly, wear protective gear',
        type: 'motorcycle',
        weight: 2,
        isActive: true,
        targetUrl: 'https://kawasaki.com',
        schedule: {
          startHour: 10,
          endHour: 22
        },
        targetPostTypes: ['image', 'video']
      },
      {
        id: 'samsung-galaxy-1',
        title: 'Sponsored by Samsung',
        subtitle: 'Do What You Can\'t',
        headerIcon: 'FaMobile',
        headerGradient: 'from-blue-900 via-black to-blue-900',
        adIcon: 'FaMobile',
        adIconGradient: 'from-blue-500 to-purple-600',
        adTitle: 'Galaxy S24 Ultra',
        adDescription: 'Capture the night in stunning detail. The Galaxy S24 Ultra features the most advanced camera system ever built into a smartphone.',
        features: [
          '200MP main camera with AI enhancement',
          'All-day battery with wireless charging',
          'Built-in S Pen for productivity'
        ],
        buttonText: 'Pre-Order Now',
        buttonGradient: 'from-blue-600 to-purple-600',
        footerText: 'Trade in your old phone for up to $800 credit',
        type: 'technology',
        weight: 3,
        isActive: true,
        targetUrl: 'https://samsung.com',
        targetAudience: 'tech enthusiasts'
      },
      {
        id: 'starbucks-coffee-1',
        title: 'Sponsored by Starbucks',
        subtitle: 'Inspire and nurture the human spirit',
        headerIcon: 'FaCoffee',
        headerGradient: 'from-green-800 via-green-700 to-white',
        adIcon: 'FaCoffee',
        adIconGradient: 'from-green-600 to-green-800',
        adTitle: 'Your Perfect Cup Awaits',
        adDescription: 'Start your morning right with Starbucks Pike Place Roast. Rich, smooth, and perfectly balanced coffee that energizes your day.',
        features: [
          'Ethically sourced premium beans',
          'Mobile order for skip-the-line',
          'Earn stars with every purchase'
        ],
        buttonText: 'Order Now',
        buttonGradient: 'from-green-600 to-green-800',
        footerText: 'Download the Starbucks app for exclusive offers',
        type: 'food_beverage',
        weight: 2,
        isActive: true,
        targetUrl: 'https://starbucks.com',
        schedule: {
          startHour: 5,
          endHour: 12
        }
      }
    ]);
  }

  // Load ads from external API
  async loadAdsFromAPI() {
    try {
      const response = await fetch('/api/ads', {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const apiAds = await response.json();
        return apiAds.map(ad => ({
          ...ad,
          source: 'api',
          id: ad.id || `api-${Date.now()}-${Math.random()}`
        }));
      }
    } catch (error) {
      console.warn('Failed to load ads from API:', error);
    }
    return [];
  }

  // Load ads from local storage or configuration
  async loadAdsFromConfig() {
    try {
      // Check localStorage for saved ads
      if (typeof window !== 'undefined') {
        const savedAds = localStorage.getItem('dynamicAds');
        if (savedAds) {
          const parsedAds = JSON.parse(savedAds);
          return parsedAds.map(ad => ({
            ...ad,
            source: 'config'
          }));
        }
      }

      // You could also load from environment variables
      if (process.env.NEXT_PUBLIC_EXTERNAL_ADS_URL) {
        const response = await fetch(process.env.NEXT_PUBLIC_EXTERNAL_ADS_URL);
        if (response.ok) {
          return await response.json();
        }
      }
    } catch (error) {
      console.warn('Failed to load ads from config:', error);
    }
    return [];
  }

  // Shuffle ads for variety
  shuffleAds() {
    for (let i = this.ads.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.ads[i], this.ads[j]] = [this.ads[j], this.ads[i]];
    }
  }

  // Get the next ad based on strategy
  getNextAd(strategy = 'round-robin', context = {}) {
    // Ensure ads are initialized
    if (!this.isInitialized) {
      return this.getFallbackAd();
    }

    // Filter active ads
    const activeAds = this.ads.filter(ad => ad.isActive !== false);
    
    if (activeAds.length === 0) {
      return this.getFallbackAd();
    }

    switch (strategy) {
      case 'random':
        return this.getRandomAd(activeAds);
      
      case 'weighted':
        return this.getWeightedAd(activeAds);
      
      case 'contextual':
        return this.getContextualAd(activeAds, context);
      
      case 'round-robin':
      default:
        return this.getRoundRobinAd(activeAds);
    }
  }

  // Round-robin ad selection
  getRoundRobinAd(ads) {
    const ad = ads[this.currentAdIndex % ads.length];
    this.currentAdIndex = (this.currentAdIndex + 1) % ads.length;
    return ad;
  }

  // Random ad selection
  getRandomAd(ads) {
    return ads[Math.floor(Math.random() * ads.length)];
  }

  // Weighted ad selection based on priority/bid
  getWeightedAd(ads) {
    const totalWeight = ads.reduce((sum, ad) => sum + (ad.weight || 1), 0);
    let random = Math.random() * totalWeight;
    
    for (const ad of ads) {
      random -= (ad.weight || 1);
      if (random <= 0) {
        return ad;
      }
    }
    
    return ads[0];
  }

  // Contextual ad based on user behavior, time, post type, etc.
  getContextualAd(ads, context = {}) {
    const { 
      postType, 
      userPreferences = [], 
      timeOfDay = new Date().getHours(),
      dayOfWeek = new Date().getDay(),
      hasFile = false,
      postLength = 0,
      userLevel = 'beginner'
    } = context;
    
    // Filter ads based on context
    let contextualAds = ads.filter(ad => {
      // Time-based filtering
      if (ad.schedule) {
        if (timeOfDay < ad.schedule.startHour || timeOfDay > ad.schedule.endHour) {
          return false;
        }
      }
      
      // Post type targeting
      if (ad.targetPostTypes && ad.targetPostTypes.length > 0) {
        if (!ad.targetPostTypes.includes(postType)) {
          return false;
        }
      }
      
      // User preference targeting
      if (ad.targetPreferences && ad.targetPreferences.length > 0) {
        const hasMatchingPreference = ad.targetPreferences.some(pref => 
          userPreferences.includes(pref)
        );
        if (!hasMatchingPreference) {
          return false;
        }
      }
      
      // User level targeting
      if (ad.targetUserLevels && ad.targetUserLevels.length > 0) {
        if (!ad.targetUserLevels.includes(userLevel)) {
          return false;
        }
      }
      
      return true;
    });
    
    // Fallback to all ads if no contextual matches
    if (contextualAds.length === 0) {
      contextualAds = ads;
    }
    
    // Use weighted selection on filtered ads
    return this.getWeightedAd(contextualAds);
  }

  // Fallback ad when no ads are loaded or available
  getFallbackAd() {
    return {
      id: 'fallback-starbucks',
      title: 'Sponsored by Starbucks',
      subtitle: 'Inspire and nurture the human spirit',
      headerIcon: 'FaCoffee',
      headerGradient: 'from-green-800 via-green-700 to-white',
      adIcon: 'FaCoffee',
      adIconGradient: 'from-green-600 to-green-800',
      adTitle: 'Your Perfect Cup Awaits',
      adDescription: 'Start your morning right with Starbucks coffee. Rich, smooth, and perfectly balanced.',
      features: [
        'Ethically sourced premium beans',
        'Mobile order for skip-the-line',
        'Earn stars with every purchase'
      ],
      buttonText: 'Order Now',
      buttonGradient: 'from-green-600 to-green-800',
      footerText: 'Download the Starbucks app for exclusive offers',
      type: 'food_beverage',
      weight: 1,
      isActive: true
    };
  }

  // Track ad interaction for analytics
  trackAdInteraction(adId, interaction) {
    const timestamp = Date.now();
    const trackingData = {
      adId,
      interaction, // 'impression', 'click', 'close', 'conversion', etc.
      timestamp,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
      url: typeof window !== 'undefined' ? window.location.href : 'unknown'
    };
    
    console.log(`Ad ${adId} interaction: ${interaction}`, trackingData);
    
    // Send to analytics service (Google Analytics, Mixpanel, etc.)
    if (typeof window !== 'undefined') {
      // Google Analytics 4
      if (window.gtag) {
        window.gtag('event', 'ad_interaction', {
          ad_id: adId,
          interaction_type: interaction,
          custom_parameter_1: 'blockchain_app'
        });
      }
      
      // Custom analytics
      if (window.analytics) {
        window.analytics.track('Ad Interaction', trackingData);
      }
      
      // You can also send to your own backend
      this.sendAnalytics(trackingData);
    }
  }

  // Send analytics to your backend
  async sendAnalytics(data) {
    try {
      await fetch('/api/analytics/ads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
    } catch (error) {
      console.warn('Failed to send ad analytics:', error);
    }
  }

  // Add new ad dynamically
  addAd(ad) {
    const newAd = {
      ...ad,
      id: ad.id || `dynamic-${Date.now()}-${Math.random()}`,
      addedAt: Date.now(),
      source: ad.source || 'manual'
    };
    
    this.ads.push(newAd);
    
    // Optionally save to localStorage
    this.saveAdsToStorage();
    
    return newAd;
  }

  // Remove ad
  removeAd(adId) {
    this.ads = this.ads.filter(ad => ad.id !== adId);
    this.saveAdsToStorage();
  }

  // Save ads to localStorage (only non-static ones)
  saveAdsToStorage() {
    try {
      if (typeof window !== 'undefined') {
        const dynamicAds = this.ads.filter(ad => ad.source !== 'static');
        localStorage.setItem('dynamicAds', JSON.stringify(dynamicAds));
      }
    } catch (error) {
      console.warn('Failed to save ads to storage:', error);
    }
  }
}

// Create singleton instance
export const adService = new AdService();

// Auto-initialize when imported (only in browser)
if (typeof window !== 'undefined') {
  adService.initializeAds();
}