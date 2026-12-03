/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Check, 
  MapPin, 
  Clock, 
  Phone, 
  Award, 
  Menu, 
  X, 
  ArrowRight,
  Flame,
  Settings,
  Lock,
  Unlock,
  Save,
  Sparkles,
  Timer,
  ArrowUpRight,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PRODUCTS, DEFAULT_COMPLETED_PROJECTS } from './data';
import { Product, Category, CompletedProject } from './types';
import ProjectStatsChart from './components/ProjectStatsChart';
import { CompletedProjectsSection } from './components/CompletedProjectsSection';
import { HandoverProjectsPage } from './components/HandoverProjectsPage';
import { MaintenancePage } from './components/MaintenancePage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { HomepageOfferBanner } from './components/HomepageOfferBanner';
import { HomepageNoticeBox } from './components/HomepageNoticeBox';
import { SiteHeader, RouteKey } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { FurniturePage } from './pages/FurniturePage';
import { InteriorDesignPage } from './pages/InteriorDesignPage';
import { CustomFurniturePage } from './pages/CustomFurniturePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { loadThemeColors, applyThemeColors, DEFAULT_THEME_COLORS } from './lib/themeManager';
import { recordPageView } from './lib/analytics';
import { registerAdminSession, terminateAdminSession } from './lib/adminSessions';
import { isLockdownActive, LOCKDOWN_DURATIONS } from './lib/lockdownManager';
import { 
  getProductMainImage, 
  getProductGalleryImages, 
  handleProductImageError, 
  DEFAULT_PRODUCT_FALLBACK_IMAGE 
} from './lib/productImage';
import { 
  supabase, 
  isSupabaseConfigured,
  fetchProductsFromSupabase,
  saveProductToSupabase,
  deleteProductFromSupabase,
  fetchProjectsFromSupabase,
  fetchSiteSettingsFromSupabase,
  saveSiteSettingsToSupabase,
  fetchProjectStatsFromSupabase,
  saveProjectStatsToSupabase,
  mapRowToProduct,
  mapRowToProject,
  mapRowToSiteSettings
} from './lib/supabase';
import { auth, db, ensureAuthSession, isUserAdmin } from './lib/firebase';
import { 
  signInWithEmailAndPassword, 
  GoogleAuthProvider,
  signInWithPopup,
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  getDocs 
} from 'firebase/firestore';

