import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Timer,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  X,
  Package,
  FolderCheck,
  BarChart,
  Settings,
  ArrowLeft,
  RefreshCw,
  Activity,
  Power,
  Layers,
  Save,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Megaphone,
  Bell,
  Palette,
  Menu,
  LayoutDashboard,
  Sparkles,
  Plus,
  Minus,
  Check
} from 'lucide-react';
import { Product, CompletedProject } from '../types';
import AdminProductManager from './AdminProductManager';
import { AdminProjectManager } from './AdminProjectManager';
import VisitorAnalyticsDashboard from './VisitorAnalyticsDashboard';
import { AdminOfferBannerManager } from './AdminOfferBannerManager';
import { AdminNoticeManager } from './AdminNoticeManager';
import { AdminThemeColorManager } from './AdminThemeColorManager';
import { AdminAccessSecurityDashboard } from './AdminAccessSecurityDashboard';
import { AdminScheduledLockdownControls } from './AdminScheduledLockdownControls';

interface AdminDashboardPageProps {
  isAdminUnlocked: boolean;
  isCloudAuthenticated?: boolean;
  onGoogleSignIn?: () => Promise<void> | void;
  adminEmail: string;
  setAdminEmail: (v: string) => void;
  adminPassword: string;
  setAdminPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  handleAdminLogin: (e: React.FormEvent) => void;
  handleAdminLogout: () => void;
  lockoutSeconds: number;
  failedAttempts: number;
  adminNotification: { message: string; type: 'success' | 'error' } | null;
  setAdminNotification: (v: { message: string; type: 'success' | 'error' } | null) => void;
  isMaintenanceMode: boolean;
  onToggleMaintenance: () => void;
  onScheduleLockdown?: (durationValue: string) => Promise<void>;
  onCancelScheduledLockdown?: () => Promise<void>;
  products: Product[];
  onProductCreated: (p: Product) => Promise<void>;
  onProductUpdated: (p: Product) => Promise<void>;
  onProductDeleted: (id: string, name: string) => Promise<void>;
  completedProjects: CompletedProject[];
  setCompletedProjects: React.Dispatch<React.SetStateAction<CompletedProject[]>>;
  successTarget: number;
  setSuccessTarget: (v: number) => void;
  pendingTarget: number;
  setPendingTarget: (v: number) => void;
  onUpdateStats: (s: number, p: number) => void;
  siteSettings: any;
  setSiteSettings: React.Dispatch<React.SetStateAction<any>>;
  onSaveSiteSettings: () => void;
  adminMasterPasscode: string;
  onUpdateMasterPasscode: (code: string) => Promise<boolean>;
  resetAllToDefaults: () => void;
  onBackToHome: () => void;
}

type AdminTab =
  | 'overview'
  | 'site_info'
  | 'products'
  | 'projects'
  | 'stats'
  | 'colors'
  | 'notice'
  | 'offers'
  | 'analytics'
  | 'maintenance'
  | 'security';

