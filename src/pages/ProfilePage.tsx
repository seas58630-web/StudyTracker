import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  User,
  Upload,
  Camera,
  Save,
  Clock,
  Mail,
  CheckCircle2,
  BookOpen,
  RefreshCw,
  Trash2,
  AlertTriangle,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Cloud,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AVATAR_PRESETS } from '../data/initialData';
import { SubjectType } from '../types';
import { soundManager } from '../utils/soundManager';
import { evaluateUserBadges } from '../utils/badgeSystem';
import { BadgeShowcase } from '../components/profile/BadgeShowcase';
import { compressAvatarImage } from '../lib/cloudSyncService';

export const ProfilePage: React.FC = () => {
  const {
    user,
    firebaseUser,
    updateUser,
    streak,
    sessions,
    tasks,
    settings,
    triggerCelebration,
    isCloudSyncing,
    cloudSyncError,
    lastSyncedAt,
    refreshAccountFromCloud,
    deleteAccount,
  } = useApp();

  const [name, setName] = useState(user?.name || 'Student');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState(user?.bio || 'Dedicated learner.');
  const [targetDailyHours, setTargetDailyHours] = useState(user?.targetDailyHours || 4);
  const [favoriteSubject, setFavoriteSubject] = useState<SubjectType>(user?.favoriteSubject || 'Physics');
  const [targetExams, setTargetExams] = useState(user?.targetExams || 'Finals & Entrance Exams');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || AVATAR_PRESETS[0].url);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [syncMessage, setSyncMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Account deletion confirmation state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isAuthenticated = Boolean(firebaseUser && !user.isGuest);
  const isPasswordProvider = Boolean(
    firebaseUser?.providerData.some((p) => p.providerId === 'password')
  );

  // Re-sync form inputs whenever the active user switches, refreshes, or updates
  useEffect(() => {
    setName(user?.name || 'Student');
    setEmail(user?.email || '');
    setBio(user?.bio || 'Dedicated learner.');
    setTargetDailyHours(user?.targetDailyHours || 4);
    setFavoriteSubject(user?.favoriteSubject || 'Physics');
    setTargetExams(user?.targetExams || 'Finals & Entrance Exams');
    setAvatarUrl(user?.avatarUrl || AVATAR_PRESETS[0].url);
    setUploadError('');
  }, [user]);

  // Dynamically evaluate badges from study data
  const { badges, metrics, newlyUnlockedBadges } = useMemo(() => {
    return evaluateUserBadges(sessions, streak, user, tasks);
  }, [sessions, streak, user, tasks]);

  // Celebrate newly unlocked badges when opening Profile
  useEffect(() => {
    if (newlyUnlockedBadges.length > 0) {
      if (settings.soundEnabled) {
        soundManager.playBadgeUnlock();
      }
      triggerCelebration();
    }
  }, [newlyUnlockedBadges.length, settings.soundEnabled, triggerCelebration]);

  // Compress and convert custom avatar image (safe for Firestore document size limits)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a valid image file (PNG, JPG, WebP, or GIF).');
      e.target.value = '';
      return;
    }

    try {
      const compressedDataUrl = await compressAvatarImage(file);
      setAvatarUrl(compressedDataUrl);
      if (settings.soundEnabled) soundManager.playClick();
    } catch {
      setUploadError('Could not process that image. Please try a different file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setUploadError('');
    try {
      await updateUser({
        name: name.trim() || 'Student',
        ...(isAuthenticated ? {} : { email: email.trim() }),
        bio: bio.trim(),
        targetDailyHours: Number(targetDailyHours) || 4,
        favoriteSubject,
        targetExams: targetExams.trim(),
        avatarUrl,
      });

      setSaveSuccess(true);
      triggerCelebration();
      setTimeout(() => setSaveSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRefreshCloud = async () => {
    setIsRefreshing(true);
    setSyncMessage(null);
    const res = await refreshAccountFromCloud();
    setIsRefreshing(false);
    if (res.success) {
      setSyncMessage({ type: 'success', text: 'Account profile and study history refreshed from cloud.' });
    } else {
      setSyncMessage({ type: 'error', text: res.error || 'Could not refresh right now.' });
    }
    setTimeout(() => setSyncMessage(null), 4000);
  };

  const openDeleteModal = () => {
    setDeleteConfirmText('');
    setDeletePassword('');
    setShowDeletePassword(false);
    setDeleteError('');
    setShowDeleteModal(true);
  };

  const handleConfirmDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError('');

    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      setDeleteError('Please type DELETE in all caps to confirm.');
      return;
    }
    if (isPasswordProvider && !deletePassword) {
      setDeleteError('Please enter your current password to verify your identity.');
      return;
    }

    setIsDeleting(true);
    const res = await deleteAccount(
      isPasswordProvider ? { password: deletePassword } : undefined
    );
    setIsDeleting(false);

    if (res.success) {
      setShowDeleteModal(false);
    } else {
      setDeleteError(res.error || 'Could not delete your account. Please try again.');
    }
  };

  const formattedLastSynced = useMemo(() => {
    if (!lastSyncedAt) return null;
    try {
      return new Date(lastSyncedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return null;
    }
  }, [lastSyncedAt]);

  return (
    <div id="profile-editing-page" className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-500/10 dark:bg-purple-950/40 text-purple-400 border border-purple-500/20">
              <User className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Student Profile & Avatar
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isAuthenticated
              ? 'Your profile, study logs, journal, streak, and preferences sync automatically across devices.'
              : 'Guest mode saves changes on this device only. Sign in to sync across devices.'}
          </p>
        </div>

        {isAuthenticated && (
          <div className="flex flex-col sm:items-end gap-1">
            <button
              type="button"
              id="btn-refresh-cloud-profile"
              onClick={handleRefreshCloud}
              disabled={isRefreshing || isCloudSyncing}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${(isRefreshing || isCloudSyncing) ? 'animate-spin' : ''}`} />
              <span>{isRefreshing || isCloudSyncing ? 'Syncing...' : 'Refresh from Cloud'}</span>
            </button>
            {formattedLastSynced && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Cloud className="w-3 h-3" />
                Last synced at {formattedLastSynced}
              </span>
            )}
          </div>
        )}
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            {isAuthenticated
              ? 'Profile changes saved and synced to your account!'
              : 'Profile changes saved locally on this device!'}
          </span>
        </div>
      )}

      {syncMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 animate-in fade-in ${
            syncMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
          }`}
        >
          {syncMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{syncMessage.text}</span>
        </div>
      )}

      {cloudSyncError && isAuthenticated && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{cloudSyncError}</span>
        </div>
      )}

      {/* Main Profile Form Card */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left: Avatar Upload Section (5 Cols) */}
        <div className="bento-card md:col-span-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-xs flex flex-col items-center text-center backdrop-blur-xs">
          {/* Avatar Preview */}
          <div className="relative group mb-4">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-slate-100 dark:border-slate-800 shadow-xl relative bg-slate-800">
              <img
                src={avatarUrl}
                alt="Student Avatar"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Upload Button Overlay */}
            <button
              type="button"
              id="btn-upload-avatar-trigger"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-2.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white shadow-lg transition-transform hover:scale-110"
              title="Upload Custom Photo"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              id="avatar-file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>

          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{name}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 font-mono break-all">
            {email || 'Guest Account'}
          </p>

          {uploadError && (
            <div className="w-full mb-3 p-2.5 rounded-lg bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-[11px] font-medium flex items-center gap-1.5 text-left">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Quick upload trigger button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 mb-5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Image from Device</span>
          </button>

          {/* Preset Avatar Gallery */}
          <div className="w-full text-left">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              Or Choose Preset Avatar
            </label>
            <div className="grid grid-cols-3 gap-2">
              {AVATAR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setAvatarUrl(preset.url)}
                  className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                    avatarUrl === preset.url
                      ? 'border-purple-500 bg-purple-500/10 ring-2 ring-purple-500/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  <img src={preset.url} alt={preset.name} className="w-10 h-10 rounded-full" />
                  <span className="text-[9px] text-slate-600 dark:text-slate-400 truncate w-full text-center">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Profile Details Form (7 Cols) */}
        <div className="bento-card md:col-span-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-xs backdrop-blur-xs">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="profile-name-input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="profile-email-input"
                  type="email"
                  required={!isAuthenticated}
                  readOnly={isAuthenticated}
                  disabled={isAuthenticated}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 ${
                    isAuthenticated ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                />
              </div>
              {isAuthenticated && (
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Linked to your sign-in account and cannot be changed here.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Study Bio / Academic Motto
              </label>
              <textarea
                id="profile-bio-input"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="What drives your learning journey?"
                className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Target Daily Study (Hours)
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile-target-hours-input"
                    type="number"
                    min="1"
                    max="16"
                    step="0.5"
                    value={targetDailyHours}
                    onChange={(e) => setTargetDailyHours(parseFloat(e.target.value) || 4)}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Favorite Subject
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    id="profile-fav-subject-select"
                    value={favoriteSubject}
                    onChange={(e) => setFavoriteSubject(e.target.value as SubjectType)}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="Mathematics">Mathematics</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Target Exams / Milestones
              </label>
              <input
                id="profile-target-exams-input"
                type="text"
                value={targetExams}
                onChange={(e) => setTargetExams(e.target.value)}
                placeholder="e.g. Finals, Competitive Exams"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <button
              type="submit"
              id="btn-save-profile"
              disabled={isSaving}
              className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Full Badge & Honors System */}
      <BadgeShowcase
        badges={badges}
        metrics={metrics}
        soundEnabled={settings.soundEnabled}
        theme={settings.theme}
      />

      {/* Danger Zone — Delete Account (authenticated users only) */}
      {isAuthenticated && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <h2 className="text-sm font-bold tracking-tight">Danger Zone</h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Permanently delete your account along with all synced tasks, study sessions, daily thoughts, streak history, and preferences. This cannot be undone.
              </p>
            </div>
            <button
              type="button"
              id="btn-open-delete-account"
              onClick={openDeleteModal}
              className="shrink-0 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
          <div
            id="delete-account-modal"
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-red-500/30 rounded-2xl shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Delete Account Permanently?
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  This removes your profile, all cloud study history, tasks, daily thoughts, streaks, and saved settings for <span className="font-mono font-semibold">{user.email}</span>.
                </p>
              </div>
            </div>

            {deleteError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs font-medium flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{deleteError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmDeleteAccount} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Type <span className="font-mono text-red-600 dark:text-red-400">DELETE</span> to confirm
                </label>
                <input
                  id="delete-confirm-text-input"
                  type="text"
                  autoComplete="off"
                  placeholder="DELETE"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-red-500"
                />
              </div>

              {isPasswordProvider ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      id="delete-password-input"
                      type={showDeletePassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password to verify"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      className="w-full pl-3 pr-10 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-red-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowDeletePassword((prev) => !prev)}
                      aria-label={showDeletePassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showDeletePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
                  Clicking confirm will ask you to re-verify with your Google account before deleting.
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-confirm-delete-account"
                  disabled={isDeleting || deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Permanently Delete</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
