"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  updateBusinessDayStartHour,
  updateDisplayName,
} from "../../actions/userSettingsActions";
import { User, Globe, Save, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { signOut } from "next-auth/react";
import Image from "next/image";
import { User as UserType } from "@/src/app/types";

interface SettingsContentProps {
  user: UserType;
}

export default function SettingsContent({ user }: SettingsContentProps) {
  const router = useRouter();
  const [name, setName] = useState(user.name ?? "");
  const [savingName, setSavingName] = useState(false);
  const [startHour, setStartHour] = useState(user.businessDayStartHour ?? 7);

  const saveName = async () => {
    setSavingName(true);
    try {
      const saved = await updateDisplayName(name);
      setName(saved.name);
      toast.success("Name saved");
      router.refresh();
    } catch {
      toast.error("Could not save your name. Try again.");
    } finally {
      setSavingName(false);
    }
  };

  const saveStartHour = async (hour: number) => {
    const previous = startHour;
    setStartHour(hour);
    try {
      await updateBusinessDayStartHour(hour);
      toast.success("Business day start time updated");
    } catch {
      setStartHour(previous);
      toast.error("Could not save the start time. Try again.");
    }
  };

  const bentoCardStyle = "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-8";
  const labelStyle = "text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-1 mb-2 block";
  const inputStyle = "w-full bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all";

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-1">
        <div>
          <button 
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </div>

      {/* Main Settings Area */}
      <div className="md:col-span-2 space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={bentoCardStyle}
          >
            <div className="flex items-center gap-6 mb-10 pb-8 border-b border-slate-100 dark:border-slate-800">
              <div className="relative group">
                <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 overflow-hidden border-2 border-dashed border-slate-200 dark:border-slate-700">
                  {user?.image ? (
                    <Image src={user.image} alt="Avatar" width={80} height={80} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8" />
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Public Profile</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">This information will be visible to your teammates.</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <span className={labelStyle}>Full Display Name</span>
                  <input type="text" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} className={inputStyle} />
                </div>
              </div>

              <div className="space-y-2">
                <span className={labelStyle}>Email Address</span>
                <input type="email" defaultValue={user?.email || ""} className={inputStyle} disabled />
                <p className="text-[10px] text-slate-400 font-medium">Primary contact email cannot be changed.</p>
              </div>

              <div className="pt-6 flex justify-end">
                <button onClick={saveName} disabled={savingName || !name.trim()} className="disabled:opacity-60 flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-sm shadow-indigo-500/20 active:scale-95">
                  <Save className="w-4 h-4" /> Save Profile
                </button>
              </div>
            </div>
          </motion.div>

        {/* Localization Preferences */}
        <div className={bentoCardStyle}>
          <div className="flex items-center gap-3 mb-6">
            <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">Regional Preferences</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <span className={labelStyle}>Business Day Start Time</span>
              <select 
                className={inputStyle}
                value={startHour}
                onChange={(e) => saveStartHour(Number(e.target.value))}
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {i.toString().padStart(2, '0')}:00
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