const DEFAULT_SETTINGS = {
  brandNameLeft: 'Abed',
  brandNameRight: 'Furniture & Interior',
  tagline: 'আপনার রুচি, আমাদের সৃষ্টি',
  heroBadge: '100% TRUSTED WEBSITE',
  heroTitleBn1: 'আপনার স্বপ্নের ঘর,',
  heroTitleBn2: 'আমাদের শিল্পের ছোঁয়া',
  heroDescBn: 'আপনার নতুন ফ্ল্যাট বা অফিসকে দিতে রাজকীয় রূপ, দুবাইয়ের স্বনামধন্য আরব টেক প্রতিষ্ঠানের দীর্ঘ অভিজ্ঞতাপ্রাপ্ত প্রধান নকশাবিদ লিটন আলী সাহেবের চমৎকার পরিকল্পনায় আবেদ ফার্ণিচার এবং ইন্টেরিয়র রয়েছে আপনার সেবায়।',
  heroBtnWhatsapp: 'WhatsApp-এ সরাসরি কথা বলুন',
  heroBtnCollection: 'কালেকশন দেখুন',
  showroomAddress: 'গেন্ডারিয়া, ধূপখোলা মাঠ সংলগ্ন, ঢাকা, বাংলাদেশ',
  showroomHours: 'শনি - বৃহস্পতি: সকাল ১০:০০ - রাত ৯:০০ (শুক্রবার বিকেল ৩টা থেকে খোলা)',
  showroomEmail: 'litona644@gmail.com',
  phone1: '০১৮১৬-২৩৪১৫৭ (WhatsApp উপলব্ধ)',
  phone2: '০১৯১২-৩৪৫৬৭৮',
  designerName: 'Liton Ali',
  designerTitle: 'CHIEF DESIGN CONSULTANT & CRAFTS LEAD',
  designerDesc1: 'Liton Ali is a premier woodwork specialist and design consultant with over 15 years of golden industry excellence. He spent 8 years in the United Arab Emirates as an elite project coordinator for "Arab Tech"—one of Dubai\'s premier luxury interior contracting companies.',
  designerDesc2: 'He specializes in designing customized solid wood structures, custom modular space-saving wardrobes, royal carvings, and premium residential spaces tailored with absolute mathematical precision to match your blueprints.',
  designerExpText: '১৫+ বছরের অভিজ্ঞতা',
  designerDubaiText: '৮ বছর আরব টেক (UAE)',
  // Products Section Texts
  productsSectionBadge: 'EXCLUSIVE WOODCRAFT',
  productsSectionTitle: 'আমাদের জনপ্রিয় আসবাব ও ইন্টেরিয়র প্যাকেজ',
  productsSectionSubtitle: 'চিটাগাং সেগুন কাঠের তৈরি রাজকীয় খাট, ডাইনিং ও লিভিং আসবাবপত্র',
  // Handover Projects Upper Text & Titles
  handoverBadge: 'বাস্তবায়িত কাজের সংগ্রহশালা (Delivered Works)',
  handoverTitle: 'আমাদের ক্লায়েন্টদের সফলভাবে সম্পন্ন ও হস্তান্তরিত প্রজেক্ট',
  handoverSubtitle: 'হস্তান্তরিত আসবাব ও ইন্টেরিয়র ডিজাইনের বাস্তব ছবি ও ভিডিও অ্যালবাম দেখতে নিচের বাটনে ক্লিক করুন।',
  handoverButtonLabel: 'Our Handover Projects',
  handoverPageBadge: 'Delivered Work & Customer Handovers',
  handoverPageTitle: 'Our Handover Projects',
  handoverPageDesc: 'আমাদের সম্মানিত গ্রাহকদের সফলভাবে বুঝিয়ে দেওয়া প্রিমিয়াম আসবাবপত্র ও এক্সক্লুসিভ হোম ইন্টেরিয়র ডিজাইনের বাস্তব ছবি ও ভিডিও অ্যালবাম।',
  // Dedicated Multi-Page Headings
  furniturePageTitle: 'চিটাগাং সেগুন ও মেহগনি কাঠের আসবাবপত্র সম্ভার',
  furniturePageSubtitle: 'দক্ষ কারিগরের হাতে খোদাই করা রাজকীয় খাট, সোফা সেট, ডাইনিং টেবিল, আলমারি ও ড্রেসিং টেবিল। ১০০% সিজনড খাঁটি কাঠ, মসৃণ ডলফিন গ্লসি ল্যাকার ফিনিশ এবং আজীবন ঘুণের গ্যারান্টি।',
  furniturePageBadge: '100% Solid Seasoned Timber Collection',
  interiorPageTitle: 'আধুনিক ও রাজকীয় হোম ইন্টেরিয়র ডিজাইন সার্ভিস',
  interiorPageSubtitle: 'ডুপ্লেক্স হোম, ড্রয়িংরুম ওয়াল প্যানেলিং, মডুলার কিচেন ক্যাবিনেট ও মাস্টার বেডরুমের প্রিমিয়াম ইন্টেরিয়র সল্যুশন। চিফ ডিজাইনার লিটন আলীর ১৫+ বছরের আন্তর্জাতিক ও দেশীয় অভিজ্ঞতা (দুবাই আরব টেক ৮ বছর)।',
  interiorPageBadge: 'Turnkey Architectural Interior Solutions',
  customPageTitle: 'আপনার পছন্দসই ডিজাইন ও পরিমাপে কাস্টম ফার্নিচার তৈরি',
  customPageSubtitle: 'আমাদের কাছে রয়েছে নিজস্ব স-মিল ও আধুনিক ড্রায়ার সুবিধা। আপনার ঘরের আর্কিটেকচারাল ড্রয়িং, ক্যাটালগের ছবি বা নির্দিষ্ট পরিমাপ অনুযায়ী তৈরি করা হয় খাঁটি কাঠে।',
  customPageBadge: 'Bespoke Architectural Woodworking',
  aboutPageTitle: 'আমাদের ঐতিহ্য ও নিবেদিত কাষ্ঠশিল্পের গল্প',
  aboutPageSubtitle: '১৫ বছরের বেশি সময় ধরে বিশ্বস্ততার সাথে সেরা মানের কাঠ ও কারুকাজের বিশ্বস্ত প্রতিষ্ঠান। চিফ ডিজাইনার লিটন আলীর নেতৃত্বে একঝাঁক দক্ষ কারিগর।',
  aboutPageBadge: 'Master Woodcraft & 15+ Years Heritage',
  contactPageTitle: 'শোরুম পরিদর্শন ও সরাসরি যোগাযোগ',
  contactPageSubtitle: 'আবেদ ফার্ণিচার ও ইন্টেরিয়র শোরুমে আপনাকে স্বাগতম। সরাসরি এসে মেহগনি ও সেগুন কাঠের গুণগত মান পরখ করুন অথবা যেকোনো তথ্যে যোগাযোগ করুন।',
  contactPageBadge: 'Showroom Location & Direct Enquiries',
  // Footer Texts
  footerAboutText: 'আবেদ ফার্ণিচার ও ইন্টেরিয়র ২০১০ সাল থেকে ঢাকায় খাঁটি চিটাগাং সেগুন ও যশোর মেহগনি কাঠের তৈরি প্রিমিয়াম আসবাবপত্র এবং আধুনিক হোম ও অফিস ইন্টেরিয়র ডিজাইনের বিশ্বস্ত প্রতিষ্ঠান। আমাদের প্রধান কারিগর লিটন আলীর ১৫+ বছরের বাস্তব অভিজ্ঞতা।',
  footerCopyrightText: 'সর্বস্বত্ব সংরক্ষিত।',
  // SEO, Open Graph & Structured Data Settings
  seoTitle: 'আবেদ ফার্ণিচার ও ইন্টেরিয়র | Abed Furniture & Interior Design Dhaka',
  metaDescription: 'প্রিমিয়াম মেহগনি ও সেগুন কাঠের ফার্ণিচার এবং আধুনিক হোম ইন্টেরিয়র ডিজাইন সার্ভিস। গেন্ডারিয়া, ঢাকা।',
  seoKeywords: 'আবেদ ফার্ণিচার, আবেদ ইন্টেরিয়র, Abed Furniture, Abed Interior, Furniture Shop Dhaka, Interior Design Bangladesh, সেগুন কাঠের ফার্ণিচার, মেহগনি ফার্নিচার, Gandaria Dhaka Furniture, Modern Interior Design, Wood Craftsman Liton Ali, Luxury Furniture Dhaka',
  isMaintenanceMode: false,
  isLocked: false,
  lockdownMode: 'off',
  lockdownDuration: '1h',
  lockdownStartAt: null,
  lockdownEndAt: null,
  lockdownId: '',
  // Dynamic Homepage Offer & Advertisement Banner (Controlled by Admin)
  offerBannerEnabled: false,
  offerBannerType: 'offer',
  offerBannerBadge: '🔥 বিশেষ অফার',
  offerBannerTitle: 'চিটাগাং সেগুন কাঠের আসবাবে ১০% পর্যন্ত বিশেষ ছাড়!',
  offerBannerDesc: 'সীমিত সময়ের জন্য সকল বেডরুম ও ড্রইংরুম ফার্নিচারে আকর্ষণীয় মূল্যছাড় এবং ফ্রি হোম ডেলিভারি। সরাসরি যোগাযোগ করে এখনই অর্ডার কনফার্ম করুন।',
  offerBannerBtnText: 'WhatsApp-এ অফার বুক করুন',
  offerBannerBtnAction: 'whatsapp',
  offerBannerCustomUrl: '',
  offerBannerCoupon: 'ABED10',
  offerBannerImage: '',
  offerBannerExpiry: 'অফারের মেয়াদ সীমিত সময়',
  offerBannerStyle: 'both',
  offerBannerNoBg: true,
  // Dynamic Homepage Notice Box (Written by Admin, Light Gradients, Placed on Homepage)
  noticeEnabled: false,
  noticeText: 'জরুরি বিজ্ঞপ্তি: আমাদের শোরুমে নতুন প্রিমিয়াম চিটাগাং সেগুন কাঠের কালেকশন এসে পৌঁছেছে!',
  noticeSubtitle: 'সরাসরি শোরুমে এসে আসবাবপত্র যাচাই করুন অথবা ফোনে বিস্তারিত জেনে অর্ডার কনফার্ম করুন।',
  noticeBadge: '📢 বিশেষ নোটিশ',
  noticeGradient: 'gold-champagne',
  noticePosition: 'above_products',
  noticeSize: 'md',
  noticeAlign: 'center',
  noticeBorderGlow: true,
  noticeDismissible: true,
  // Dynamic Global Theme & Element Colors
  themeColors: DEFAULT_THEME_COLORS,
};

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<Category>('furniture');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'low-high' | 'high-low'>('default');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const headerMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      if (headerMenuRef.current && !headerMenuRef.current.contains(e.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [isMobileMenuOpen]);

  // Stats Target Counters - Synced with Firestore
  const [successTarget, setSuccessTarget] = useState<number>(() => {
    const saved = localStorage.getItem('abed_success_target');
    return saved ? parseInt(saved, 10) : 800;
  });
  const [pendingTarget, setPendingTarget] = useState<number>(() => {
    const saved = localStorage.getItem('abed_pending_target');
    return saved ? parseInt(saved, 10) : 7;
  });

  // Dynamic products list initialized with local fallback, synced real-time with Cloud Firestore
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('abed_products');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p) => ({
            ...p,
            imgUrl: getProductMainImage(p),
            images: getProductGalleryImages(p)
          }));
        }
      } catch (e) {
        console.error('Error parsing abed_products from localStorage:', e);
      }
    }
    return PRODUCTS.map((p) => ({
      ...p,
      imgUrl: getProductMainImage(p),
      images: getProductGalleryImages(p)
    }));
  });

  // Dynamic Site Settings - Synced with Firestore
  const [siteSettings, setSiteSettings] = useState(() => {
    const saved = localStorage.getItem('abed_settings');
    if (saved) {
      try {
        const parsed = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
        if (
          !parsed.heroBadge ||
          /[^\x00-\x7F]/.test(parsed.heroBadge) ||
          parsed.heroBadge.includes('বিশ্বস্ত') ||
          parsed.heroBadge.includes('গ্যারান্টিড')
        ) {
          parsed.heroBadge = '100% TRUSTED WEBSITE';
        }
        return parsed;
      } catch (e) {
        console.error('Error parsing abed_settings from localStorage:', e);
      }
    }
    return DEFAULT_SETTINGS;
  });

  // Completed & Handover Projects - Initialized with fallback and synced real-time with Firestore
  const [completedProjects, setCompletedProjects] = useState<CompletedProject[]>(() => {
    const saved = localStorage.getItem('abed_completed_projects');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing abed_completed_projects from localStorage:', e);
      }
    }
    return DEFAULT_COMPLETED_PROJECTS;
  });

  // Dedicated routing view state: 'home' | 'furniture' | 'interior-design' | 'custom-furniture' | 'handover-projects' | 'about' | 'contact' | 'admin' | 'product'
  const [currentView, setCurrentView] = useState<RouteKey>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const hash = window.location.hash.replace(/^#/, '');
      if (path === '/admin' || hash === 'admin') return 'admin';
      if (path === '/handover-projects' || hash === 'handover-projects') return 'handover-projects';
      if (path === '/furniture' || hash === 'furniture') return 'furniture';
      if (path === '/interior-design' || hash === 'interior-design') return 'interior-design';
      if (path === '/custom-furniture' || hash === 'custom-furniture') return 'custom-furniture';
      if (path === '/about' || hash === 'about') return 'about';
      if (path === '/contact' || hash === 'contact') return 'contact';
      if (path === '/product' || path.startsWith('/product/')) return 'product';
    }
    return 'home';
  });

  const [previousView, setPreviousView] = useState<RouteKey>('furniture');

  const navigateTo = (view: RouteKey) => {
    setCurrentView(view);
    const path = view === 'home' ? '/' : `/${view}`;
    if (typeof window !== 'undefined') {
      window.history.pushState({ view }, '', path);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const handleSelectProduct = (product: Product) => {
    if (currentView !== 'product') {
      setPreviousView(currentView);
    }
    setSelectedProduct(product);
    setCurrentView('product');
    if (typeof window !== 'undefined') {
      window.history.pushState({ view: 'product', productId: product.id }, '', `/product?id=${product.id}`);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const handleExitProduct = () => {
    const fallback = selectedProduct?.category === 'interior' ? 'interior-design' : 'furniture';
    const target = (previousView && previousView !== 'product') ? previousView : fallback;
    setSelectedProduct(null);
    navigateTo(target);
  };

  useEffect(() => {
    // Initial load check for /product with id
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const searchParams = new URLSearchParams(window.location.search);
      const prodId = searchParams.get('id') || (path.startsWith('/product/') ? path.replace('/product/', '') : null);
      if (prodId) {
        const found = products.find(p => p.id === prodId);
        if (found) {
          setSelectedProduct(found);
          setCurrentView('product');
        }
      }
    }
  }, [products]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const hash = window.location.hash.replace(/^#/, '');
      const searchParams = new URLSearchParams(window.location.search);
      const prodId = searchParams.get('id') || (event.state && event.state.productId);

      if (path === '/admin' || hash === 'admin') {
        setCurrentView('admin');
      } else if (path === '/handover-projects' || hash === 'handover-projects') {
        setCurrentView('handover-projects');
      } else if (path === '/furniture' || hash === 'furniture') {
        setCurrentView('furniture');
      } else if (path === '/interior-design' || hash === 'interior-design') {
        setCurrentView('interior-design');
      } else if (path === '/custom-furniture' || hash === 'custom-furniture') {
        setCurrentView('custom-furniture');
      } else if (path === '/about' || hash === 'about') {
        setCurrentView('about');
      } else if (path === '/contact' || hash === 'contact') {
        setCurrentView('contact');
      } else if (path === '/product' || prodId) {
        if (prodId) {
          const found = products.find(p => p.id === prodId);
          if (found) setSelectedProduct(found);
        }
        setCurrentView('product');
      } else {
        setCurrentView('home');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [products]);

  // Persistent Maintenance / Lockdown System State
  const [isMaintenanceMode, setIsMaintenanceMode] = useState<boolean>(() => {
    return isLockdownActive(siteSettings);
  });

  // Real-time synchronization of lockdown state with automatic expiration calculation
  useEffect(() => {
    const active = isLockdownActive(siteSettings);
    setIsMaintenanceMode(active);
    localStorage.setItem('abed_maintenance_mode', String(active));
  }, [
    siteSettings.isMaintenanceMode, 
    siteSettings.isLocked, 
    siteSettings.lockdownEndAt, 
    siteSettings.lockdownMode
  ]);

  // Automated Secure Visitor Analytics Tracking for Public Pages
  useEffect(() => {
    if (currentView !== 'admin' && !isMaintenanceMode) {
      const pagePath = currentView === 'home' ? '/' : `/${currentView}`;
      recordPageView(pagePath, document.referrer);
    }
  }, [currentView, isMaintenanceMode]);

  // Real-Time Theme & Element Colors Application
  useEffect(() => {
    const activeColors = siteSettings.themeColors || loadThemeColors();
    applyThemeColors(activeColors);
  }, [siteSettings.themeColors]);

  // 1. Manual Permanent Lockdown Toggle
  const handleToggleMaintenanceMode = async (newVal: boolean) => {
    const now = Date.now();
    const adminEmail = auth.currentUser?.email || 'admin@abedfurniture.com';

    setIsMaintenanceMode(newVal);
    localStorage.setItem('abed_maintenance_mode', String(newVal));

    const updatedSettings = {
      ...siteSettings,
      isMaintenanceMode: newVal,
      isLocked: newVal,
      lockdownMode: newVal ? ('manual' as const) : ('off' as const),
      lockdownStartAt: newVal ? now : null,
      lockdownEndAt: null,
      updatedAt: now,
      updatedBy: adminEmail,
      lockdownId: newVal ? `manual_${now}` : ''
    };

    setSiteSettings(updatedSettings);

    try {
      try {
        await saveSiteSettingsToSupabase(updatedSettings);
      } catch (sbErr) {
        console.warn('Supabase maintenance toggle note:', sbErr);
      }

      await setDoc(doc(db, 'site_settings', 'current'), updatedSettings, { merge: true });

      try {
        const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
        if (idToken) {
          await fetch('/api/admin/lockdown', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${idToken}`
            },
            body: JSON.stringify({ action: newVal ? 'manual' : 'unlock', adminEmail })
          });
        }
      } catch (srvErr) {
        console.warn('Server toggle note:', srvErr);
      }

      if (newVal) {
        showNotification('ম্যানুয়াল পার্মানেন্ট লকডাউন চালু করা হয়েছে (Website Under Maintenance)!', 'success');
      } else {
        showNotification('ওয়েবসাইট পুনরায় লাইভ করা হয়েছে (Website Live)!', 'success');
      }
    } catch (err: any) {
      console.error('Failed to toggle maintenance mode:', err);
      showNotification('মেইনটেন্যান্স মোড সেভ করতে সমস্যা হয়েছে।', 'error');
    }
  };

  // 2. Scheduled Lockdown Activation with selectable duration
  const handleScheduleLockdown = async (durationValue: string) => {
    const opt = LOCKDOWN_DURATIONS.find(d => d.value === durationValue) || LOCKDOWN_DURATIONS[1];
    const now = Date.now();
    const endAt = now + opt.ms;
    const lockdownId = `lock_${now}_${Math.random().toString(36).substring(2, 7)}`;
    const adminEmail = auth.currentUser?.email || 'admin@abedfurniture.com';

    setIsMaintenanceMode(true);
    localStorage.setItem('abed_maintenance_mode', 'true');

    const updatedSettings = {
      ...siteSettings,
      isMaintenanceMode: true,
      isLocked: true,
      lockdownMode: 'scheduled' as const,
      lockdownDuration: opt.value,
      lockdownStartAt: now,
      lockdownEndAt: endAt,
      updatedAt: now,
      updatedBy: adminEmail,
      lockdownId
    };

    setSiteSettings(updatedSettings);

    try {
      try {
        await saveSiteSettingsToSupabase(updatedSettings);
      } catch (sbErr) {
        console.warn('Supabase scheduled lockdown note:', sbErr);
      }

      await setDoc(doc(db, 'site_settings', 'current'), updatedSettings, { merge: true });

      try {
        const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
        if (idToken) {
          await fetch('/api/admin/lockdown', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${idToken}`
            },
            body: JSON.stringify({
              action: 'schedule',
              durationMs: opt.ms,
              durationValue: opt.value,
              lockdownId,
              adminEmail
            })
          });
        }
      } catch (srvErr) {
        console.warn('Server lockdown endpoint note:', srvErr);
      }

      showNotification(`লকডাউন সফলভাবে নির্ধারিত হয়েছে (${opt.label})! নির্ধারিত সময়ে স্বয়ংক্রিয়ভাবে খুলে যাবে।`, 'success');
    } catch (err: any) {
      console.error('Error scheduling lockdown:', err);
      showNotification('লকডাউন সেট করতে সমস্যা হয়েছে।', 'error');
    }
  };

  // 3. Cancel Scheduled Lockdown & Unlock Immediately
  const handleCancelScheduledLockdown = async () => {
    const now = Date.now();
    const adminEmail = auth.currentUser?.email || 'admin@abedfurniture.com';

    setIsMaintenanceMode(false);
    localStorage.setItem('abed_maintenance_mode', 'false');

    const updatedSettings = {
      ...siteSettings,
      isMaintenanceMode: false,
      isLocked: false,
      lockdownMode: 'off' as const,
      lockdownDuration: '',
      lockdownStartAt: null,
      lockdownEndAt: null,
      updatedAt: now,
      updatedBy: adminEmail,
      lockdownId: ''
    };

    setSiteSettings(updatedSettings);

    try {
      try {
        await saveSiteSettingsToSupabase(updatedSettings);
      } catch (sbErr) {
        console.warn('Supabase cancel lockdown note:', sbErr);
      }

      await setDoc(doc(db, 'site_settings', 'current'), updatedSettings, { merge: true });

      try {
        const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
        if (idToken) {
          await fetch('/api/admin/lockdown', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${idToken}`
            },
            body: JSON.stringify({ action: 'unlock', adminEmail })
          });
        }
      } catch (srvErr) {
        console.warn('Server unlock note:', srvErr);
      }

      showNotification('লকডাউন বাতিল করা হয়েছে এবং ওয়েবসাইট অবিলম্বে লাইভ করা হয়েছে!', 'success');
    } catch (err: any) {
      console.error('Error cancelling lockdown:', err);
      showNotification('লকডাউন বাতিল করতে সমস্যা হয়েছে।', 'error');
    }
  };

  // 4. Automatic Expiration Callback when countdown hits 0
  const handleLockdownAutoExpire = async () => {
    if (siteSettings.lockdownEndAt && Date.now() >= siteSettings.lockdownEndAt) {
      console.log('[Lockdown System] Scheduled duration reached. Automatically unveiling website.');
      setIsMaintenanceMode(false);
      localStorage.setItem('abed_maintenance_mode', 'false');

      const updatedSettings = {
        ...siteSettings,
        isMaintenanceMode: false,
        isLocked: false,
        lockdownMode: 'off' as const,
        lockdownEndAt: null,
        updatedAt: Date.now()
      };

      setSiteSettings(updatedSettings);

      try {
        await setDoc(doc(db, 'site_settings', 'current'), updatedSettings, { merge: true });
      } catch (e) {
        console.info('Auto expire note:', e);
      }
    }
  };

  // Dynamic SEO & Metadata synchronization for Browser Title, OpenGraph, Canonical & Meta tags
  useEffect(() => {
    if (typeof document === 'undefined') return;

    let pageTitle = siteSettings.seoTitle || 'আবেদ ফার্ণিচার ও ইন্টেরিয়র | Abed Furniture & Interior Design Dhaka';
    let pageDesc = siteSettings.metaDescription || 'প্রিমিয়াম মেহগনি ও সেগুন কাঠের ফার্ণিচার এবং আধুনিক হোম ইন্টেরিয়র ডিজাইন সার্ভিস। গেন্ডারিয়া, ঢাকা।';
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://abedfurniture.com';
    let pageUrl = baseUrl + '/';

    if (currentView === 'admin') {
      pageTitle = `Admin Dashboard – ${siteSettings.brandNameLeft || 'Abed'} ${siteSettings.brandNameRight || 'Furniture'}`;
      pageDesc = 'Abed Furniture & Interior Private Management Portal';
      pageUrl = baseUrl + '/admin';
    } else if (currentView === 'handover-projects') {
      pageTitle = `${siteSettings.handoverPageTitle || 'Our Handover Projects'} – ${siteSettings.brandNameLeft || 'Abed'} ${siteSettings.brandNameRight || 'Furniture & Interior'}`;
      pageDesc = siteSettings.handoverPageDesc || 'আমাদের সম্মানিত গ্রাহকদের সফলভাবে বুঝিয়ে দেওয়া প্রিমিয়াম আসবাবপত্র ও এক্সক্লুসিভ হোম ইন্টেরিয়র ডিজাইনের বাস্তব ছবি ও ভিডিও অ্যালবাম।';
      pageUrl = baseUrl + '/handover-projects';
    } else if (currentView === 'furniture') {
      pageTitle = `ফার্নিচার কালেকশন | খাঁটি সেগুন কাঠের আসবাবপত্র - ${siteSettings.brandNameLeft || 'Abed'} ${siteSettings.brandNameRight || 'Furniture'}`;
      pageDesc = 'আবেদ ফার্ণিচারের এক্সক্লুসিভ চিটাগাং ও বার্মিজ সেগুন কাঠের খাট, সোফা সেট, ডাইনিং টেবিল, আলমারি ও ওয়্যারড্রব কালেকশন। গেন্ডারিয়া, ঢাকা।';
      pageUrl = baseUrl + '/furniture';
    } else if (currentView === 'interior-design') {
      pageTitle = `ইন্টেরিয়র ডিজাইন সার্ভিস | আধুনিক হোম ও অফিস ইন্টেরিয়র - ${siteSettings.brandNameLeft || 'Abed'} ${siteSettings.brandNameRight || 'Interior'}`;
      pageDesc = 'দুবাইয়ের অভিজ্ঞতাসম্পন্ন চিফ ডিজাইনার লিটন আলীর পরিকল্পনায় আধুনিক হোম, ফ্ল্যাট ও অফিস ইন্টেরিয়র ডিজাইন, মডুলার কিচেন ও ফলস সিলিং।';
      pageUrl = baseUrl + '/interior-design';
    } else if (currentView === 'custom-furniture') {
      pageTitle = `কাস্টম ফার্নিচার তৈরি | পছন্দসই ডিজাইন ও পরিমাপে - ${siteSettings.brandNameLeft || 'Abed'} ${siteSettings.brandNameRight || 'Furniture'}`;
      pageDesc = 'আপনার ঘরের নির্দিষ্ট পরিমাপ ও পছন্দ অনুযায়ী খাঁটি চিটাগাং সেগুন কাঠের কাস্টম ফার্নিচার তৈরি। ১০০% সিজনড কাঠ ও লাইফটাইম ঘুণের গ্যারান্টি।';
      pageUrl = baseUrl + '/custom-furniture';
    } else if (currentView === 'about') {
      pageTitle = `আমাদের পরিচিতি ও প্রধান কারিগর লিটন আলী | ${siteSettings.brandNameLeft || 'Abed'} ${siteSettings.brandNameRight || 'Furniture'}`;
      pageDesc = '১৫+ বছরের কাঠের কারুকাজ অভিজ্ঞতা ও দুবাই আরব টেক প্রকল্পের অভিজ্ঞতাসম্পন্ন প্রধান ডিজাইনার লিটন আলীর নেতৃত্বে পরিচালিত আবেদ ফার্ণিচার ও ইন্টেরিয়র।';
      pageUrl = baseUrl + '/about';
    } else if (currentView === 'contact') {
      pageTitle = `যোগাযোগ ও শোরুমের অবস্থান | ${siteSettings.brandNameLeft || 'Abed'} ${siteSettings.brandNameRight || 'Furniture & Interior'}`;
      pageDesc = `আবেদ ফার্ণিচার ও ইন্টেরিয়র শোরুম: ধূপখোলা মাঠ সংলগ্ন, গেন্ডারিয়া, ঢাকা। সরাসরি কল বা হোয়াটসঅ্যাপে যোগাযোগ করুন: ${siteSettings.phone1}।`;
      pageUrl = baseUrl + '/contact';
    } else if (selectedProduct) {
      pageTitle = `${selectedProduct.nameBn || selectedProduct.nameEn} | ${siteSettings.brandNameLeft || 'Abed'} ${siteSettings.brandNameRight || 'Furniture'}`;
      pageDesc = selectedProduct.descriptionBn || selectedProduct.descriptionEn || pageDesc;
    }

    document.title = pageTitle;

    // Update Meta Description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', pageDesc);

    // Update Keywords
    const metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords && siteSettings.seoKeywords) {
      metaKeywords.setAttribute('content', siteSettings.seoKeywords);
    }

    // Update OpenGraph tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', pageTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', pageDesc);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', pageUrl);

    // Update Twitter tags
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', pageTitle);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', pageDesc);

    // Update Canonical URL
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.setAttribute('href', pageUrl);
    }
  }, [
    currentView, 
    selectedProduct, 
    siteSettings.seoTitle, 
    siteSettings.metaDescription, 
    siteSettings.seoKeywords, 
    siteSettings.brandNameLeft, 
    siteSettings.brandNameRight, 
    siteSettings.handoverPageTitle, 
    siteSettings.handoverPageDesc
  ]);

  // Real-time Database sync for products catalog (Supabase Primary, Firestore Fallback)
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      fetchProductsFromSupabase().then((items) => {
        if (items && items.length > 0) {
          setProducts(items);
          localStorage.setItem('abed_products', JSON.stringify(items));
        }
      }).catch((e) => console.warn('Supabase products init note:', e));

      const channel = supabase
        .channel('realtime_products')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, async () => {
          const fresh = await fetchProductsFromSupabase();
          if (fresh && fresh.length > 0) {
            setProducts(fresh);
            localStorage.setItem('abed_products', JSON.stringify(fresh));
          }
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }

    const unsubscribe = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        if (!snapshot.empty) {
          const loaded: Product[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const primaryImg = getProductMainImage(data);
            const allImages = getProductGalleryImages(data);

            loaded.push({
              id: docSnap.id,
              nameEn: data.nameEn || '',
              nameBn: data.nameBn || '',
              category: (data.category as Category) || 'furniture',
              imgUrl: primaryImg,
              images: allImages,
              priceRangeEn: data.priceRangeEn || '',
              priceRangeBn: data.priceRangeBn || '',
              minPrice: typeof data.minPrice === 'number' ? data.minPrice : 10000,
              descriptionBn: data.descriptionBn || '',
              descriptionEn: data.descriptionEn || '',
              specsBn: Array.isArray(data.specsBn) ? data.specsBn : [],
              specsEn: Array.isArray(data.specsEn) ? data.specsEn : [],
              isTrending: !!data.isTrending,
              createdAt: data.createdAt
            });
          });
          setProducts(loaded);
          localStorage.setItem('abed_products', JSON.stringify(loaded));
        }
      },
      (error) => {
        console.warn('Firestore products snapshot note:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time Database sync for site settings (Supabase Primary, Firestore Fallback)
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      fetchSiteSettingsFromSupabase().then((settings) => {
        if (settings && Object.keys(settings).length > 0) {
          setSiteSettings((prev: typeof DEFAULT_SETTINGS) => {
            const merged = { ...prev, ...settings };
            localStorage.setItem('abed_settings', JSON.stringify(merged));
            return merged;
          });
        }
      }).catch((e) => console.warn('Supabase site_settings init note:', e));

      const channel = supabase
        .channel('realtime_site_settings')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, async () => {
          const fresh = await fetchSiteSettingsFromSupabase();
          if (fresh && Object.keys(fresh).length > 0) {
            setSiteSettings((prev: typeof DEFAULT_SETTINGS) => {
              const merged = { ...prev, ...fresh };
              localStorage.setItem('abed_settings', JSON.stringify(merged));
              return merged;
            });
          }
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }

    const unsubscribe = onSnapshot(
      doc(db, 'site_settings', 'current'),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setSiteSettings((prev: typeof DEFAULT_SETTINGS) => {
            const merged = { ...prev, ...data };
            localStorage.setItem('abed_settings', JSON.stringify(merged));
            return merged;
          });
        }
      },
      (error) => {
        console.warn('Firestore site settings snapshot note:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time Database sync for project statistics (Supabase Primary, Firestore Fallback)
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      fetchProjectStatsFromSupabase().then((stats) => {
        if (stats) {
          setSuccessTarget(stats.successTarget);
          setPendingTarget(stats.pendingTarget);
          localStorage.setItem('abed_success_target', stats.successTarget.toString());
          localStorage.setItem('abed_pending_target', stats.pendingTarget.toString());
        }
      }).catch((e) => console.warn('Supabase project_stats init note:', e));

      const channel = supabase
        .channel('realtime_project_stats')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'project_stats' }, async () => {
          const fresh = await fetchProjectStatsFromSupabase();
          if (fresh) {
            setSuccessTarget(fresh.successTarget);
            setPendingTarget(fresh.pendingTarget);
            localStorage.setItem('abed_success_target', fresh.successTarget.toString());
            localStorage.setItem('abed_pending_target', fresh.pendingTarget.toString());
          }
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }

    const unsubscribe = onSnapshot(
      doc(db, 'project_stats', 'current'),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (typeof data.successTarget === 'number') {
            setSuccessTarget(data.successTarget);
            localStorage.setItem('abed_success_target', data.successTarget.toString());
          }
          if (typeof data.pendingTarget === 'number') {
            setPendingTarget(data.pendingTarget);
            localStorage.setItem('abed_pending_target', data.pendingTarget.toString());
          }
        }
      },
      (error) => {
        console.warn('Firestore project stats snapshot note:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time Database sync for completed & handover projects (Supabase Primary, Firestore Fallback)
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      fetchProjectsFromSupabase().then((projects) => {
        if (projects && projects.length > 0) {
          setCompletedProjects(projects);
          localStorage.setItem('abed_completed_projects', JSON.stringify(projects));
        }
      }).catch((e) => console.warn('Supabase completed_projects init note:', e));

      const channel = supabase
        .channel('realtime_completed_projects')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'completed_projects' }, async () => {
          const fresh = await fetchProjectsFromSupabase();
          if (fresh && fresh.length > 0) {
            setCompletedProjects(fresh);
            localStorage.setItem('abed_completed_projects', JSON.stringify(fresh));
          }
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }

    const unsubscribe = onSnapshot(
      collection(db, 'completed_projects'),
      (snapshot) => {
        const loaded: CompletedProject[] = [];
        if (!snapshot.empty) {
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const cover = 
              data.coverImage || 
              data.image || 
              data.imgUrl || 
              data.imageUrl || 
              (Array.isArray(data.photos) && data.photos.find(Boolean)) || 
              (Array.isArray(data.gallery) && data.gallery.find(Boolean)) || 
              'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80';

            const photosList: string[] = Array.isArray(data.photos) && data.photos.length > 0
              ? data.photos.filter(Boolean)
              : Array.isArray(data.gallery) && data.gallery.length > 0
                ? data.gallery.filter(Boolean)
                : typeof data.photos === 'string' && data.photos.trim()
                  ? [data.photos.trim()]
                  : cover ? [cover] : [];

            const videosList: string[] = Array.isArray(data.videos)
              ? data.videos.filter(Boolean)
              : typeof data.video === 'string' && data.video.trim()
                ? [data.video.trim()]
                : typeof (data as any).videoUrl === 'string' && (data as any).videoUrl.trim()
                  ? [(data as any).videoUrl.trim()]
                  : [];

            loaded.push({
              id: docSnap.id,
              ...data,
              coverImage: cover,
              photos: photosList,
              videos: videosList,
              isPublished: data.isPublished !== false,
              isPublic: data.isPublished !== false,
              status: data.isPublished !== false ? 'published' : 'draft',
            } as CompletedProject);
          });
          loaded.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        }
        setCompletedProjects(loaded);
        localStorage.setItem('abed_completed_projects', JSON.stringify(loaded));
      },
      (error) => {
        console.warn('Firestore completed_projects listener note:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Sync state changes with localStorage as offline fallback
  useEffect(() => {
    localStorage.setItem('abed_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('abed_completed_projects', JSON.stringify(completedProjects));
  }, [completedProjects]);

  useEffect(() => {
    localStorage.setItem('abed_settings', JSON.stringify(siteSettings));
  }, [siteSettings]);

  useEffect(() => {
    localStorage.setItem('abed_success_target', successTarget.toString());
  }, [successTarget]);

  useEffect(() => {
    localStorage.setItem('abed_pending_target', pendingTarget.toString());
  }, [pendingTarget]);

  // Admin lock/unlock controls and Enhanced Security Safeguards
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [isCloudAuthenticated, setIsCloudAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Master Admin Passcode (synchronized with Firestore only when signed in as verified admin)
  const [adminMasterPasscode, setAdminMasterPasscode] = useState<string>(() => {
    return localStorage.getItem('abed_master_passcode') || '';
  });

  // Subscribe to site_settings/admin_auth ONLY when Firebase Auth verifies an authorized admin
  useEffect(() => {
    if (!isCloudAuthenticated || !isUserAdmin()) return;
    const unsub = onSnapshot(doc(db, 'site_settings', 'admin_auth'), (snap) => {
      if (snap.exists() && snap.data().masterPasscode) {
        setAdminMasterPasscode(snap.data().masterPasscode);
        localStorage.setItem('abed_master_passcode', snap.data().masterPasscode);
      }
    }, (err) => console.warn('Admin auth snapshot note:', err));
    return () => unsub();
  }, [isCloudAuthenticated]);

  // Lockout Countdown Timer
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const logoutRef = useRef<() => void>(() => {});

  // 15-Minute Inactivity Auto-Lock for strict security
  useEffect(() => {
    if (!isAdminUnlocked) return;

    let timeoutId: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timeoutId);
      // 15 minutes = 900,000 milliseconds
      timeoutId = setTimeout(() => {
        logoutRef.current();
        showNotification('নিরাপত্তার স্বার্থে ১৫ মিনিট নিষ্ক্রিয় থাকার পর এডমিন প্যানেলটি স্বয়ংক্রিয়ভাবে লক করা হয়েছে।', 'error');
      }, 15 * 60 * 1000);
    };

    const events = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'];
    events.forEach((evt) => window.addEventListener(evt, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [isAdminUnlocked]);

  // Debounced sync for stats changes to Cloud Firestore
  useEffect(() => {
    if (isAdminUnlocked && isUserAdmin()) {
      const timer = setTimeout(() => {
        setDoc(doc(db, 'project_stats', 'current'), {
          successTarget,
          pendingTarget
        }, { merge: true }).catch((err) => console.warn('Sync stats error:', err));
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [successTarget, pendingTarget, isAdminUnlocked]);

  // Firebase Authentication state listener - strictly require active admin login session
  useEffect(() => {
    const isExplicitlyLoggedIn = sessionStorage.getItem('abed_admin_logged_in') === 'true';

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const trustedEmails = ['litona644@gmail.com', 'admin@abedfurniture.com'];
      const userEmail = (user?.email || '').toLowerCase();
      const verified = Boolean(user && trustedEmails.includes(userEmail));
      setIsCloudAuthenticated(verified);

      if (verified && isExplicitlyLoggedIn && user?.email) {
        setIsAdminUnlocked(true);
        setAdminEmail(user.email);
      } else if (!verified && !isExplicitlyLoggedIn) {
        setIsAdminUnlocked(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Admin feedbacks notification state
  const [adminNotification, setAdminNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Show status notification
  const showNotification = (msg: string, type: 'success' | 'error' = 'success') => {
    setAdminNotification({ message: msg, type });
    setTimeout(() => {
      setAdminNotification(null);
    }, 4000);
  };

  // Automatic initial data seeding to Firestore if collections are blank (restricted to verified admin session)
  const seedFirestoreIfEmpty = async () => {
    try {
      if (!auth.currentUser) return;
      const snap = await getDocs(collection(db, 'products'));
      if (snap.empty) {
        for (const prod of PRODUCTS) {
          await setDoc(doc(db, 'products', prod.id), prod);
        }
        await setDoc(doc(db, 'site_settings', 'current'), DEFAULT_SETTINGS);
        await setDoc(doc(db, 'project_stats', 'current'), { successTarget: 800, pendingTarget: 7 });
      }
    } catch (e) {
      console.warn('Initial seeding note:', e);
    }
  };

  // 1-Click Google Sign-In for Verified Administrators
  const handleGoogleAdminSignIn = async () => {
    if (lockoutSeconds > 0) {
      showNotification(`অনেকবার ভুল চেষ্টা করা হয়েছে! অনুগ্রহ করে ${lockoutSeconds} সেকেন্ড অপেক্ষা করুন।`, 'error');
      return;
    }

    const trustedEmails = ['litona644@gmail.com', 'admin@abedfurniture.com'];
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const email = (cred.user?.email || '').toLowerCase();

      if (!trustedEmails.includes(email)) {
        await signOut(auth);
        setIsCloudAuthenticated(false);
        showNotification(`"${email}" অ্যাকাউন্টটির এডমিন অ্যাক্সেসের অনুমতি নেই! অনুমোদিত এডমিন গুগল অ্যাকাউন্ট ব্যবহার করুন।`, 'error');
        return;
      }

      sessionStorage.setItem('abed_admin_logged_in', 'true');
      setIsCloudAuthenticated(true);
      setIsAdminUnlocked(true);
      setAdminEmail(cred.user.email || email);
      setFailedAttempts(0);
      registerAdminSession(cred.user.email || email);
      showNotification('Google অ্যাকাউন্টের মাধ্যমে ফায়ারবেস ক্লাউডে সফলভাবে সাইন-ইন সম্পন্ন হয়েছে!');
      seedFirestoreIfEmpty();
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') return;
      if (err?.code === 'auth/popup-blocked') {
        showNotification('ব্রাউজার পপআপ ব্লক করেছে! অনুগ্রহ করে পপআপ অনুমতি দিন অথবা ইমেইল-পাসওয়ার্ড ব্যবহার করুন।', 'error');
        return;
      }
      if (err?.code === 'auth/unauthorized-domain') {
        showNotification('এই ডোমেইনটি Firebase Auth-এ অনুমোদিত নয়। অনুগ্রহ করে ইমেইল/পাসওয়ার্ড দিয়ে লগইন করুন।', 'error');
        return;
      }
      showNotification(err?.message || 'Google সাইন-ইন ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Secure Admin Login Handler with Rate Limiting & Zero Hardcoded Credentials
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if user is in rate-limit lockout
    if (lockoutSeconds > 0) {
      showNotification(`অনেকবার ভুল চেষ্টা করা হয়েছে! অনুগ্রহ করে ${lockoutSeconds} সেকেন্ড অপেক্ষা করুন।`, 'error');
      return;
    }

    const cleanEmail = adminEmail.trim();
    const cleanPassword = adminPassword.trim();

    if (!cleanPassword) {
      showNotification('অনুগ্রহ করে সঠিক পাসওয়ার্ড বা মাস্টার পাসকোড প্রদান করুন।', 'error');
      return;
    }

    // 1. Firebase Authentication with Admin Credentials
    if (cleanEmail) {
      try {
        await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
        sessionStorage.setItem('abed_admin_logged_in', 'true');
        setIsCloudAuthenticated(true);
        setIsAdminUnlocked(true);
        setFailedAttempts(0);
        registerAdminSession(cleanEmail);
        showNotification('এডমিন হিসেবে সফলভাবে ফায়ারবেসে লগইন হয়েছেন!');
        seedFirestoreIfEmpty();
        return;
      } catch (error: any) {
        // If email sign-in failed, check if passcode matches remote master passcode
        if (adminMasterPasscode && cleanPassword === adminMasterPasscode) {
          sessionStorage.setItem('abed_admin_logged_in', 'true');
          setIsCloudAuthenticated(false);
          setIsAdminUnlocked(true);
          setFailedAttempts(0);
          registerAdminSession(cleanEmail || 'litona644@gmail.com');
          showNotification('মাস্টার পাসকোড যাচাই সফল! ক্লাউড সেভের জন্য Google Sign-In ব্যবহার করুন।');
          return;
        }

        const nextFailures = failedAttempts + 1;
        setFailedAttempts(nextFailures);

        if (nextFailures >= 5) {
          setLockoutSeconds(60);
          setFailedAttempts(0);
          showNotification('নিরাপত্তার কারণে ৫ বার ভুল চেষ্টার পর এডমিন লগইন ৬০ সেকেন্ডের জন্য স্থগিত করা হয়েছে!', 'error');
          return;
        }

        const errMsg = error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found'
          ? `ভুল ইমেইল বা পাসওয়ার্ড! (অবশিষ্ট সুযোগ: ${5 - nextFailures} বার)`
          : (error.message || 'লগইন ব্যর্থ হয়েছে। সঠিক তথ্য দিয়ে আবার চেষ্টা করুন।');
        showNotification(errMsg, 'error');
        return;
      }
    }

    // 2. Direct Master Passcode Verification (when logging in via passcode)
    if (adminMasterPasscode && cleanPassword === adminMasterPasscode) {
      sessionStorage.setItem('abed_admin_logged_in', 'true');
      setIsCloudAuthenticated(false);
      setIsAdminUnlocked(true);
      setFailedAttempts(0);
      registerAdminSession('litona644@gmail.com');
      showNotification('মাস্টার পাসকোড যাচাই সফল! ক্লাউড সেভের জন্য Google Sign-In ব্যবহার করুন।');
      return;
    } else {
      const nextFailures = failedAttempts + 1;
      setFailedAttempts(nextFailures);
      if (nextFailures >= 5) {
        setLockoutSeconds(60);
        setFailedAttempts(0);
        showNotification('নিরাপত্তার কারণে ৫ বার ভুল চেষ্টার পর এডমিন লগইন ৬০ সেকেন্ডের জন্য স্থগিত করা হয়েছে!', 'error');
        return;
      }
      showNotification(`ভুল পাসকোড বা ইমেইল অনুপস্থিত! (অবশিষ্ট সুযোগ: ${5 - nextFailures} বার)`, 'error');
    }
  };

  // Change Admin Master Passcode
  const handleUpdateMasterPasscode = async (newCode: string) => {
    const trimmed = newCode.trim();
    if (trimmed.length < 6) {
      showNotification('নতুন পাসকোড অন্তত ৬ অক্ষরের হতে হবে!', 'error');
      return false;
    }
    try {
      await setDoc(doc(db, 'site_settings', 'admin_auth'), {
        masterPasscode: trimmed,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      setAdminMasterPasscode(trimmed);
      localStorage.setItem('abed_master_passcode', trimmed);
      showNotification('মাস্টার পাসকোড সফলভাবে আপডেট হয়েছে!', 'success');
      return true;
    } catch {
      setAdminMasterPasscode(trimmed);
      localStorage.setItem('abed_master_passcode', trimmed);
      showNotification('মাস্টার পাসকোড লোকালি সংরক্ষণ করা হয়েছে। ক্লাউডে সেভ করতে Google-এ সাইন-ইন করুন।', 'error');
      return false;
    }
  };

  // Admin Logout - completely locks and closes the panel
  const handleAdminLogout = async () => {
    sessionStorage.removeItem('abed_admin_logged_in');
    try {
      await terminateAdminSession();
      await signOut(auth);
    } catch (e) {
      console.error('Sign out error:', e);
    }
    setIsCloudAuthenticated(false);
    setIsAdminUnlocked(false);
    setAdminPassword('');
    setShowPassword(false);
    showNotification('এডমিন প্যানেলটি সুরক্ষিতভাবে লক করে সেশন সাইনআউট সম্পন্ন হয়েছে!');
  };
  logoutRef.current = handleAdminLogout;

  // Save Site Settings to Database
  const handleSaveSiteSettings = async () => {
    try {
      let cloudSaved = false;
      try {
        if (isSupabaseConfigured) {
          await saveSiteSettingsToSupabase(siteSettings);
          cloudSaved = true;
        }
      } catch (sbErr) {
        console.warn('Supabase save site_settings note:', sbErr);
      }

      try {
        await setDoc(doc(db, 'site_settings', 'current'), siteSettings, { merge: true });
        cloudSaved = true;
      } catch (fbErr) {
        console.warn('Firebase save site_settings note:', fbErr);
      }

      if (!cloudSaved && !isUserAdmin()) {
        showNotification('লোকালি সেভ হয়েছে। ক্লাউড ডাটাবেজে সেভ করতে Google বা Email দিয়ে সাইন-ইন করুন।', 'error');
        return;
      }

      showNotification('সেটিংস সফলভাবে ডাটাবেজে সংরক্ষণ ও আপডেট করা হয়েছে!');
    } catch (err) {
      console.error('Error saving site settings:', err);
      showNotification('সেটিংস সংরক্ষণে সমস্যা হয়েছে। অনুগ্রহ করে ইন্টারনেট ও অনুমতি যাচাই করুন।', 'error');
    }
  };

  // Sync stats directly to Supabase Database when adjusted by admin (with Firestore backup)
  const handleUpdateStats = async (newSuccess: number, newPending: number) => {
    setSuccessTarget(newSuccess);
    setPendingTarget(newPending);
    if (isAdminUnlocked) {
      // 1. Sync to Supabase
      try {
        await saveProjectStatsToSupabase(newSuccess, newPending);
      } catch (sbErr) {
        console.warn('Supabase sync stats note:', sbErr);
      }

      // 2. Also sync to Firebase
      try {
        await setDoc(doc(db, 'project_stats', 'current'), {
          successTarget: newSuccess,
          pendingTarget: newPending
        }, { merge: true });
      } catch (fbErr) {
        console.warn('Firestore sync stats note:', fbErr);
      }
    }
  };

  const handleProductCreate = async (newProduct: Product) => {
    try {
      const resolvedMain = getProductMainImage(newProduct);
      const resolvedGallery = getProductGalleryImages(newProduct);

      const normalizedProduct: Product = {
        ...newProduct,
        imgUrl: resolvedMain,
        images: resolvedGallery
      };

      let cloudSaved = false;

      // 1. Save to Supabase Database (if configured)
      try {
        if (isSupabaseConfigured) {
          await saveProductToSupabase(normalizedProduct);
          cloudSaved = true;
        }
      } catch (sbErr) {
        console.warn('Supabase product create note:', sbErr);
      }

      // 2. Save to Firebase Firestore (Primary Database)
      try {
        await ensureAuthSession();
        const payload = {
          ...normalizedProduct,
          imgUrl: resolvedMain,
          image: resolvedMain,
          imageUrl: resolvedMain,
          coverImage: resolvedMain,
          images: resolvedGallery,
          gallery: resolvedGallery
        };
        await setDoc(doc(db, 'products', normalizedProduct.id), payload);
        cloudSaved = true;
      } catch (fbErr) {
        console.warn('Firebase product create note:', fbErr);
      }

      setProducts(prev => [normalizedProduct, ...prev.filter(p => p.id !== normalizedProduct.id)]);
      localStorage.setItem('abed_products', JSON.stringify([normalizedProduct, ...products.filter(p => p.id !== normalizedProduct.id)]));
      if (!cloudSaved && !isUserAdmin()) {
        showNotification('লোকালি যুক্ত হয়েছে। ক্লাউড ডাটাবেজে সেভ করতে Google Sign-In ব্যবহার করুন।', 'error');
      } else {
        showNotification('নতুন পণ্যটি সফলভাবে সংগ্রহশালায় যুক্ত করা হয়েছে!');
      }
    } catch (err) {
      console.error('Error creating product:', err);
      showNotification('পণ্যটি যুক্ত করতে সমস্যা হয়েছে।', 'error');
    }
  };

  const handleProductUpdate = async (updatedProduct: Product) => {
    try {
      const existingProduct = products.find(p => p.id === updatedProduct.id);
      const previousImage = existingProduct ? getProductMainImage(existingProduct) : '';
      const previousGallery = existingProduct ? getProductGalleryImages(existingProduct) : [];

      let resolvedMain = getProductMainImage(updatedProduct);
      if (resolvedMain === DEFAULT_PRODUCT_FALLBACK_IMAGE && previousImage && previousImage !== DEFAULT_PRODUCT_FALLBACK_IMAGE) {
        resolvedMain = previousImage;
      }

      let resolvedGallery = getProductGalleryImages(updatedProduct);
      if (resolvedGallery.length === 1 && resolvedGallery[0] === DEFAULT_PRODUCT_FALLBACK_IMAGE && previousGallery.length > 0) {
        resolvedGallery = previousGallery;
      }

      const normalizedProduct: Product = {
        ...updatedProduct,
        imgUrl: resolvedMain,
        images: resolvedGallery
      };

      let cloudSaved = false;

      // 1. Update in Supabase Database (if configured)
      try {
        if (isSupabaseConfigured) {
          await saveProductToSupabase(normalizedProduct);
          cloudSaved = true;
        }
      } catch (sbErr) {
        console.warn('Supabase product update note:', sbErr);
      }

      // 2. Update in Firebase Firestore (Primary Database)
      try {
        await ensureAuthSession();
        const payload = {
          ...normalizedProduct,
          imgUrl: resolvedMain,
          image: resolvedMain,
          imageUrl: resolvedMain,
          coverImage: resolvedMain,
          images: resolvedGallery,
          gallery: resolvedGallery
        };
        await setDoc(doc(db, 'products', normalizedProduct.id), payload, { merge: true });
        cloudSaved = true;
      } catch (fbErr) {
        console.warn('Firebase product update note:', fbErr);
      }

      setProducts(prev => prev.map(p => p.id === normalizedProduct.id ? normalizedProduct : p));
      localStorage.setItem('abed_products', JSON.stringify(products.map(p => p.id === normalizedProduct.id ? normalizedProduct : p)));
      if (!cloudSaved && !isUserAdmin()) {
        showNotification('লোকালি আপডেট হয়েছে। ক্লাউড ডাটাবেজে সেভ করতে Google Sign-In ব্যবহার করুন।', 'error');
      } else {
        showNotification('পণ্যটির তথ্য সফলভাবে আপডেট করা হয়েছে!');
      }
    } catch (err) {
      console.error('Error updating product:', err);
      showNotification('পণ্য আপডেট করতে সমস্যা হয়েছে।', 'error');
    }
  };

  const handleProductDelete = async (id: string, nameBn: string) => {
    try {
      let cloudDeleted = false;

      // 1. Delete from Supabase Database
      try {
        if (isSupabaseConfigured) {
          await deleteProductFromSupabase(id);
          cloudDeleted = true;
        }
      } catch (sbErr) {
        console.warn('Supabase product delete note:', sbErr);
      }

      // 2. Also delete from Firebase if available
      try {
        await ensureAuthSession();
        await deleteDoc(doc(db, 'products', id));
        cloudDeleted = true;
      } catch (fbErr) {
        console.warn('Firebase product delete note:', fbErr);
      }

      setProducts(prev => prev.filter(p => p.id !== id));
      localStorage.setItem('abed_products', JSON.stringify(products.filter(p => p.id !== id)));
      if (!cloudDeleted && !isUserAdmin()) {
        showNotification(`"${nameBn}" লোকালি সরানো হয়েছে। ক্লাউড ডাটাবেজ থেকে ডিলিট করতে Google Sign-In ব্যবহার করুন।`, 'error');
      } else {
        showNotification(`"${nameBn}" পণ্যটি সফলভাবে ডিলিট করা হয়েছে!`);
      }
    } catch (err) {
      console.error('Error deleting product:', err);
      showNotification(`"${nameBn}" পণ্যটি ডিলিট করতে সমস্যা হয়েছে।`, 'error');
    }
  };

  const resetAllToDefaults = async () => {
    localStorage.removeItem('abed_products');
    localStorage.removeItem('abed_settings');
    localStorage.removeItem('abed_success_target');
    localStorage.removeItem('abed_pending_target');

    let cloudReset = false;
    try {
      for (const prod of PRODUCTS) {
        await setDoc(doc(db, 'products', prod.id), prod);
      }
      await setDoc(doc(db, 'site_settings', 'current'), DEFAULT_SETTINGS);
      await setDoc(doc(db, 'project_stats', 'current'), { successTarget: 800, pendingTarget: 7 });
      cloudReset = true;
    } catch (err) {
      console.warn('Firestore reset note:', err);
    }

    // Reload states
    setProducts(PRODUCTS);
    setSiteSettings(DEFAULT_SETTINGS);
    setSuccessTarget(800);
    setPendingTarget(7);

    showNotification(
      cloudReset
        ? 'সমস্ত ডেটা ডিফল্ট লেভেলে সফলভাবে রিস্টোর করা হয়েছে!'
        : 'লোকাল ডেটা রিস্টোর হয়েছে (ক্লাউড সিঙ্কের জন্য Google Sign-In প্রয়োজন)।'
    );
  };

  // Filter products based on category and search query
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Filter by category (strictly furniture or interior)
    list = list.filter(p => p.category === selectedCategory);

    // Filter by search query if any
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p => 
        p.nameBn.toLowerCase().includes(q) || 
        p.nameEn.toLowerCase().includes(q) ||
        p.descriptionBn.toLowerCase().includes(q) ||
        p.descriptionEn.toLowerCase().includes(q)
      );
    }

    // Sort by price
    if (sortBy === 'low-high') {
      list.sort((a, b) => a.minPrice - b.minPrice);
    } else if (sortBy === 'high-low') {
      list.sort((a, b) => b.minPrice - a.minPrice);
    }

    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  // Scroll Helper
  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const topOffset = element.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({
        top: topOffset,
        behavior: 'smooth'
      });
    }
  };

  // Dedicated View for Admin Dashboard (/admin)
  if (currentView === 'admin') {
    return (
      <AdminDashboardPage
        isAdminUnlocked={isAdminUnlocked}
        isCloudAuthenticated={isCloudAuthenticated}
        onGoogleSignIn={handleGoogleAdminSignIn}
        adminEmail={adminEmail}
        setAdminEmail={setAdminEmail}
        adminPassword={adminPassword}
        setAdminPassword={setAdminPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        handleAdminLogin={handleAdminLogin}
        handleAdminLogout={handleAdminLogout}
        lockoutSeconds={lockoutSeconds}
        failedAttempts={failedAttempts}
        adminNotification={adminNotification}
        setAdminNotification={setAdminNotification}
        isMaintenanceMode={isMaintenanceMode}
        onToggleMaintenance={() => handleToggleMaintenanceMode(!isMaintenanceMode)}
        onScheduleLockdown={handleScheduleLockdown}
        onCancelScheduledLockdown={handleCancelScheduledLockdown}
        products={products}
        onProductCreated={handleProductCreate}
        onProductUpdated={handleProductUpdate}
        onProductDeleted={handleProductDelete}
        completedProjects={completedProjects}
        setCompletedProjects={setCompletedProjects}
        successTarget={successTarget}
        setSuccessTarget={setSuccessTarget}
        pendingTarget={pendingTarget}
        setPendingTarget={setPendingTarget}
        onUpdateStats={handleUpdateStats}
        siteSettings={siteSettings}
        setSiteSettings={setSiteSettings}
        onSaveSiteSettings={handleSaveSiteSettings}
        adminMasterPasscode={adminMasterPasscode}
        onUpdateMasterPasscode={handleUpdateMasterPasscode}
        resetAllToDefaults={resetAllToDefaults}
        onBackToHome={() => navigateTo('home')}
      />
    );
  }

  // Dedicated View for Maintenance / Scheduled Lockdown Mode (active for public visitors)
  const isEffectiveLocked = isLockdownActive(siteSettings) && !isAdminUnlocked;
  if (isEffectiveLocked) {
    return (
      <MaintenancePage
        brandNameLeft={siteSettings.brandNameLeft}
        brandNameRight={siteSettings.brandNameRight}
        phone1={siteSettings.phone1}
        showroomAddress={siteSettings.showroomAddress}
        lockdownEndAt={siteSettings.lockdownEndAt}
        lockdownMode={siteSettings.lockdownMode || 'manual'}
        onGoToAdmin={() => navigateTo('admin')}
        onLockdownExpired={handleLockdownAutoExpire}
      />
    );
  }

  // Dedicated View for Handover Projects with Smooth Slide-in Transition
  if (currentView === 'handover-projects') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -24 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full"
      >
        <HandoverProjectsPage
          projects={completedProjects}
          brandName={`${siteSettings.brandNameLeft} ${siteSettings.brandNameRight}`}
          phone1={siteSettings.phone1}
          pageBadge={siteSettings.handoverPageBadge}
          pageTitle={siteSettings.handoverPageTitle}
          pageDesc={siteSettings.handoverPageDesc}
          onBackToHome={() => navigateTo('home')}
          onOpenAdmin={() => navigateTo('admin')}
        />
      </motion.div>
    );
  }

  // Product Lightbox Modal superseded by dedicated mobile-shaped ProductDetailsPage

  // Dedicated View for Furniture Catalog (/furniture)
  if (currentView === 'furniture') {
    return (
      <div className="min-h-screen bg-[#faf9f4] text-[#2c1d07] font-sans antialiased flex flex-col justify-between selection:bg-[#d4a762] selection:text-[#1a1200]">
        <SiteHeader
          currentRoute="furniture"
          brandNameLeft={siteSettings.brandNameLeft}
          brandNameRight={siteSettings.brandNameRight}
          tagline={siteSettings.tagline}
          phone1={siteSettings.phone1}
          onNavigate={navigateTo}
        />
        <main className="flex-1">
          <FurniturePage
            products={products}
            phone1={siteSettings.phone1}
            pageTitle={siteSettings.furniturePageTitle}
            pageSubtitle={siteSettings.furniturePageSubtitle}
            heroBadge={siteSettings.furniturePageBadge}
            onNavigate={navigateTo}
            onSelectProduct={handleSelectProduct}
          />
        </main>
        <SiteFooter
          brandNameLeft={siteSettings.brandNameLeft}
          brandNameRight={siteSettings.brandNameRight}
          phone1={siteSettings.phone1}
          phone2={siteSettings.phone2}
          showroomAddress={siteSettings.showroomAddress}
          showroomHours={siteSettings.showroomHours}
          onNavigate={navigateTo}
        />
      </div>
    );
  }

  // Dedicated View for Full Product Information (/product)
  if (currentView === 'product') {
    const activeProd = selectedProduct || products[0];
    return (
      <ProductDetailsPage
        product={activeProd}
        phone1={siteSettings.phone1}
        phone2={siteSettings.phone2}
        onNavigate={navigateTo}
        onExit={handleExitProduct}
        onSelectProduct={handleSelectProduct}
      />
    );
  }

  // Dedicated View for Interior Design (/interior-design)
  if (currentView === 'interior-design') {
    return (
      <div className="min-h-screen bg-[#faf9f4] text-[#2c1d07] font-sans antialiased flex flex-col justify-between selection:bg-[#d4a762] selection:text-[#1a1200]">
        <SiteHeader
          currentRoute="interior-design"
          brandNameLeft={siteSettings.brandNameLeft}
          brandNameRight={siteSettings.brandNameRight}
          tagline={siteSettings.tagline}
          phone1={siteSettings.phone1}
          onNavigate={navigateTo}
        />
        <main className="flex-1">
          <InteriorDesignPage
            products={products}
            phone1={siteSettings.phone1}
            pageTitle={siteSettings.interiorPageTitle}
            pageSubtitle={siteSettings.interiorPageSubtitle}
            heroBadge={siteSettings.interiorPageBadge}
            onNavigate={navigateTo}
            onSelectProduct={handleSelectProduct}
          />
        </main>
        <SiteFooter
          brandNameLeft={siteSettings.brandNameLeft}
          brandNameRight={siteSettings.brandNameRight}
          phone1={siteSettings.phone1}
          phone2={siteSettings.phone2}
          showroomAddress={siteSettings.showroomAddress}
          showroomHours={siteSettings.showroomHours}
          onNavigate={navigateTo}
        />
      </div>
    );
  }

  // Dedicated View for Custom Furniture (/custom-furniture)
  if (currentView === 'custom-furniture') {
    return (
      <div className="min-h-screen bg-[#faf9f4] text-[#2c1d07] font-sans antialiased flex flex-col justify-between selection:bg-[#d4a762] selection:text-[#1a1200]">
        <SiteHeader
          currentRoute="custom-furniture"
          brandNameLeft={siteSettings.brandNameLeft}
          brandNameRight={siteSettings.brandNameRight}
          tagline={siteSettings.tagline}
          phone1={siteSettings.phone1}
          onNavigate={navigateTo}
        />
        <main className="flex-1">
          <CustomFurniturePage
            phone1={siteSettings.phone1}
            onNavigate={navigateTo}
          />
        </main>
        <SiteFooter
          brandNameLeft={siteSettings.brandNameLeft}
          brandNameRight={siteSettings.brandNameRight}
          phone1={siteSettings.phone1}
          phone2={siteSettings.phone2}
          showroomAddress={siteSettings.showroomAddress}
          showroomHours={siteSettings.showroomHours}
          onNavigate={navigateTo}
        />
      </div>
    );
  }

  // Dedicated View for About Us (/about)
  if (currentView === 'about') {
    return (
      <div className="min-h-screen bg-[#faf9f4] text-[#2c1d07] font-sans antialiased flex flex-col justify-between selection:bg-[#d4a762] selection:text-[#1a1200]">
        <SiteHeader
          currentRoute="about"
          brandNameLeft={siteSettings.brandNameLeft}
          brandNameRight={siteSettings.brandNameRight}
          tagline={siteSettings.tagline}
          phone1={siteSettings.phone1}
          onNavigate={navigateTo}
        />
        <main className="flex-1">
          <AboutPage
            phone1={siteSettings.phone1}
            showroomAddress={siteSettings.showroomAddress}
            onNavigate={navigateTo}
          />
        </main>
        <SiteFooter
          brandNameLeft={siteSettings.brandNameLeft}
          brandNameRight={siteSettings.brandNameRight}
          phone1={siteSettings.phone1}
          phone2={siteSettings.phone2}
          showroomAddress={siteSettings.showroomAddress}
          showroomHours={siteSettings.showroomHours}
          onNavigate={navigateTo}
        />
      </div>
    );
  }

  // Dedicated View for Contact Us (/contact)
  if (currentView === 'contact') {
    return (
      <div className="min-h-screen bg-[#faf9f4] text-[#2c1d07] font-sans antialiased flex flex-col justify-between selection:bg-[#d4a762] selection:text-[#1a1200]">
        <SiteHeader
          currentRoute="contact"
          brandNameLeft={siteSettings.brandNameLeft}
          brandNameRight={siteSettings.brandNameRight}
          tagline={siteSettings.tagline}
          phone1={siteSettings.phone1}
          onNavigate={navigateTo}
        />
        <main className="flex-1">
          <ContactPage
            phone1={siteSettings.phone1}
            phone2={siteSettings.phone2}
            showroomAddress={siteSettings.showroomAddress}
            showroomHours={siteSettings.showroomHours}
            showroomEmail={siteSettings.showroomEmail}
            pageTitle={siteSettings.contactPageTitle}
            pageSubtitle={siteSettings.contactPageSubtitle}
            heroBadge={siteSettings.contactPageBadge}
            onNavigate={navigateTo}
          />
        </main>
        <SiteFooter
          brandNameLeft={siteSettings.brandNameLeft}
          brandNameRight={siteSettings.brandNameRight}
          phone1={siteSettings.phone1}
          phone2={siteSettings.phone2}
          showroomAddress={siteSettings.showroomAddress}
          showroomHours={siteSettings.showroomHours}
          onNavigate={navigateTo}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbfaf6] text-[#2c1d07] font-sans antialiased selection:bg-[#d4a762] selection:text-[#1a1200]">
      
      {/* Admin Preview Mode Banner (shown when site is under maintenance and admin is viewing live site) */}
      {isMaintenanceMode && isAdminUnlocked && (
        <div className="bg-gradient-to-r from-amber-950 via-[#261709] to-amber-950 text-amber-200 text-xs px-4 py-2 border-b border-amber-500/40 flex items-center justify-between z-50 sticky top-0 font-sans shadow-md">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
            <span className="font-bold">Website Under Maintenance (এডমিন প্রিভিউ মোড)</span>
            <span className="text-amber-300/80 hidden sm:inline">— সাধারণ ভিজিটররা এই মুহূর্তে মেইনটেন্যান্স পেজ দেখছেন।</span>
          </div>
          <button 
            type="button"
            onClick={() => navigateTo('admin')}
            className="bg-gradient-to-r from-[#d4a762] to-[#b88e4f] text-stone-950 font-black px-3.5 py-1 rounded-lg text-[11px] transition-colors cursor-pointer shadow-xs"
          >
            Admin Dashboard
          </button>
        </div>
      )}
      
      {/* HEADER SECTION: Unchanged on Mobile, Full Brand Name + Clean Hamburger Menu on PC/Laptop */}
      <header ref={headerMenuRef} className="bg-gradient-to-r from-[#170f01] via-[#2d1e05] to-[#170f01] text-white sticky top-0 z-40 shadow-xl border-b border-[#d4a762]/25 px-4 md:px-8 py-2 md:py-3 animate-none">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
          
          {/* Logo & Branding - Mobile unchanged; PC/Laptop shows FULL brand name without any dots */}
          <div className="flex items-center gap-2 xs:gap-3 sm:gap-4 md:gap-5 cursor-pointer max-w-[82%] sm:max-w-full md:max-w-none md:shrink-0" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="h-14 xs:h-17 sm:h-20 md:h-24 lg:h-28 w-auto bg-white rounded-xl p-1 shadow-md border-2 border-[#d4a762] hover:scale-105 transition-transform duration-300 shrink-0">
              <img 
                src="https://i.ibb.co.com/S4ZB9S14/ABED-FURNITURE-LOGO.jpg" 
                alt="Abed Furniture & Interior" 
                className="h-full w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col select-none justify-center space-y-1.5 min-w-0 md:min-w-fit md:overflow-visible">
              <h1 id="brand-header" className="text-[13px] xs:text-[16px] sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl tracking-tight uppercase leading-none font-outfit font-black truncate md:overflow-visible md:whitespace-nowrap">
                <span className="font-extrabold text-[#fdbf5e]">{siteSettings.brandNameLeft}</span>{' '}
                <span className="font-bold text-stone-100">{siteSettings.brandNameRight}</span>
              </h1>
              <div className="mt-0.5 self-start leading-none">
                <span className="text-[11px] xs:text-[13px] sm:text-[14.5px] md:text-[16px] lg:text-[18px] text-[#fdbf5e] font-black tracking-wide font-sans leading-none whitespace-nowrap block">
                  {siteSettings.tagline}
                </span>
              </div>
            </div>
          </div>

          {/* Right Action Trigger: Mobile keeps compact icon button; PC/Laptop shows clean Menu Hamburger trigger */}
          <div className="relative flex items-center gap-2 sm:gap-4 shrink-0">
            <button 
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 md:px-4 md:py-2.5 text-white hover:text-[#d4a762] transition-colors cursor-pointer rounded-lg md:rounded-xl bg-white/5 md:bg-white/[0.06] md:hover:bg-white/[0.12] md:border md:border-[#d4a762]/35 flex items-center gap-2"
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-5.5 h-5.5 md:text-[#fdbf5e]" /> : <Menu className="w-5.5 h-5.5 md:text-[#fdbf5e]" />}
              <span className="hidden md:inline font-outfit text-xs font-extrabold uppercase tracking-wider text-[#fdbf5e]">
                {isMobileMenuOpen ? 'Close' : 'Menu'}
              </span>
            </button>

            {/* Desktop Hamburger Dropdown Panel (PC / Laptop Only — Mobile Drawer Below Remains Untouched) */}
            <AnimatePresence>
              {isMobileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="hidden md:flex flex-col gap-1.5 absolute right-0 top-full mt-3 w-80 lg:w-96 bg-[#180e01]/98 backdrop-blur-xl border border-[#d4a762]/35 rounded-2xl p-4 text-white z-50 shadow-2xl"
                >
                  <div className="border-b border-[#d4a762]/20 pb-3 mb-1">
                    <h2 className="text-sm font-black text-[#fdbf5e] tracking-wide font-outfit">
                      {siteSettings.brandNameLeft} {siteSettings.brandNameRight}
                    </h2>
                    <p className="text-[11px] text-stone-300 font-medium mt-0.5">
                      {siteSettings.tagline}
                    </p>
                  </div>

                  <a 
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsMobileMenuOpen(false);
                      if (currentView !== 'home') navigateTo('home');
                      scrollToSection('hero');
                    }} 
                    className="text-left py-2.5 px-3 rounded-xl font-bold text-stone-100 hover:bg-white/[0.06] hover:text-[#fdbf5e] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider cursor-pointer"
                  >
                    <span>HOME</span>
                    <span className="text-[12px] text-[#d4a762] font-bold font-sans">হোমপেজ</span>
                  </a>
                  <a 
                    href="/furniture"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsMobileMenuOpen(false);
                      navigateTo('furniture');
                    }} 
                    className="text-left py-2.5 px-3 rounded-xl font-bold text-stone-100 hover:bg-white/[0.06] hover:text-[#fdbf5e] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider cursor-pointer"
                  >
                    <span>FURNITURE</span>
                    <span className="text-[12px] text-[#d4a762] font-bold font-sans">ফার্নিচার ক্যাটালগ</span>
                  </a>
                  <a 
                    href="/interior-design"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsMobileMenuOpen(false);
                      navigateTo('interior-design');
                    }} 
                    className="text-left py-2.5 px-3 rounded-xl font-bold text-stone-100 hover:bg-white/[0.06] hover:text-[#fdbf5e] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider cursor-pointer"
                  >
                    <span>INTERIOR DESIGN</span>
                    <span className="text-[12px] text-[#d4a762] font-bold font-sans">ইন্টেরিয়র ডিজাইন</span>
                  </a>
                  <a 
                    href="/custom-furniture"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsMobileMenuOpen(false);
                      navigateTo('custom-furniture');
                    }} 
                    className="text-left py-2.5 px-3 rounded-xl font-bold text-stone-100 hover:bg-white/[0.06] hover:text-[#fdbf5e] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider cursor-pointer"
                  >
                    <span>CUSTOM WOODCRAFT</span>
                    <span className="text-[12px] text-[#d4a762] font-bold font-sans">কাস্টম ফার্নিচার</span>
                  </a>
                  <a 
                    href="/handover-projects"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsMobileMenuOpen(false);
                      navigateTo('handover-projects');
                    }} 
                    className="text-left py-2.5 px-3 rounded-xl font-bold text-[#fdbf5e] bg-[#2a1b05]/80 hover:bg-[#3d2708] border border-[#d4a762]/40 flex justify-between items-center transition-colors font-outfit text-xs tracking-wider cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#ffe699] shrink-0" />
                      <span>HANDOVER PROJECTS</span>
                      <span className="bg-[#d4a762] text-[#1a1200] text-[9px] px-1.5 py-0.5 rounded font-mono font-black">TAG</span>
                    </span>
                    <span className="text-[12px] text-[#fdbf5e] font-bold font-sans">হ্যান্ডওভার প্রজেক্ট</span>
                  </a>
                  <a 
                    href="/about"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsMobileMenuOpen(false);
                      navigateTo('about');
                    }} 
                    className="text-left py-2.5 px-3 rounded-xl font-bold text-stone-100 hover:bg-white/[0.06] hover:text-[#fdbf5e] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider cursor-pointer"
                  >
                    <span>ABOUT US</span>
                    <span className="text-[12px] text-[#d4a762] font-bold font-sans">পরিচিতি ও কারিগর</span>
                  </a>
                  <a 
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsMobileMenuOpen(false);
                      navigateTo('contact');
                    }} 
                    className="text-left py-2.5 px-3 rounded-xl font-bold text-stone-100 hover:bg-white/[0.06] hover:text-[#fdbf5e] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider cursor-pointer"
                  >
                    <span>CONTACT</span>
                    <span className="text-[12px] text-[#d4a762] font-bold font-sans">যোগাযোগ ও শোরুম</span>
                  </a>

                  <div className="pt-2 mt-1 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => scrollToSection('products')}
                      className="w-full bg-gradient-to-r from-[#d4a762] to-[#ecbe7b] hover:from-[#ecbe7b] hover:to-[#d4a762] text-[#1a1200] font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all cursor-pointer font-outfit uppercase tracking-wider"
                    >
                      EXPLORE COLLECTION
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </header>

      {/* Mobile Drawer Menu (< md: Unchanged Mobile Experience) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="md:hidden fixed top-[58px] sm:top-[72px] left-0 w-full bg-[#1c1202]/98 border-b border-[#d4a762]/30 text-white z-30 py-5 px-6 flex flex-col gap-3 shadow-2xl"
          >
            {/* Added English Brand Name Header inside the Hamburger Menu */}
            <div className="border-b border-[#d4a762]/20 pb-3 mb-1">
              <h2 className="text-sm font-extrabold text-[#fdbf5e] tracking-wider font-outfit font-black">
                {siteSettings.brandNameLeft} {siteSettings.brandNameRight}
              </h2>
              <p className="text-[10px] text-stone-300 font-medium">
                {siteSettings.tagline}
              </p>
            </div>

            <a 
              href="/"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                if (currentView !== 'home') navigateTo('home');
                scrollToSection('hero');
              }} 
              className="text-left py-2.5 px-2 font-bold text-stone-100 border-b border-white/5 hover:text-[#d4a762] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider"
            >
              <span>HOME</span>
              <span className="text-[12px] text-[#d4a762] font-bold font-sans">হোমপেজ</span>
            </a>
            <a 
              href="/furniture"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                navigateTo('furniture');
              }} 
              className="text-left py-2.5 px-2 font-bold text-stone-100 border-b border-white/5 hover:text-[#d4a762] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider"
            >
              <span>FURNITURE</span>
              <span className="text-[12px] text-[#d4a762] font-bold font-sans">ফার্নিচার ক্যাটালগ</span>
            </a>
            <a 
              href="/interior-design"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                navigateTo('interior-design');
              }} 
              className="text-left py-2.5 px-2 font-bold text-stone-100 border-b border-white/5 hover:text-[#d4a762] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider"
            >
              <span>INTERIOR DESIGN</span>
              <span className="text-[12px] text-[#d4a762] font-bold font-sans">ইন্টেরিয়র ডিজাইন</span>
            </a>
            <a 
              href="/custom-furniture"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                navigateTo('custom-furniture');
              }} 
              className="text-left py-2.5 px-2 font-bold text-stone-100 border-b border-white/5 hover:text-[#d4a762] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider"
            >
              <span>CUSTOM WOODCRAFT</span>
              <span className="text-[12px] text-[#d4a762] font-bold font-sans">কাস্টম ফার্নিচার</span>
            </a>
            <a 
              href="/handover-projects"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                navigateTo('handover-projects');
              }} 
              className="text-left py-2.5 px-2 font-bold text-stone-100 border-b border-white/5 hover:text-[#d4a762] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider"
            >
              <span className="flex items-center gap-1.5">
                <span>HANDOVER PROJECTS</span>
                <span className="bg-[#d4a762]/20 text-[#fdbf5e] border border-[#d4a762]/40 text-[9px] px-1.5 py-0.2 rounded font-mono font-bold">TAG</span>
              </span>
              <span className="text-[12px] text-[#d4a762] font-bold font-sans">হ্যান্ডওভার প্রজেক্ট</span>
            </a>
            <a 
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                navigateTo('about');
              }} 
              className="text-left py-2.5 px-2 font-bold text-stone-100 border-b border-white/5 hover:text-[#d4a762] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider"
            >
              <span>ABOUT US</span>
              <span className="text-[12px] text-[#d4a762] font-bold font-sans">পরিচিতি ও কারিগর</span>
            </a>
            <a 
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                navigateTo('contact');
              }} 
              className="text-left py-2.5 px-2 font-bold text-stone-100 hover:text-[#d4a762] flex justify-between items-center transition-colors font-outfit text-xs tracking-wider"
            >
              <span>CONTACT</span>
              <span className="text-[12px] text-[#d4a762] font-bold font-sans">যোগাযোগ ও শোরুম</span>
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Offer & Announcement Banner (Top Bar - Controlled from Admin Panel - Non-permanent) */}
      <HomepageOfferBanner 
        settings={siteSettings}
        phone1={siteSettings.phone1}
        onNavigateToProducts={() => scrollToSection('products')}
        onNavigateToContact={() => scrollToSection('contact')}
        mode="bar"
      />

      {/* Dynamic Homepage Notice Box (Top Bar Position) */}
      <HomepageNoticeBox settings={siteSettings} position="top_bar" />

      {/* 1. HOMEPAGE HERO SECTION with a beautiful color gradient overlapping high-end wood texture pattern */}
      <section id="hero" className="relative text-white min-h-[550px] md:min-h-[620px] flex flex-col justify-center items-center py-24 px-4 text-center overflow-hidden">
        {/* Background Image Panel */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transform scale-105"
          style={{ 
            backgroundImage: `linear-gradient(to bottom, rgba(23, 14, 2, 0.97) 15%, rgba(61, 39, 11, 0.82) 55%, rgba(20, 12, 1, 0.99) 95%), url('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80')` 
          }}
        />
        
        {/* Glowing flares for background depth */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 -translate-x-1/2 w-[350px] md:w-[600px] h-[350px] md:h-[600px] bg-[#d4a762]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[250px] h-[250px] bg-[#a3793e]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto z-10 px-4 flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ 
              opacity: 1, 
              scale: [1, 1.03, 1],
              boxShadow: [
                "0 10px 15px -3px rgba(212,167,98,0.15), inset 0 0 0px rgba(212,167,98,0)", 
                "0 15px 25px -3px rgba(212,167,98,0.35), inset 0 0 10px rgba(212,167,98,0.2)", 
                "0 10px 15px -3px rgba(212,167,98,0.15), inset 0 0 0px rgba(212,167,98,0)"
              ]
            }}
            transition={{ 
              scale: {
                repeat: Infinity,
                duration: 3,
                ease: "easeInOut"
              },
              boxShadow: {
                repeat: Infinity,
                duration: 3,
                ease: "easeInOut"
              },
              duration: 0.6 
            }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#d4a762]/30 to-[#b07e35]/30 text-[#fdbf5e] px-5 py-2 rounded-full text-xs md:text-sm font-black border border-[#d4a762]/45 mb-8 backdrop-blur-md shadow-lg"
          >
            <span className="w-2.5 h-2.5 rounded-full animate-neon-dot mr-1 shrink-0" />
            <span className="tracking-widest uppercase font-outfit text-xs leading-none">{siteSettings.heroBadge}</span>
          </motion.div>

          {/* Large shining golden gradient Bengali text */}
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-tight"
          >
            <span className="bg-gradient-to-r from-[#fffbf4] via-[#fbdca7] to-[#e4c391] bg-clip-text text-transparent block">
              {siteSettings.heroTitleBn1}
            </span>
            <span className="bg-gradient-to-r from-[#e3b26c] via-[#ffdcae] to-[#ecbe7b] bg-clip-text text-transparent block mt-1">
              {siteSettings.heroTitleBn2}
            </span>
          </motion.h2>

          {/* Secondary beautiful Bengali description text */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base md:text-xl max-w-3xl text-stone-200 mb-12 leading-relaxed font-light font-sans"
          >
            {siteSettings.heroDescBn}
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-5.5 justify-center items-center w-full sm:w-auto mt-4 px-4"
          >
            <button 
              onClick={() => scrollToSection('products')}
              className="w-full sm:w-auto bg-gradient-to-r from-[#d4a762] to-[#fdbf5e] hover:from-[#fdbf5e] hover:to-[#d4a762] text-[#1a1200] font-black text-sm md:text-base px-9 py-4 rounded-full tracking-wider uppercase shadow-xl hover:shadow-[#d4a762]/35 hover:-translate-y-1 transition-all duration-300 cursor-pointer font-sans flex items-center justify-center gap-2"
            >
              <span className="font-extrabold">আমাদের পণ্যসমূহ</span>
              <ArrowRight className="w-4.5 h-4.5 text-[#1a1200]" />
            </button>

            <button 
              onClick={() => scrollToSection('contact')}
              className="w-full sm:w-auto bg-[#faf9f4]/10 hover:bg-[#faf9f4]/20 text-[#fffaf0] font-bold text-sm md:text-base px-9 py-4 rounded-full border border-white/20 hover:border-[#d4a762] backdrop-blur-xs transition-all duration-300 transform hover:-translate-y-1 cursor-pointer font-sans flex items-center justify-center gap-2"
            >
              <span>সম্পূর্ণ ঠিকানা ও তথ্য</span>
              <MapPin className="w-4 h-4 text-[#d4a762]" />
            </button>
          </motion.div>

          {/* Dynamic Homepage Notice Box (Hero Spotlight Position) */}
          <HomepageNoticeBox settings={siteSettings} position="hero_spotlight" />
        </div>

        {/* Bottom specifications ribbon */}
        <div className="absolute bottom-0 w-full bg-[#140c01]/95 py-4.5 text-[#e0cfb8] text-[11px] md:text-sm font-semibold select-none border-t border-[#d4a762]/15 hidden sm:block">
          <div className="max-w-7xl mx-auto flex justify-around items-center px-4">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#d4a762]" /> 
              সারা দেশে সুরক্ষিত হোম ডেলিভারি
            </span>
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#d4a762]" /> 
              ফ্রি হোম ও প্রজেক্ট মেজারমেন্ট সেবা
            </span>
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#d4a762]" /> 
              লাইফটাইম উড অ্যান্ড পলিশ গ্যারান্টি
            </span>
          </div>
        </div>
      </section>

      {/* Dynamic Offer & Advertisement Spotlight Card (Controlled from Admin Panel - Non-permanent) */}
      <HomepageOfferBanner 
        settings={siteSettings}
        phone1={siteSettings.phone1}
        onNavigateToProducts={() => scrollToSection('products')}
        onNavigateToContact={() => scrollToSection('contact')}
        mode="card"
      />

      {/* Dynamic Homepage Notice Box (Above Products Position) */}
      <HomepageNoticeBox settings={siteSettings} position="above_products" />

      {/* 2. PRODUCT OPTION PAGE: Only two buttons "Furniture" and "Interior", zero unfortunate text */}
      <motion.section 
        id="products" 
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="py-20 bg-white px-4 md:px-8 border-b border-gray-100"
      >
        <div className="max-w-7xl mx-auto">
          
          {/* Header without unfortunate text or messy titles */}
          <div className="text-center max-w-lg mx-auto mb-10">
            <h2 className="text-[32px] md:text-5xl font-black tracking-tight text-[#2c1d07] font-serif uppercase">
              Furniture & Interior
            </h2>
            <div className="w-16 h-1 bg-[#d4a762] mx-auto rounded-full mt-3.5" />
          </div>

          {/* Strictly Only Two Category Tabs in English without Emojis or Bengali */}
          <div className="flex gap-4 mb-14 justify-center">
            <button
              onClick={() => {
                setSelectedCategory('furniture');
                setSearchQuery('');
                setShowAllProducts(false);
              }}
              className={`px-10 py-4 rounded-full text-sm md:text-base font-extrabold tracking-wider uppercase transition-all duration-300 cursor-pointer border shadow-2xs ${
                selectedCategory === 'furniture'
                  ? 'bg-gradient-to-r from-[#170f01] to-[#3a2503] text-white border-[#d4a762]/20 scale-105 shadow-md'
                  : 'bg-[#faf9f4] hover:bg-[#d4a762]/10 text-[#2c1d07] border-gray-100'
              }`}
            >
              Furniture
            </button>
            <button
              onClick={() => {
                setSelectedCategory('interior');
                setSearchQuery('');
                setShowAllProducts(false);
              }}
              className={`px-10 py-4 rounded-full text-sm md:text-base font-extrabold tracking-wider uppercase transition-all duration-300 cursor-pointer border shadow-2xs ${
                selectedCategory === 'interior'
                  ? 'bg-gradient-to-r from-[#170f01] to-[#3a2503] text-white border-[#d4a762]/20 scale-105 shadow-md'
                  : 'bg-[#faf9f4] hover:bg-[#d4a762]/10 text-[#2c1d07] border-gray-100'
              }`}
            >
              Interior
            </button>
          </div>

          {/* Grid Layout of products */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.slice(0, showAllProducts ? undefined : 6).map((product) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                key={product.id}
                className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group h-full relative"
              >
                {/* Category Overlay */}
                <span className="absolute top-4 left-4 bg-gradient-to-r from-[#170f01] to-[#d4a762]/90 backdrop-blur-md text-white text-[10px] uppercase font-bold py-1 px-3 rounded-full z-15 shadow-md tracking-wider">
                  {product.category === 'furniture' ? 'Solid Wood Furniture' : 'Premium Interior'}
                </span>

                {/* Red Gradient Trending Tag with Fire Animation */}
                {product.isTrending && (
                  <div className="absolute top-4 right-4 z-20 select-none scale-95 pointer-events-none">
                    <div className="relative animate-pulse">
                      {/* Burning flame neon backdrop glow */}
                      <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 opacity-80 blur-[6px]" />
                      
                      {/* Main golden border red-gradient text container */}
                      <div className="relative flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-red-600 via-red-500 to-orange-500 text-white text-[9px] font-black tracking-widest uppercase border border-amber-400">
                        <Flame className="w-3 h-3 text-yellow-300 animate-bounce" />
                        <span>TRENDING</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Cover Image - Beautifully adjusted to card */}
                <div 
                  onClick={() => handleSelectProduct(product)}
                  className="aspect-[4/3] w-full overflow-hidden bg-stone-100 relative cursor-pointer"
                >
                  <img
                    src={getProductMainImage(product)}
                    alt={product.nameEn}
                    onError={(e) => handleProductImageError(e)}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    style={{ 
                      imageRendering: '-webkit-optimize-contrast',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'translateZ(0)'
                    }}
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-[#1a1200]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-white text-xs text-[#1a1200] font-extrabold px-4 py-2.5 rounded-full flex items-center gap-1.5 shadow-md transform scale-90 group-hover:scale-100 transition-transform duration-300">
                      <Flame className="w-4 h-4 text-red-500" />
                      সম্পূর্ণ তথ্য দেখুন
                    </span>
                  </div>
                </div>

                {/* Text specs context */}
                <div className="p-5 flex-1 flex flex-col">
                  {/* English Name (Simple English Name) */}
                  <h4 
                    onClick={() => handleSelectProduct(product)}
                    className="font-bold text-base text-[#2c1d07] group-hover:text-[#d4a762] transition-colors line-clamp-1 cursor-pointer font-sans"
                  >
                    {product.nameEn}
                  </h4>

                  {/* Bengali Name (Bold easily readable) */}
                  <p className="text-sm font-black text-[#b07e35] mt-1.5 line-clamp-1">
                    {product.nameBn}
                  </p>
                  
                  <p className="text-[10px] text-[#d4a762] mt-1.5 font-extrabold uppercase tracking-widest">{product.category === 'furniture' ? 'Abed Teak Collection' : 'Liton Projects'}</p>
                  
                  {/* Bengali Description (Easy reading - Cool font & larger weight per user request) */}
                  <p className="text-[13.5px] text-stone-600 line-clamp-3 mt-3 flex-1 leading-relaxed font-semibold font-sans">
                    {product.descriptionBn}
                  </p>

                  {/* Bengali Specifications */}
                  <div className="my-4 bg-[#faf9f4] rounded-xl p-3 border border-gray-100/90 text-xs text-stone-700 space-y-1.5 font-bold">
                    {product.specsBn.slice(0, 2).map((spec, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#d4a762] shrink-0" />
                        <span className="truncate font-extrabold">{spec}</span>
                      </div>
                    ))}
                  </div>

                  {/* Pricing footer in BDT & Details button */}
                  <div className="mt-auto pt-4 border-t border-gray-100/80 flex items-center justify-between">
                    <div>
                      <p className="text-[9.5px] text-stone-400 uppercase font-black tracking-wider">আনুমানিক বাজেট (Budget)</p>
                      <p className="text-[14px] font-mono font-black text-[#b07e35] tracking-tight">{product.priceRangeEn}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectProduct(product)}
                      className="bg-[#faf9f4] hover:bg-[#d4a762] text-stone-700 hover:text-[#1a1200] px-3.5 py-2 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer border border-gray-100/40"
                    >
                      বিস্তারিত তথ্য
                    </button>
                  </div>

                </div>
              </motion.div>
            ))}
          </div>

          {!showAllProducts && filteredProducts.length > 6 && (
            <div className="mt-12 text-center animate-fade-in">
              <button
                type="button"
                onClick={() => setShowAllProducts(true)}
                className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#170f01] to-[#3d270b] hover:from-[#d4a762] hover:to-[#b07e35] text-[#fdbf5e] hover:text-white px-9 py-4 rounded-full text-xs md:text-sm font-black uppercase tracking-widest transition-all duration-300 cursor-pointer shadow-lg border border-[#d4a762]/35 active:scale-95 group hover:shadow-xl"
              >
                <span>আরও পণ্য দেখুন (See More Products)</span>
                <ChevronDown className="w-4 h-4 text-[#fdbf5e] group-hover:text-white transition-colors shrink-0 animate-bounce" />
              </button>
            </div>
          )}

          {filteredProducts.length === 0 && (
            <div className="text-center py-20 text-stone-400">
              <p className="text-lg font-bold">No products or interiors found under this selection.</p>
              <button 
                onClick={() => { setSearchQuery(''); }}
                className="mt-3 text-[#d4a762] hover:underline font-bold text-sm cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}

        </div>
      </motion.section>

      {/* 3. OUR PROJECTS PROGRESS GRAPH SECTION */}
      <ProjectStatsChart successTarget={successTarget} pendingTarget={pendingTarget} />

      {/* Dynamic Homepage Notice Box (Above Handover Projects Position) */}
      <HomepageNoticeBox settings={siteSettings} position="above_handover" />

      {/* 3.5. HANDOVER PROJECTS SECTION (Lower the pie chart, Upper the team information) */}
      <CompletedProjectsSection 
        projects={completedProjects}
        brandName={`${siteSettings.brandNameLeft} ${siteSettings.brandNameRight}`}
        phone1={siteSettings.phone1}
        onOpenFullPage={() => navigateTo('handover-projects')}
      />

      {/* Dynamic Homepage Notice Box (Above Team Information Position) */}
      <HomepageNoticeBox settings={siteSettings} position="above_team" />

      {/* 4. TEAM INFORMATION PAGE */}
      <motion.section 
        id="designer" 
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="py-20 bg-[#faf9f4] px-4 md:px-8 border-b border-gray-100"
      >
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-bold text-[#d4a762] uppercase tracking-wider font-outfit">Team Information</span>
            <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#2c1d07] mt-1 mb-3 font-serif uppercase">
              Team Information
            </h3>
            <div className="w-16 h-1 bg-[#d4a762] mx-auto rounded-full" />
          </div>

          <div className="bg-white rounded-3xl overflow-hidden shadow-lg border border-[#d4a762]/15 flex flex-col lg:flex-row items-stretch">
            
            {/* Left Column - Upgraded 4K quality profile photo with thick golden neon looping border and real gloss sweep */}
            <div className="lg:w-2/5 p-4 bg-gradient-to-br from-[#1c1202] to-[#2a1b05] flex items-center justify-center">
              <div className="relative h-full w-full rounded-3xl overflow-hidden border-[4px] border-[#d4a762] animate-golden-glow shimmer-active shadow-[0_0_35px_rgba(212,167,98,0.5)]">
                <img
                  src="https://i.ibb.co.com/QFnMvZ2z/Liton-pic.jpg"
                  alt="Chief Designer Liton Ali"
                  className="w-full h-full object-cover min-h-[420px] max-h-[520px] transition-transform duration-700 hover:scale-105 contrast-[1.08] saturate-[1.05] filter drop-shadow-xl"
                  style={{ imageRendering: 'auto' }}
                  referrerPolicy="no-referrer"
                />
                
                {/* Luxury Double Golden Experience Stamp Badge - Aligned with elite styling */}
                <div className="absolute top-4 right-4 bg-gradient-to-br from-[#ffe082] via-[#b38728] to-[#fcf6ba] text-[#1a1200] py-2.5 px-4 rounded-xl text-[10px] font-black font-outfit uppercase tracking-widest shadow-2xl flex items-center gap-2 border-2 border-[#fffdec] animate-bounce" style={{ animationDuration: '4.5s' }}>
                  <Award className="w-5 h-5 text-[#1a1200] shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black leading-none text-[#1a1200]/80">15+ Years</span>
                    <span className="text-[10px] font-black leading-none tracking-tight">Golden Guild</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Premium short bio details */}
            <div className="lg:w-3/5 p-6 md:p-10 flex flex-col justify-center">
              <span className="text-xs font-black text-[#d4a762] tracking-widest uppercase mb-1 font-outfit">
                {siteSettings.designerTitle}
              </span>
              <h4 className="text-2xl md:text-4xl font-black text-[#2c1d07] md:mb-3 font-outfit uppercase">
                {siteSettings.designerName}
              </h4>
              
              <div className="h-1 w-16 bg-[#d4a762] mb-6 rounded-full" />

              <div className="space-y-4 text-sm md:text-base text-stone-700 leading-relaxed font-sans">
                <p>
                  {siteSettings.designerDesc1}
                </p>
                <p>
                  {siteSettings.designerDesc2}
                </p>
              </div>

              {/* Specific achievement boxes */}
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100 font-sans">
                  <p className="text-[#d4a762] text-xs font-bold uppercase tracking-wide">শিল্প অভিজ্ঞতা (Skills & Crafts)</p>
                  <p className="text-base font-black text-[#2c1d07] mt-1">{siteSettings.designerExpText}</p>
                </div>
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100 font-sans">
                  <p className="text-[#d4a762] text-xs font-bold uppercase tracking-wide">দুবাই প্রজেক্ট (Dubai Projects)</p>
                  <p className="text-base font-black text-[#2c1d07] mt-1">{siteSettings.designerDubaiText}</p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </motion.section>

      {/* Dynamic Homepage Notice Box (Above Footer / Contact Position) */}
      <HomepageNoticeBox settings={siteSettings} position="above_footer" />

      {/* FACEBOOK & WHATSAPP SOCIAL CONNECT: Two Gorgeous Interactive Banners in a Grid layout */}
      <section id="contact" className="py-12 bg-[#faf9f4] px-4 md:px-8 border-b border-gray-100 font-sans">
        <motion.div 
          className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8"
          initial={{ opacity: 0, scale: 0.98, y: 15 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          
          {/* FACEBOOK PAGE JOIN BOX */}
          <motion.a
            href="https://www.facebook.com/share/16qF4GEczg/"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.01 }}
            className="block rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#1877f2] via-[#2a6fd1] to-[#0d3b8c] text-white shadow-xl relative overflow-hidden group cursor-pointer border border-[#d4a762]/20 flex flex-col justify-between"
          >
            {/* Ambient visual shine or blur backing */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -z-5 pointer-events-none group-hover:bg-white/15 transition-all" />
            
            <div className="flex flex-col gap-5 relative z-10 h-full justify-between">
              {/* Left text message */}
              <div className="text-left">
                <span className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs sm:text-sm font-black tracking-widest uppercase px-3.5 py-1.5 rounded-full mb-3 border border-white/20">
                  <span className="w-2 h-2 bg-green-400 rounded-full" />
                  ফেসবুক কানেক্ট (Facebook Page)
                </span>
                
                <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight tracking-tight mt-1">
                  ফেসবুকে আমাদের সাথে যুক্ত হোন!
                </h3>
                
                <p className="text-[#fffdec] text-sm sm:text-base md:text-[17px] leading-relaxed mt-4 font-bold">
                  ক্লিক করে সরাসরি ফেসবুকে যুক্ত হয়ে যান
                </p>
              </div>

              {/* Action Indicator Button */}
              <div className="shrink-0 self-start mt-2">
                <div className="bg-white text-[#1877f2] font-black text-xs sm:text-sm md:text-base px-6 py-3.5 rounded-2xl shadow-lg flex items-center justify-center gap-2 border border-[#d4a762]/10 transition-transform duration-300 font-sans">
                  <span>ফেসবুক পেজ ভিজিট করুন</span>
                  <ArrowUpRight className="w-4 h-4 text-[#1877f2]" />
                </div>
              </div>
            </div>
          </motion.a>

          {/* WHATSAPP BANNER CONTACT BOX */}
          <motion.a
            href="https://wa.me/8801816234157"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.01 }}
            className="block rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#075e54] via-[#128c7e] to-[#25d366] text-white shadow-xl relative overflow-hidden group cursor-pointer border border-[#d4a762]/20 flex flex-col justify-between"
          >
            {/* Ambient visual shine or blur backing */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -z-5 pointer-events-none group-hover:bg-white/15 transition-all" />
            
            <div className="flex flex-col gap-5 relative z-10 h-full justify-between">
              {/* Left text message */}
              <div className="text-left">
                <span className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs sm:text-sm font-black tracking-widest uppercase px-3.5 py-1.5 rounded-full mb-3 border border-white/20">
                  <span className="w-2 h-2 bg-green-400 rounded-full" />
                  সরাসরি যোগাযোগ (Direct Chat)
                </span>
                
                <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight tracking-tight mt-1">
                  হোয়াটসঅ্যাপে সরাসরি চ্যাট করুন!
                </h3>
                
                <p className="text-[#fffdec] text-sm sm:text-base md:text-[17px] leading-relaxed mt-4 font-bold">
                  এক ক্লিকে যোগাযোগ করুন আমাদের সাথে
                </p>
              </div>

              {/* Action Indicator Button */}
              <div className="shrink-0 self-start mt-2">
                <div className="bg-white text-[#075e54] font-black text-xs sm:text-sm md:text-base px-6 py-3.5 rounded-2xl shadow-lg flex items-center justify-center gap-2 border border-[#d4a762]/10 transition-transform duration-300 font-sans">
                  <span>হোয়াটসঅ্যাপ মেসেজ পাঠান</span>
                  <ArrowUpRight className="w-4 h-4 text-[#075e54]" />
                </div>
              </div>
            </div>
          </motion.a>
        </motion.div>
      </section>
      {/* ADMIN CONTROL PANEL SECTION SERVED ON DEDICATED /admin ROUTE */}


      {/* FOOTER SECTION: Minimal display with address details & quick links */}
      <footer id="footer" className="bg-gradient-to-b from-[#1c1202] to-[#100a01] text-[#fffdfa] py-12 px-4 md:px-8 border-t border-[#d4a762]/20 text-left">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 pb-8 border-b border-white/5">
          
          <div>
            <h4 className="text-lg font-bold text-[#d4a762] mb-4">{siteSettings.brandNameLeft} {siteSettings.brandNameRight}</h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              গুণগত মানের মহিমান্বিত মেহগনি ও সেগুন কাঠের রাজকীয় ফার্ণিচার এবং অসাধারণ হোম ইন্টেরিয়র ডিজাইনের জন্য বাংলাদেশের একটি বিশ্বস্ত নাম।
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">শোরুমের ঠিকানা এবং সময়</h4>
            <div className="space-y-2 text-xs text-stone-400">
              <p className="flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#d4a762] shrink-0 mt-0.5" />
                <span>{siteSettings.showroomAddress}</span>
              </p>
              <p className="flex items-start gap-1">
                <Clock className="w-3.5 h-3.5 text-[#d4a762] shrink-0 mt-0.5" />
                <span>{siteSettings.showroomHours}</span>
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">যোগাযোগ নম্বরসমূহ</h4>
            <div className="space-y-1.5 text-xs text-[#d4a762] font-semibold">
              <p className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                <span className="text-stone-300">{siteSettings.phone1}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                <span className="text-stone-300">{siteSettings.phone2}</span>
              </p>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-xs text-stone-400 text-center sm:text-left gap-4 font-sans">
          <p>© ২০২৬ {siteSettings.brandNameLeft} {siteSettings.brandNameRight} | সর্বস্বত্ব সংরক্ষিত</p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <a href="/" onClick={(e) => { e.preventDefault(); scrollToSection('hero'); }} className="hover:text-white transition-colors cursor-pointer font-semibold">Home</a>
            <a href="/furniture" onClick={(e) => { e.preventDefault(); navigateTo('furniture'); }} className="hover:text-[#fdbf5e] transition-colors cursor-pointer font-semibold">Furniture</a>
            <a href="/interior-design" onClick={(e) => { e.preventDefault(); navigateTo('interior-design'); }} className="hover:text-[#fdbf5e] transition-colors cursor-pointer font-semibold">Interior Design</a>
            <a href="/custom-furniture" onClick={(e) => { e.preventDefault(); navigateTo('custom-furniture'); }} className="hover:text-[#fdbf5e] transition-colors cursor-pointer font-semibold">Custom Furniture</a>
            <a href="/handover-projects" onClick={(e) => { e.preventDefault(); navigateTo('handover-projects'); }} className="hover:text-[#fdbf5e] transition-colors cursor-pointer font-semibold">Handover Projects</a>
            <a href="/about" onClick={(e) => { e.preventDefault(); navigateTo('about'); }} className="hover:text-[#fdbf5e] transition-colors cursor-pointer font-semibold">About Us</a>
            <a href="/contact" onClick={(e) => { e.preventDefault(); navigateTo('contact'); }} className="hover:text-[#fdbf5e] transition-colors cursor-pointer font-semibold">Contact</a>
            <a 
              href="/admin" 
              onClick={(e) => { e.preventDefault(); navigateTo('admin'); }} 
              className="hover:text-[#fdbf5e] transition-colors cursor-pointer font-semibold"
            >
              Admin Console
            </a>
          </div>
        </div>
      </footer>

      {/* Dynamic Homepage Notice Box (Floating Bottom Toast Position) */}
      <HomepageNoticeBox settings={siteSettings} position="floating_bottom" />

    </div>
  );
}
