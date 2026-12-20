import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  User, 
  Upload, 
  Camera, 
  Save, 
  Award, 
  Clock, 
  Mail, 
  ShieldCheck, 
  Flame,
  CheckCircle2, 
  BookOpen,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AVATAR_PRESETS } from '../data/initialData';
import { SubjectType } from '../types';
import { soundManager } from '../utils/soundManager';
import { evaluateUserBadges } from '../utils/badgeSystem';
import { BadgeShowcase } from '../components/profile/BadgeShowcase';

export const ProfilePage: React.FC = () => {
  const { user, updateUser, streak, sessions, tasks, settings, triggerCelebration } = useApp();

  const [name, setName] = useState(user?.name || 'Student');
  const [email, setEmail] = useState(user?.email || 'student@studytracker.io');
  const [bio, setBio] = useState(user?.bio || 'Dedicated learner.');
  const [targetDailyHours, setTargetDailyHours] = useState(user?.targetDailyHours || 4);
  const [favoriteSubject, setFavoriteSubject] = useState<SubjectType>(user?.favoriteSubject || 'Physics');
  const [targetExams, setTargetExams] = useState(user?.targetExams || 'Finals & Entrance Exams');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || AVATAR_PRESETS[0].url);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  // Handle avatar file upload with FileReader
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WebP, GIF).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        if (settings.soundEnabled) soundManager.playClick();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUser({
      name: name.trim(),
      email: email.trim(),
      bio: bio.trim(),
      targetDailyHours: Number(targetDailyHours) || 4,
      favoriteSubject,
      targetExams: targetExams.trim(),
      avatarUrl,
    });

    setSaveSuccess(true);
    triggerCelebration();
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const totalStudyHours = (sessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 3600).toFixed(1);
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const isAvengers = settings.theme === 'avengers';

  return (
    <div id="profile-editing-page" className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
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
            Customize your academic identity, avatar image, and daily learning targets.
          </p>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>Profile changes saved and synced!</span>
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
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-mono">{email}</p>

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
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                />
              </div>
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
              className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 mt-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile Changes</span>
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
    </div>
  );
};