const SETUP_STEPS = [
  { id: 1, short: 'ব্র্যান্ডিং ও ঠিকানা', title: 'ধাপ ১: মূল ব্র্যান্ডিং, স্লোগান ও শোরুম তথ্য', desc: 'কোম্পানির নাম, হটলাইন নম্বর, ইমেইল এবং শোরুমের ঠিকানা ও সময় নির্ধারণ করুন।' },
  { id: 2, short: 'হিরো ব্যানার', title: 'ধাপ ২: হোমপেজ হিরো ব্যানার ও বাটন', desc: 'ওয়েবসাইটের শুরুতে থাকা মূল হেডলাইন, বিবরণ এবং WhatsApp বাটনের লেখা পরিবর্তন করুন।' },
  { id: 3, short: 'নকশাবিদ বায়ো', title: 'ধাপ ৩: প্রধান কারিগর ও নকশাবিদ পরিচিতি', desc: 'প্রধান ডিজাইনারের নাম, পদবি, দুবাই অভিজ্ঞতা ও সংক্ষিপ্ত জীবনী আপডেট করুন।' },
  { id: 4, short: 'ক্যাটালগ ও হ্যান্ডওভার', title: 'ধাপ ৪: প্রোডাক্টস ও হ্যান্ডওভার সেকশন টেক্সট', desc: 'হোমপেজের ফার্নিচার ক্যাটালগ এবং হ্যান্ডওভার প্রজেক্ট অংশের শিরোনাম সাজান।' },
  { id: 5, short: 'পেজ ও ফুটার', title: 'ধাপ ৫: সাব-পেজ শিরোনাম ও ফুটার তথ্য', desc: 'ফার্নিচার, ইন্টেরিয়র, কাস্টম, পরিচিতি, যোগাযোগ পেজ ও ফুটারের লেখা পরিবর্তন করুন।' },
  { id: 6, short: 'SEO ও কুইক অফার', title: 'ধাপ ৬: গুগল SEO ও হোমপেজ অফার টেক্সট', desc: 'সার্চ ইঞ্জিন মেটাডাটা এবং ব্যাকগ্রাউন্ড-ছাড়া হোমপেজ অফার টেক্সট কনফিগার করুন।' }
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  isAdminUnlocked,
  isCloudAuthenticated = false,
  onGoogleSignIn,
  adminEmail,
  setAdminEmail,
  adminPassword,
  setAdminPassword,
  showPassword,
  setShowPassword,
  handleAdminLogin,
  handleAdminLogout,
  lockoutSeconds,
  failedAttempts,
  adminNotification,
  setAdminNotification,
  isMaintenanceMode,
  onToggleMaintenance,
  onScheduleLockdown,
  onCancelScheduledLockdown,
  products,
  onProductCreated,
  onProductUpdated,
  onProductDeleted,
  completedProjects,
  setCompletedProjects,
  successTarget,
  setSuccessTarget,
  pendingTarget,
  setPendingTarget,
  onUpdateStats,
  siteSettings,
  setSiteSettings,
  onSaveSiteSettings,
  adminMasterPasscode,
  onUpdateMasterPasscode,
  resetAllToDefaults,
  onBackToHome
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [setupStep, setSetupStep] = useState<number>(1);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleLoginClick = async () => {
    if (!onGoogleSignIn) return;
    setIsGoogleLoading(true);
    try {
      await onGoogleSignIn();
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const selectTab = (tab: AdminTab, step?: number) => {
    setActiveTab(tab);
    if (step) setSetupStep(step);
    setMobileNavOpen(false);
  };

  const navGroups: Array<{
    groupLabel: string;
    items: Array<{ id: AdminTab; label: string; icon: any; badge?: string | number }>;
  }> = [
    {
      groupLabel: 'মূল ড্যাশবোর্ড',
      items: [
        { id: 'overview', label: 'ওভারভিউ ও গাইড', icon: LayoutDashboard },
        { id: 'site_info', label: 'সাইট সেটআপ (ধাপ ১–৬)', icon: Settings, badge: `${setupStep}/6` }
      ]
    },
    {
      groupLabel: 'ক্যাটালগ ও প্রজেক্ট',
      items: [
        { id: 'products', label: 'পণ্য তালিকা ও ছবি', icon: Package, badge: products.length },
        { id: 'projects', label: 'হ্যান্ডওভার প্রজেক্ট', icon: FolderCheck, badge: completedProjects.length },
        { id: 'stats', label: 'পাই চার্ট ও কাউন্টার', icon: BarChart }
      ]
    },
    {
      groupLabel: 'ডিজাইন ও প্রচারণা',
      items: [
        { id: 'colors', label: 'থিম ও কালার', icon: Palette },
        { id: 'notice', label: 'নোটিশ বক্স', icon: Bell },
        { id: 'offers', label: 'অফার ও বিজ্ঞাপন', icon: Megaphone }
      ]
    },
    {
      groupLabel: 'নিরাপত্তা ও সার্ভার',
      items: [
        { id: 'analytics', label: 'ভিজিটর অ্যানালিটিক্স', icon: Activity },
        { id: 'maintenance', label: 'সার্ভার ও লকডাউন', icon: Power },
        { id: 'security', label: 'অ্যাক্সেস ও পাসকোড', icon: ShieldCheck }
      ]
    }
  ];

  const inputClass =
    'w-full bg-[#09090B] border border-white/[0.1] rounded-xl px-4 py-2.5 text-xs text-white focus:border-[#d4a762] focus:outline-none placeholder:text-stone-600 transition-colors';

  const currentStepMeta = SETUP_STEPS.find((s) => s.id === setupStep) || SETUP_STEPS[0];

  return (
    <div className="min-h-screen bg-[#09090B] text-stone-100 flex flex-col font-sans selection:bg-[#d4a762]/30 selection:text-white overflow-x-hidden">

      {/* ========================================================
          CLEAN OBSIDIAN TOPBAR
          ======================================================== */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#111318]/90 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {isAdminUnlocked && (
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-stone-200 border border-white/[0.08] cursor-pointer"
              aria-label="অ্যাডমিন মেনু খুলুন"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onBackToHome}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-stone-300 hover:text-white text-xs font-bold border border-white/[0.08] transition-colors cursor-pointer shrink-0"
            title="মূল ওয়েবসাইটে ফিরে যান"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#d4a762]" />
            <span className="hidden sm:inline">ওয়েবসাইটে যান</span>
            <span className="sm:hidden">সাইট</span>
          </button>

          <div className="h-5 w-px bg-white/[0.08] hidden sm:block" />

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#d4a762] to-[#8a5d1c] p-0.5 flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-[#09090B] rounded-[10px] flex items-center justify-center">
                <span className="font-serif font-black text-xs text-[#f5d799]">A</span>
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-xs sm:text-sm font-black text-white tracking-tight truncate">
                  {siteSettings.brandNameLeft || 'Abed'}{' '}
                  <span className="text-[#d4a762] font-normal">{siteSettings.brandNameRight || 'Furniture'}</span>
                </h1>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#d4a762]/15 text-[#fdbf5e] border border-[#d4a762]/30 font-bold shrink-0">
                  ADMIN
                </span>
              </div>
              <p className="text-[10px] text-stone-400 font-mono hidden sm:block">
                কন্ট্রোল সেন্টার ও সহজ ধাপে পরিচালনা
              </p>
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {isAdminUnlocked && onGoogleSignIn && (
            isCloudAuthenticated ? (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Cloud Synced</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleGoogleLoginClick}
                disabled={isGoogleLoading}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isGoogleLoading ? 'যুক্ত হচ্ছে...' : 'ক্লাউড সেভ: Google Sign-In'}</span>
              </button>
            )
          )}

          <div
            className={`hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold ${
              isMaintenanceMode
                ? 'bg-red-500/10 border-red-500/30 text-red-300'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isMaintenanceMode ? 'bg-red-400' : 'bg-emerald-400'}`} />
            <span>{isMaintenanceMode ? 'Lockdown' : 'Live'}</span>
          </div>

          {isAdminUnlocked && (
            <button
              type="button"
              onClick={handleAdminLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-bold transition-colors cursor-pointer"
              title="লক ও সাইনআউট করুন"
            >
              <Lock className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden sm:inline">লগআউট</span>
            </button>
          )}
        </div>
      </header>

      {/* Floating Notifications */}
      <AnimatePresence>
        {adminNotification && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className={`fixed top-16 right-4 sm:right-6 z-50 max-w-md p-4 rounded-2xl flex items-center gap-3 border shadow-2xl backdrop-blur-xl ${
              adminNotification.type === 'error'
                ? 'bg-[#1a0d0d]/95 text-red-200 border-red-500/40'
                : 'bg-[#0c1a12]/95 text-emerald-200 border-emerald-500/40'
            }`}
          >
            {adminNotification.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            ) : (
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            <span className="text-xs font-semibold leading-relaxed flex-1">
              {adminNotification.message}
            </span>
            <button
              type="button"
              onClick={() => setAdminNotification(null)}
              className="p-1 hover:bg-white/10 rounded-full transition-colors cursor-pointer text-stone-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================
          MAIN BODY
          ======================================================== */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {!isAdminUnlocked ? (
          /* 1. CLEAN SECURED LOGIN SCREEN */
          <div className="max-w-md mx-auto my-8 sm:my-14">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="relative p-7 sm:p-9 rounded-3xl bg-[#111318] border border-white/[0.08] shadow-2xl text-center overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#d4a762]/70 to-transparent" />

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10.5px] font-bold uppercase tracking-wider mb-5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>সুরক্ষিত এডমিন প্রবেশদ্বার</span>
              </div>

              <div className="w-14 h-14 rounded-2xl bg-[#161920] border border-white/[0.1] flex items-center justify-center mx-auto mb-4 text-[#f5d799]">
                <Lock className="w-6 h-6 text-[#f5d799]" />
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white font-serif tracking-tight mb-2">
                এডমিন প্যানেলে স্বাগতম
              </h2>
              <p className="text-xs text-stone-400 font-medium mb-6 leading-relaxed">
                ক্লাউড সিঙ্কসহ সরাসরি প্রবেশের জন্য Google একাউন্ট অথবা আপনার এডমিন পাসকোড ব্যবহার করুন।
              </p>

              {lockoutSeconds > 0 && (
                <div className="mb-5 p-3.5 bg-red-950/70 border border-red-500/40 rounded-2xl text-red-200 text-xs font-bold flex items-center gap-2.5 text-left">
                  <Timer className="w-5 h-5 text-red-400 shrink-0" />
                  <div>
                    <p className="font-black text-red-100">অনেকবার ভুল চেষ্টা করা হয়েছে!</p>
                    <p className="text-[11px] text-red-300 mt-0.5 tabular-nums">
                      পুনরায় চেষ্টার সময় বাকি: <strong className="font-mono text-red-100 underline">{lockoutSeconds} সেকেন্ড</strong>
                    </p>
                  </div>
                </div>
              )}

              {failedAttempts > 0 && lockoutSeconds === 0 && (
                <div className="mb-4 p-2.5 bg-amber-950/50 border border-amber-500/30 rounded-xl text-amber-200 text-[11px] font-bold text-left flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="tabular-nums">ভুল চেষ্টা! অবশিষ্ট সুযোগ: <strong>{5 - failedAttempts} বার</strong></span>
                </div>
              )}

              {/* Recommended 1-Click Google Sign-In */}
              {onGoogleSignIn && (
                <div className="mb-5">
                  <button
                    type="button"
                    onClick={handleGoogleLoginClick}
                    disabled={lockoutSeconds > 0 || isGoogleLoading}
                    className="w-full bg-white hover:bg-stone-100 text-stone-900 font-black text-xs py-3.5 px-4 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-50"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>{isGoogleLoading ? 'সাইন-ইন হচ্ছে...' : 'Google একাউন্ট দিয়ে প্রবেশ করুন (Recommended)'}</span>
                  </button>

                  <div className="flex items-center gap-3 my-5">
                    <div className="h-px flex-1 bg-white/[0.08]" />
                    <span className="text-[10px] font-mono uppercase text-stone-500 tracking-wider">অথবা ইমেইল ও পাসকোড</span>
                    <div className="h-px flex-1 bg-white/[0.08]" />
                  </div>
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="space-y-4 text-left">
                <div>
                  <label className="block text-[10.5px] font-bold text-stone-400 uppercase mb-1.5 tracking-wider font-mono">
                    ইমেইল ঠিকানা (ঐচ্ছিক)
                  </label>
                  <input
                    type="email"
                    placeholder="admin@abedfurniture.com বা রেজিস্টার্ড ইমেইল"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    disabled={lockoutSeconds > 0}
                    className={`${inputClass} py-3 disabled:opacity-50`}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[10.5px] font-bold text-stone-400 uppercase tracking-wider font-mono">
                      পাসওয়ার্ড বা মাস্টার পাসকোড *
                    </label>
                    <span className="text-[10px] text-stone-500 font-mono">Master Key</span>
                  </div>

                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="আপনার এডমিন পাসওয়ার্ড বা পাসকোড দিন"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      disabled={lockoutSeconds > 0}
                      required
                      className={`${inputClass} py-3 pr-11 disabled:opacity-50`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={lockoutSeconds > 0}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white p-1 cursor-pointer transition-colors"
                      title={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={lockoutSeconds > 0}
                  className="w-full bg-gradient-to-r from-[#d4a762] to-[#b5843b] hover:brightness-110 active:scale-[0.99] text-[#09090B] font-black text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  <Unlock className="w-4 h-4 text-[#09090B]" />
                  <span>এডমিন প্যানেল আনলক করুন</span>
                </button>
              </form>
            </motion.div>
          </div>
        ) : (
          /* 2. CLEAN SIDEBAR + STEP-BY-STEP WORKSPACE */
          <div className="flex flex-col lg:flex-row gap-6 items-start">

            {/* Desktop Left Sidebar */}
            <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-20 bg-[#111318] border border-white/[0.08] rounded-2xl p-3.5 space-y-5">
              {navGroups.map((group) => (
                <div key={group.groupLabel} className="space-y-1">
                  <span className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1.5">
                    {group.groupLabel}
                  </span>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectTab(item.id)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#d4a762] text-[#09090B] font-black'
                            : 'text-stone-300 hover:text-white hover:bg-white/[0.05]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#09090B]' : 'text-[#d4a762]'}`} />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                              isActive
                                ? 'bg-[#09090B]/15 text-[#09090B] font-black'
                                : 'bg-white/[0.06] text-stone-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </aside>

            {/* Mobile Slide-Over Sidebar Drawer */}
            <AnimatePresence>
              {mobileNavOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                  <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-xs"
                    onClick={() => setMobileNavOpen(false)}
                  />
                  <motion.aside
                    initial={{ x: '-100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '-100%' }}
                    transition={{ duration: 0.2 }}
                    className="relative w-72 max-w-[85vw] bg-[#111318] border-r border-white/[0.08] h-full overflow-y-auto p-4 space-y-5 z-10"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                      <span className="text-xs font-black text-white uppercase tracking-wider">অ্যাডমিন নেভিগেশন</span>
                      <button
                        type="button"
                        onClick={() => setMobileNavOpen(false)}
                        className="p-1.5 rounded-lg bg-white/[0.06] text-stone-300 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {navGroups.map((group) => (
                      <div key={group.groupLabel} className="space-y-1">
                        <span className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                          {group.groupLabel}
                        </span>
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = activeTab === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => selectTab(item.id)}
                              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[#d4a762] text-[#09090B] font-black'
                                  : 'text-stone-300 hover:bg-white/[0.05]'
                              }`}
                            >
                              <span className="flex items-center gap-2.5">
                                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#09090B]' : 'text-[#d4a762]'}`} />
                                <span>{item.label}</span>
                              </span>
                              {item.badge !== undefined && (
                                <span className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded ${isActive ? 'bg-black/15 text-black' : 'bg-white/[0.06] text-stone-400'}`}>
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </motion.aside>
                </div>
              )}
            </AnimatePresence>

            {/* Main Workspace Area */}
            <div className="flex-1 min-w-0 w-full space-y-6">

              {/* Cloud Sync Notice Banner when authenticated via passcode only */}
              {!isCloudAuthenticated && onGoogleSignIn && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-amber-200">
                        আপনি বর্তমানে পাসকোড দিয়ে ব্রাউজ করছেন (Cloud Sync সীমিত)
                      </p>
                      <p className="text-[11px] text-stone-300 mt-0.5">
                        ডাটাবেজে স্থায়ীভাবে পরিবর্তন সংরক্ষণ ও রিমোট লকডাউন নিয়ন্ত্রণ করতে Google একাউন্ট দিয়ে সাইন-ইন করুন।
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleGoogleLoginClick}
                    disabled={isGoogleLoading}
                    className="px-4 py-2 rounded-xl bg-[#d4a762] hover:brightness-110 text-[#09090B] text-xs font-black shrink-0 cursor-pointer transition-all disabled:opacity-50"
                  >
                    {isGoogleLoading ? 'যুক্ত হচ্ছে...' : 'Google Sign-In করুন'}
                  </button>
                </div>
              )}

              {/* ========================================================
                  TAB: OVERVIEW & STEP-BY-STEP GUIDE
                  ======================================================== */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* KPI Strip */}
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="p-5 rounded-2xl bg-[#111318] border border-white/[0.08]">
                      <span className="text-[11px] font-bold text-stone-400 block">মোট ক্যাটালগ পণ্য</span>
                      <span className="text-2xl sm:text-3xl font-black text-white font-mono tabular-nums mt-1.5 block">
                        {products.length}
                      </span>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#111318] border border-white/[0.08]">
                      <span className="text-[11px] font-bold text-stone-400 block">হ্যান্ডওভার প্রজেক্ট</span>
                      <span className="text-2xl sm:text-3xl font-black text-[#fdbf5e] font-mono tabular-nums mt-1.5 block">
                        {completedProjects.length}
                      </span>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#111318] border border-white/[0.08]">
                      <span className="text-[11px] font-bold text-stone-400 block">সফল ডেলিভারি</span>
                      <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono tabular-nums mt-1.5 block">
                        {successTarget}+
                      </span>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#111318] border border-white/[0.08]">
                      <span className="text-[11px] font-bold text-stone-400 block">চলমান কাজ</span>
                      <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono tabular-nums mt-1.5 block">
                        {pendingTarget}
                      </span>
                    </div>
                  </div>

                  {/* Quick Server Status Bar */}
                  <div className="p-5 sm:p-6 rounded-2xl bg-[#111318] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${isMaintenanceMode ? 'bg-red-500' : 'bg-emerald-500'}`} />
                        <h2 className="text-base font-black text-white">
                          {isMaintenanceMode ? 'ওয়েবসাইট বর্তমানে লকডাউন (Maintenance) অবস্থায় আছে' : 'ওয়েবসাইট সম্পূর্ণ লাইভ ও সচল রয়েছে'}
                        </h2>
                      </div>
                      <p className="text-xs text-stone-400">
                        {isMaintenanceMode
                          ? 'সাধারণ ভিজিটররা মেইনটেন্যান্স পেজ দেখতে পাচ্ছেন। শুধুমাত্র এডমিন প্যানেল খোলা আছে।'
                          : 'ভিজিটররা সব পণ্য, ছবি এবং যোগাযোগ ফর্ম স্বাভাবিকভাবে ব্যবহার করতে পারছেন।'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={onToggleMaintenance}
                        className={`px-4 py-2.5 rounded-xl text-xs font-black transition-colors cursor-pointer border ${
                          isMaintenanceMode
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500'
                            : 'bg-red-500/15 hover:bg-red-500/25 text-red-300 border-red-500/35'
                        }`}
                      >
                        {isMaintenanceMode ? 'সাইট লাইভ করুন' : 'তাৎক্ষণিক লকডাউন'}
                      </button>

                      <button
                        type="button"
                        onClick={() => selectTab('maintenance')}
                        className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-stone-200 border border-white/[0.1] text-xs font-bold cursor-pointer"
                      >
                        শিডিউলড লকডাউন
                      </button>
                    </div>
                  </div>

                  {/* Simple Step-by-Step Quick Workflow Grid */}
                  <div className="p-5 sm:p-6 rounded-2xl bg-[#111318] border border-white/[0.08] space-y-4">
                    <div>
                      <h3 className="text-base font-black text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#fdbf5e]" />
                        <span>সহজ ধাপে সাইট পরিবর্তন করুন (Step-by-Step Quick Access)</span>
                      </h3>
                      <p className="text-xs text-stone-400 mt-1">
                        যেকোনো অংশ পরিবর্তন করতে নিচের ধাপগুলোতে ক্লিক করুন—একবারে একটি পরিষ্কার সেকশনে কাজ করতে পারবেন।
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {[
                        {
                          step: 'ধাপ ১',
                          title: 'ব্র্যান্ড, ঠিকানা ও হিরো ব্যানার',
                          desc: 'কোম্পানির নাম, ফোন নম্বর, ঠিকানা ও হোমপেজের হেডলাইন বদলান।',
                          action: () => selectTab('site_info', 1),
                          icon: Settings
                        },
                        {
                          step: 'ধাপ ২',
                          title: 'পণ্য ও ছবি যুক্ত / এডিট করুন',
                          desc: 'নতুন ফার্নিচার বা ইন্টেরিয়র ছবি আপলোড ও দাম আপডেট করুন।',
                          action: () => selectTab('products'),
                          icon: Package
                        },
                        {
                          step: 'ধাপ ৩',
                          title: 'হ্যান্ডওভার প্রজেক্ট ও ভিডিও',
                          desc: 'ক্লায়েন্টদের ডেলিভারি দেওয়া কাজের ছবি ও ভিডিও প্রকাশ করুন।',
                          action: () => selectTab('projects'),
                          icon: FolderCheck
                        },
                        {
                          step: 'ধাপ ৪',
                          title: 'অফার, নোটিশ ও থিম কালার',
                          desc: 'ব্যাকগ্রাউন্ড-ছাড়া হোমপেজ অফার, নোটিশ ও ওয়েবসাইটের রং বদলান।',
                          action: () => selectTab('offers'),
                          icon: Megaphone
                        }
                      ].map((card) => {
                        const Icon = card.icon;
                        return (
                          <button
                            key={card.step}
                            type="button"
                            onClick={card.action}
                            className="p-4 rounded-2xl bg-[#161920] hover:bg-[#1c202a] border border-white/[0.08] hover:border-[#d4a762]/40 text-left transition-all cursor-pointer flex items-start justify-between gap-3 group"
                          >
                            <div className="space-y-1.5">
                              <span className="inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#d4a762]/15 text-[#fdbf5e] border border-[#d4a762]/30">
                                {card.step}
                              </span>
                              <h4 className="text-sm font-black text-white group-hover:text-[#fdbf5e] transition-colors">
                                {card.title}
                              </h4>
                              <p className="text-xs text-stone-400 leading-relaxed">{card.desc}</p>
                            </div>
                            <div className="p-2 rounded-xl bg-white/[0.04] text-stone-400 group-hover:text-[#fdbf5e] shrink-0">
                              <Icon className="w-4 h-4" />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={onBackToHome}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-stone-200 text-xs font-bold border border-white/[0.08] cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-[#d4a762]" />
                        <span>লাইভ ওয়েবসাইট দেখুন</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowResetModal(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/25 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>ফ্যাক্টরি ডিফল্ট রিস্টোর</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================
                  TAB: STEP-BY-STEP SITE SETUP WIZARD (STEP 1 → 6)
                  ======================================================== */}
              {activeTab === 'site_info' && (
                <div className="bg-[#111318] border border-white/[0.08] rounded-2xl p-5 sm:p-7 space-y-6">
                  {/* Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
                    <div>
                      <span className="text-[11px] font-mono text-[#fdbf5e] font-bold uppercase tracking-wider">
                        Step-by-Step Site Setup • ধাপ {setupStep} / ৬
                      </span>
                      <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                        {currentStepMeta.title}
                      </h2>
                      <p className="text-xs text-stone-400 mt-1">{currentStepMeta.desc}</p>
                    </div>

                    <button
                      type="button"
                      onClick={onSaveSiteSettings}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a762] to-[#b5843b] text-[#09090B] font-black text-xs shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer shrink-0"
                    >
                      <Save className="w-4 h-4" />
                      <span>সব পরিবর্তন সেভ করুন</span>
                    </button>
                  </div>

                  {/* Interactive 6-Step Progress Pills */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {SETUP_STEPS.map((s) => {
                      const isCurrent = setupStep === s.id;
                      const isCompleted = setupStep > s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSetupStep(s.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isCurrent
                              ? 'bg-[#d4a762]/15 border-[#d4a762] text-white'
                              : isCompleted
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15'
                              : 'bg-[#161920] border-white/[0.08] text-stone-400 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono font-bold mb-1">
                            <span>ধাপ {s.id}</span>
                            {isCompleted && <Check className="w-3 h-3 text-emerald-400" />}
                          </div>
                          <span className="text-[11px] font-bold block truncate">{s.short}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* STEP 1: BRANDING & SHOWROOM */}
                  {setupStep === 1 && (
                    <div className="bg-[#161920] p-5 rounded-2xl border border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">ব্র্যান্ড নাম (বাম অংশ)</label>
                        <input
                          type="text"
                          value={siteSettings.brandNameLeft || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, brandNameLeft: e.target.value })}
                          className={inputClass}
                          placeholder="Abed"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">ব্র্যান্ড নাম (ডান অংশ)</label>
                        <input
                          type="text"
                          value={siteSettings.brandNameRight || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, brandNameRight: e.target.value })}
                          className={inputClass}
                          placeholder="Furniture & Interior"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">স্লোগান / ট্যাগলাইন</label>
                        <input
                          type="text"
                          value={siteSettings.tagline || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, tagline: e.target.value })}
                          className={inputClass}
                          placeholder="আপনার রুচি, আমাদের সৃষ্টি"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">হটলাইন ১ (WhatsApp নম্বর)</label>
                        <input
                          type="text"
                          value={siteSettings.phone1 || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, phone1: e.target.value })}
                          className={inputClass}
                          placeholder="01816234157"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">হটলাইন ২ (সরাসরি কল)</label>
                        <input
                          type="text"
                          value={siteSettings.phone2 || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, phone2: e.target.value })}
                          className={inputClass}
                          placeholder="019..."
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">অফিসিয়াল ইমেইল</label>
                        <input
                          type="email"
                          value={siteSettings.showroomEmail || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, showroomEmail: e.target.value })}
                          className={inputClass}
                          placeholder="litona644@gmail.com"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">শোরুমের পূর্ণ ঠিকানা</label>
                        <input
                          type="text"
                          value={siteSettings.showroomAddress || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, showroomAddress: e.target.value })}
                          className={inputClass}
                          placeholder="গেন্ডারিয়া, ধূপখোলা মাঠ সংলগ্ন, ঢাকা"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">শোরুম খোলার সময়</label>
                        <input
                          type="text"
                          value={siteSettings.showroomHours || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, showroomHours: e.target.value })}
                          className={inputClass}
                          placeholder="শনি - বৃহস্পতি: সকাল ১০টা - রাত ৯টা"
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 2: HERO BANNER */}
                  {setupStep === 2 && (
                    <div className="bg-[#161920] p-5 rounded-2xl border border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">হিরো টপ ব্যাজ টেক্সট</label>
                        <input
                          type="text"
                          value={siteSettings.heroBadge || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, heroBadge: e.target.value })}
                          className={inputClass}
                          placeholder="100% TRUSTED WEBSITE"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">WhatsApp বাটন লেখা</label>
                        <input
                          type="text"
                          value={siteSettings.heroBtnWhatsapp || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, heroBtnWhatsapp: e.target.value })}
                          className={inputClass}
                          placeholder="WhatsApp-এ সরাসরি কথা বলুন"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">হিরো টাইটেল (১ম লাইন)</label>
                        <input
                          type="text"
                          value={siteSettings.heroTitleBn1 || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, heroTitleBn1: e.target.value })}
                          className={inputClass}
                          placeholder="আপনার স্বপ্নের ঘর,"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">হিরো টাইটেল (২য় লাইন)</label>
                        <input
                          type="text"
                          value={siteSettings.heroTitleBn2 || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, heroTitleBn2: e.target.value })}
                          className={inputClass}
                          placeholder="আমাদের শিল্পের ছোঁয়া"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">হিরো ব্যানার বিস্তারিত বিবরণ</label>
                        <textarea
                          rows={3}
                          value={siteSettings.heroDescBn || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, heroDescBn: e.target.value })}
                          className={inputClass}
                          placeholder="আপনার নতুন ফ্ল্যাট বা অফিসকে দিতে রাজকীয় রূপ..."
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 3: CHIEF DESIGNER BIO */}
                  {setupStep === 3 && (
                    <div className="bg-[#161920] p-5 rounded-2xl border border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">নকশাবিদের নাম</label>
                        <input
                          type="text"
                          value={siteSettings.designerName || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, designerName: e.target.value })}
                          className={inputClass}
                          placeholder="Liton Ali"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">নকশাবিদের পদবি</label>
                        <input
                          type="text"
                          value={siteSettings.designerTitle || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, designerTitle: e.target.value })}
                          className={inputClass}
                          placeholder="CHIEF DESIGN CONSULTANT & CRAFTS LEAD"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">অভিজ্ঞতার টেক্সট (বাংলা)</label>
                        <input
                          type="text"
                          value={siteSettings.designerExpText || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, designerExpText: e.target.value })}
                          className={inputClass}
                          placeholder="১৫+ বছরের অভিজ্ঞতা"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">দুবাই অভিজ্ঞতা টেক্সট</label>
                        <input
                          type="text"
                          value={siteSettings.designerDubaiText || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, designerDubaiText: e.target.value })}
                          className={inputClass}
                          placeholder="৮ বছর আরব টেক (UAE)"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">অভিজ্ঞতা ও পরিচয় ১</label>
                        <textarea
                          rows={2}
                          value={siteSettings.designerDesc1 || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, designerDesc1: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-stone-300 block mb-1.5">অভিজ্ঞতা ও পরিচয় ২</label>
                        <textarea
                          rows={2}
                          value={siteSettings.designerDesc2 || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, designerDesc2: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 4: CATALOG & HANDOVER TEXTS */}
                  {setupStep === 4 && (
                    <div className="space-y-4">
                      <div className="bg-[#161920] p-5 rounded-2xl border border-white/[0.08] space-y-4">
                        <h4 className="text-xs font-black text-[#fdbf5e] uppercase tracking-wider">প্রোডাক্টস ক্যাটালগ সেকশন</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">সেকশন টপ ব্যাজ</label>
                            <input
                              type="text"
                              value={siteSettings.productsSectionBadge || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, productsSectionBadge: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">সেকশন মূল শিরোনাম</label>
                            <input
                              type="text"
                              value={siteSettings.productsSectionTitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, productsSectionTitle: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">সেকশন সাবটাইটেল</label>
                            <input
                              type="text"
                              value={siteSettings.productsSectionSubtitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, productsSectionSubtitle: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="bg-[#161920] p-5 rounded-2xl border border-white/[0.08] space-y-4">
                        <h4 className="text-xs font-black text-[#fdbf5e] uppercase tracking-wider">হ্যান্ডওভার প্রজেক্ট সেকশন ও পেজ</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">হোমপেজ হ্যান্ডওভার ব্যাজ</label>
                            <input
                              type="text"
                              value={siteSettings.handoverBadge || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, handoverBadge: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">বাটন পিসের লেখা</label>
                            <input
                              type="text"
                              value={siteSettings.handoverButtonLabel || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, handoverButtonLabel: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">হোমপেজ সেকশন মূল শিরোনাম</label>
                            <input
                              type="text"
                              value={siteSettings.handoverTitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, handoverTitle: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">হোমপেজ সেকশন সাবটাইটেল</label>
                            <input
                              type="text"
                              value={siteSettings.handoverSubtitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, handoverSubtitle: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">হ্যান্ডওভার পেজের শিরোনাম</label>
                            <input
                              type="text"
                              value={siteSettings.handoverPageTitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, handoverPageTitle: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">হ্যান্ডওভার পেজের বিবরণ</label>
                            <input
                              type="text"
                              value={siteSettings.handoverPageDesc || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, handoverPageDesc: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 5: SUB-PAGE HEADINGS & FOOTER */}
                  {setupStep === 5 && (
                    <div className="space-y-4">
                      <div className="bg-[#161920] p-5 rounded-2xl border border-white/[0.08] space-y-3">
                        <h4 className="text-xs font-black text-[#fdbf5e] uppercase tracking-wider">সাব-পেজগুলোর শিরোনাম ও সাবটাইটেল</h4>
                        {[
                          { label: 'ফার্নিচার (/furniture)', titleKey: 'furniturePageTitle', subKey: 'furniturePageSubtitle' },
                          { label: 'ইন্টেরিয়র (/interior-design)', titleKey: 'interiorPageTitle', subKey: 'interiorPageSubtitle' },
                          { label: 'কাস্টম ফার্নিচার (/custom-furniture)', titleKey: 'customPageTitle', subKey: 'customPageSubtitle' },
                          { label: 'পরিচিতি (/about)', titleKey: 'aboutPageTitle', subKey: 'aboutPageSubtitle' },
                          { label: 'যোগাযোগ (/contact)', titleKey: 'contactPageTitle', subKey: 'contactPageSubtitle' }
                        ].map((pg) => (
                          <div key={pg.titleKey} className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-[#09090B] rounded-xl border border-white/[0.06]">
                            <div>
                              <label className="text-[11px] font-bold text-stone-400 block mb-1">{pg.label} শিরোনাম</label>
                              <input
                                type="text"
                                value={siteSettings[pg.titleKey] || ''}
                                onChange={(e) => setSiteSettings({ ...siteSettings, [pg.titleKey]: e.target.value })}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-stone-400 block mb-1">{pg.label} সাবটাইটেল</label>
                              <input
                                type="text"
                                value={siteSettings[pg.subKey] || ''}
                                onChange={(e) => setSiteSettings({ ...siteSettings, [pg.subKey]: e.target.value })}
                                className={inputClass}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="bg-[#161920] p-5 rounded-2xl border border-white/[0.08] grid grid-cols-1 gap-4">
                        <h4 className="text-xs font-black text-[#fdbf5e] uppercase tracking-wider">ফুটার টেক্সট ও কপিরাইট</h4>
                        <div>
                          <label className="text-xs font-bold text-stone-300 block mb-1.5">ফুটার পরিচিতি বিবরণ</label>
                          <textarea
                            rows={2}
                            value={siteSettings.footerAboutText || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, footerAboutText: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-stone-300 block mb-1.5">কপিরাইট নোটিশ</label>
                          <input
                            type="text"
                            value={siteSettings.footerCopyrightText || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, footerCopyrightText: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 6: SEO & QUICK NO-BG OFFER */}
                  {setupStep === 6 && (
                    <div className="space-y-4">
                      <div className="bg-[#161920] p-5 rounded-2xl border border-white/[0.08] space-y-4">
                        <h4 className="text-xs font-black text-[#fdbf5e] uppercase tracking-wider">সার্চ ইঞ্জিন অপ্টিমাইজেশন (SEO)</h4>
                        <div>
                          <label className="text-xs font-bold text-stone-300 block mb-1.5">SEO পেজ টাইটেল</label>
                          <input
                            type="text"
                            value={siteSettings.seoTitle || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, seoTitle: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-stone-300 block mb-1.5">মেটা ডেসক্রিপশন (Meta Description)</label>
                          <textarea
                            rows={2}
                            value={siteSettings.metaDescription || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, metaDescription: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-stone-300 block mb-1.5">সার্চ কি-ওয়ার্ডস (Keywords)</label>
                          <input
                            type="text"
                            value={siteSettings.seoKeywords || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, seoKeywords: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="bg-[#161920] p-5 rounded-2xl border border-white/[0.08] space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-black text-[#fdbf5e] uppercase tracking-wider">হোমপেজ কুইক অফার (No Background Support)</h4>
                            <p className="text-[11px] text-stone-400 mt-0.5">ব্যাকগ্রাউন্ড ছাড়াই পরিষ্কার লেখা হিসেবে হোমপেজে অফার দেখান।</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSiteSettings({ ...siteSettings, offerBannerEnabled: !siteSettings.offerBannerEnabled })}
                              className={`px-3 py-1.5 rounded-full text-xs font-black cursor-pointer border ${
                                siteSettings.offerBannerEnabled
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                  : 'bg-stone-800 text-stone-400 border-stone-700'
                              }`}
                            >
                              {siteSettings.offerBannerEnabled ? '🟢 লাইভ সক্রিয়' : '⚪ বন্ধ রয়েছে'}
                            </button>

                            <button
                              type="button"
                              onClick={() => selectTab('offers')}
                              className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-bold text-[#fdbf5e] border border-[#d4a762]/30 cursor-pointer"
                            >
                              সম্পূর্ণ অফার প্যানেল
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setSiteSettings({ ...siteSettings, offerBannerNoBg: true })}
                            className={`p-3 rounded-xl text-xs font-bold border text-left transition-all cursor-pointer ${
                              siteSettings.offerBannerNoBg !== false
                                ? 'bg-[#d4a762] text-[#09090B] border-[#d4a762] font-black'
                                : 'bg-[#09090B] border-white/[0.1] text-stone-300'
                            }`}
                          >
                            <span>✓ নো-ব্যাকগ্রাউন্ড (No Background)</span>
                            <span className="block text-[10px] opacity-80 mt-0.5">কোনো কার্ড ছাড়া সরাসরি ক্লিন টেক্সট</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSiteSettings({ ...siteSettings, offerBannerNoBg: false })}
                            className={`p-3 rounded-xl text-xs font-bold border text-left transition-all cursor-pointer ${
                              siteSettings.offerBannerNoBg === false
                                ? 'bg-[#d4a762] text-[#09090B] border-[#d4a762] font-black'
                                : 'bg-[#09090B] border-white/[0.1] text-stone-300'
                            }`}
                          >
                            <span>ক্লাসিক কার্ড ব্যাকগ্রাউন্ড</span>
                            <span className="block text-[10px] opacity-80 mt-0.5">গাঢ় গ্রেডিয়েন্ট বক্স</span>
                          </button>
                        </div>

                        <div>
                          <label className="text-xs font-bold text-stone-300 block mb-1.5">অফার শিরোনাম</label>
                          <input
                            type="text"
                            value={siteSettings.offerBannerTitle || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, offerBannerTitle: e.target.value })}
                            className={`${inputClass} text-[#fdbf5e] font-bold`}
                            placeholder="চিটাগাং সেগুন কাঠের সকল আসবাবে ১০% বিশেষ ছাড়!"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-stone-300 block mb-1.5">অফার বিস্তারিত বার্তা</label>
                          <textarea
                            rows={2}
                            value={siteSettings.offerBannerDesc || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, offerBannerDesc: e.target.value })}
                            className={inputClass}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">অ্যাকশন বাটন লেখা</label>
                            <input
                              type="text"
                              value={siteSettings.offerBannerBtnText || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, offerBannerBtnText: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-stone-300 block mb-1.5">টপ ব্যাজ লেখা</label>
                            <input
                              type="text"
                              value={siteSettings.offerBannerBadge || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, offerBannerBadge: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bottom Stepper Navigation Bar */}
                  <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={setupStep === 1}
                      onClick={() => setSetupStep((s) => Math.max(1, s - 1))}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-stone-200 text-xs font-bold border border-white/[0.08] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>আগের ধাপ</span>
                    </button>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={onSaveSiteSettings}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        <span>সেভ করুন</span>
                      </button>

                      {setupStep < 6 && (
                        <button
                          type="button"
                          onClick={() => setSetupStep((s) => Math.min(6, s + 1))}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#d4a762] hover:brightness-110 text-[#09090B] text-xs font-black cursor-pointer transition-all"
                        >
                          <span>পরবর্তী ধাপ</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: PRODUCTS CATALOG */}
              {activeTab === 'products' && (
                <AdminProductManager
                  products={products}
                  onProductCreated={onProductCreated}
                  onProductUpdated={onProductUpdated}
                  onProductDeleted={onProductDeleted}
                  showNotification={(msg, type) => setAdminNotification({ message: msg, type: type || 'success' })}
                />
              )}

              {/* TAB: HANDOVER PROJECTS */}
              {activeTab === 'projects' && (
                <AdminProjectManager
                  projects={completedProjects}
                  setProjects={setCompletedProjects}
                  showNotification={(msg, type) => setAdminNotification({ message: msg, type: type || 'success' })}
                  siteSettings={siteSettings}
                  setSiteSettings={setSiteSettings}
                  onSaveSiteSettings={onSaveSiteSettings}
                />
              )}

              {/* TAB: PROJECT STATS */}
              {activeTab === 'stats' && (
                <div className="bg-[#111318] border border-white/[0.08] rounded-2xl p-6 sm:p-8 space-y-6 max-w-3xl">
                  <div className="border-b border-white/[0.08] pb-4">
                    <h3 className="text-xl font-bold text-white font-serif flex items-center gap-2">
                      <BarChart className="w-5 h-5 text-[#d4a762]" />
                      <span>হোমপেজ পাই চার্ট ও প্রজেক্ট কাউন্টার</span>
                    </h3>
                    <p className="text-xs text-stone-400 mt-1">
                      হোমপেজের সাকসেস রেশিও চার্ট ও ডেলিভারি কাউন্টারের সংখ্যা সাথে সাথে আপডেট করুন।
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="p-5 rounded-2xl bg-[#161920] border border-white/[0.08] space-y-3">
                      <label className="text-xs font-bold text-stone-300 block">
                        সফলভাবে হস্তান্তরিত প্রজেক্ট (Success Deliveries)
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = Math.max(0, successTarget - 1);
                            setSuccessTarget(next);
                            onUpdateStats(next, pendingTarget);
                          }}
                          className="p-3 rounded-xl bg-[#09090B] hover:bg-white/[0.08] border border-white/[0.1] text-stone-300 cursor-pointer"
                          aria-label="কমান"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          value={successTarget}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10) || 0;
                            setSuccessTarget(val);
                            onUpdateStats(val, pendingTarget);
                          }}
                          className="w-full bg-[#09090B] border border-white/[0.1] rounded-xl px-4 py-2.5 text-center text-lg font-black font-mono tabular-nums text-emerald-400 focus:outline-none focus:border-[#d4a762]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = successTarget + 1;
                            setSuccessTarget(next);
                            onUpdateStats(next, pendingTarget);
                          }}
                          className="p-3 rounded-xl bg-[#09090B] hover:bg-white/[0.08] border border-white/[0.1] text-stone-300 cursor-pointer"
                          aria-label="বাড়ান"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#161920] border border-white/[0.08] space-y-3">
                      <label className="text-xs font-bold text-stone-300 block">
                        চলমান / পেন্ডিং প্রজেক্ট (Pending Projects)
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = Math.max(0, pendingTarget - 1);
                            setPendingTarget(next);
                            onUpdateStats(successTarget, next);
                          }}
                          className="p-3 rounded-xl bg-[#09090B] hover:bg-white/[0.08] border border-white/[0.1] text-stone-300 cursor-pointer"
                          aria-label="কমান"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          value={pendingTarget}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10) || 0;
                            setPendingTarget(val);
                            onUpdateStats(successTarget, val);
                          }}
                          className="w-full bg-[#09090B] border border-white/[0.1] rounded-xl px-4 py-2.5 text-center text-lg font-black font-mono tabular-nums text-amber-400 focus:outline-none focus:border-[#d4a762]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = pendingTarget + 1;
                            setPendingTarget(next);
                            onUpdateStats(successTarget, next);
                          }}
                          className="p-3 rounded-xl bg-[#09090B] hover:bg-white/[0.08] border border-white/[0.1] text-stone-300 cursor-pointer"
                          aria-label="বাড়ান"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: THEME & ELEMENT COLORS */}
              {activeTab === 'colors' && (
                <div className="bg-[#111318] border border-white/[0.08] rounded-2xl p-5 sm:p-7">
                  <AdminThemeColorManager
                    siteSettings={siteSettings}
                    setSiteSettings={setSiteSettings}
                    onSaveSiteSettings={onSaveSiteSettings}
                    onShowNotification={(msg, type) => setAdminNotification({ message: msg, type })}
                  />
                </div>
              )}

              {/* TAB: NOTICE BOX */}
              {activeTab === 'notice' && (
                <div className="bg-[#111318] border border-white/[0.08] rounded-2xl p-5 sm:p-7">
                  <AdminNoticeManager
                    siteSettings={siteSettings}
                    setSiteSettings={setSiteSettings}
                    onSaveSiteSettings={onSaveSiteSettings}
                    onShowNotification={(msg, type) => setAdminNotification({ message: msg, type })}
                  />
                </div>
              )}

              {/* TAB: OFFERS & ADVERTISING */}
              {activeTab === 'offers' && (
                <div className="bg-[#111318] border border-white/[0.08] rounded-2xl p-5 sm:p-7">
                  <AdminOfferBannerManager
                    siteSettings={siteSettings}
                    setSiteSettings={setSiteSettings}
                    onSaveSiteSettings={onSaveSiteSettings}
                    phone1={siteSettings.phone1}
                    onShowNotification={(msg, type) => setAdminNotification({ message: msg, type })}
                  />
                </div>
              )}

              {/* TAB: VISITOR ANALYTICS */}
              {activeTab === 'analytics' && (
                <div className="bg-[#111318] border border-white/[0.08] rounded-2xl p-5 sm:p-7">
                  <VisitorAnalyticsDashboard />
                </div>
              )}

              {/* TAB: SERVER & LOCKDOWN */}
              {activeTab === 'maintenance' && (
                <div className="bg-[#111318] border border-white/[0.08] rounded-2xl p-5 sm:p-7 space-y-6 max-w-4xl">
                  <div className="border-b border-white/[0.08] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold text-white font-serif flex items-center gap-2">
                        <Power className="w-5 h-5 text-[#d4a762]" />
                        <span>সার্ভার স্ট্যাটাস ও শিডিউলড লকডাউন</span>
                      </h3>
                      <p className="text-xs text-stone-400 mt-1">
                        ওয়েবসাইটের পাবলিক অ্যাক্সেস তাৎক্ষণিক বা নির্ধারিত সময়ের জন্য বন্ধ ও চালু করুন।
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-black border w-max ${
                        isMaintenanceMode
                          ? 'bg-red-500/10 border-red-500/40 text-red-300'
                          : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${isMaintenanceMode ? 'bg-red-400' : 'bg-emerald-400'}`} />
                      <span>{isMaintenanceMode ? 'SERVER UNDER MAINTENANCE' : 'SERVER ONLINE'}</span>
                    </span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#161920] border border-white/[0.08] space-y-5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <p className="text-xs text-stone-300 leading-relaxed max-w-xl">
                        {isMaintenanceMode
                          ? 'Public Website সম্পূর্ণ LOCKED রয়েছে। সাধারণ ভিজিটররা কোনো প্রোডাক্ট বা ফর্ম দেখতে পাচ্ছেন না—শুধু এডমিন প্যানেল সচল আছে।'
                          : 'Website সম্পূর্ণ লাইভ ও সচল রয়েছে। ভিজিটররা স্বাভাবিকভাবে সব পণ্য ও সেবা ব্রাউজ করতে পারছেন।'}
                      </p>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-bold font-mono text-stone-300">
                          {isMaintenanceMode ? 'Lockdown: ON' : 'Lockdown: OFF'}
                        </span>
                        <button
                          type="button"
                          onClick={onToggleMaintenance}
                          className={`relative inline-flex h-9 w-20 items-center rounded-full transition-colors cursor-pointer p-1 ${
                            isMaintenanceMode ? 'bg-red-600' : 'bg-stone-800'
                          }`}
                        >
                          <span
                            className={`inline-flex items-center justify-center h-7 w-7 transform rounded-full bg-white transition-transform shadow-md text-[10px] font-black font-mono ${
                              isMaintenanceMode ? 'translate-x-11 text-red-600' : 'translate-x-0 text-stone-800'
                            }`}
                          >
                            {isMaintenanceMode ? 'ON' : 'OFF'}
                          </span>
                        </button>
                      </div>
                    </div>

                    <AdminScheduledLockdownControls
                      isMaintenanceMode={isMaintenanceMode}
                      siteSettings={siteSettings}
                      onToggleMaintenance={onToggleMaintenance}
                      onScheduleLockdown={onScheduleLockdown}
                      onCancelScheduledLockdown={onCancelScheduledLockdown}
                    />
                  </div>
                </div>
              )}

              {/* TAB: SECURITY & PASSCODE */}
              {activeTab === 'security' && (
                <div className="bg-[#111318] border border-white/[0.08] rounded-2xl p-5 sm:p-7">
                  <AdminAccessSecurityDashboard
                    adminEmail={adminEmail}
                    adminMasterPasscode={adminMasterPasscode}
                    onUpdateMasterPasscode={onUpdateMasterPasscode}
                    onShowNotification={(msg, type) => setAdminNotification({ message: msg, type })}
                    failedAttempts={failedAttempts}
                    lockoutSeconds={lockoutSeconds}
                  />
                </div>
              )}

            </div>
          </div>
        )}
      </main>

      {/* In-App Factory Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-[#111318] border border-white/[0.1] rounded-3xl max-w-md w-full p-6 shadow-2xl text-left space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="h-11 w-11 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-red-400 tracking-wider">সতর্কতা</span>
                  <h4 className="text-base font-black text-white mt-0.5">ফ্যাক্টরি ডিফল্ট রিস্টোর নিশ্চিতকরণ</h4>
                </div>
              </div>

              <p className="text-xs text-stone-400 leading-relaxed">
                আপনি কি নিশ্চিত যে সকল পণ্য, হ্যান্ডওভার সংখ্যা ও সাইট সেটিংস ফ্যাক্টরি ডিফল্ট অবস্থায় ফিরিয়ে নিতে চান? এটি লোকাল ও ক্লাউড সেটিংস রিসেট করবে।
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-stone-200 border border-white/[0.08] text-xs font-bold cursor-pointer"
                >
                  না, বাতিল করুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowResetModal(false);
                    resetAllToDefaults();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black cursor-pointer"
                >
                  হ্যাঁ, রিস্টোর করুন
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] py-5 text-center text-xs text-stone-500 mt-auto">
        <p>© {new Date().getFullYear()} {siteSettings.brandNameLeft || 'Abed'} {siteSettings.brandNameRight || 'Furniture & Interior'}. Admin Control Panel.</p>
      </footer>
    </div>
  );
};

export default AdminDashboardPage;
