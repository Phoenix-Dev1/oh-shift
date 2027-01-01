"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  updateBusinessDayStartHour,
  updateCity,
  updateDisplayName,
} from "../../actions/userSettingsActions";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Avatar from "../../components/Avatar";
import SkyBar from "../../components/SkyBar";
import SunTimes from "../../components/SunTimes";
import { PlaceProvider, useIsClient, usePlace } from "../../context/PlaceContext";
import { CITY_NAMES } from "../../libs/places";
import { User } from "@/src/app/types";

interface SettingsContentProps {
  user: User;
}

export default function SettingsContent({ user }: SettingsContentProps) {
  const [city, setCity] = useState(user.city);

  return (
    <PlaceProvider city={city}>
      <Settings user={user} onCity={setCity} />
    </PlaceProvider>
  );
}

function Settings({ user, onCity }: SettingsContentProps & { onCity: (city: string) => void }) {
  const place = usePlace();
  const isClient = useIsClient();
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
      toast.success("Start of the day saved");
    } catch {
      setStartHour(previous);
      toast.error("Could not save the start time. Try again.");
    }
  };

  const saveCity = async (city: string) => {
    const previous = place.city;
    onCity(city);
    try {
      await updateCity(city);
      toast.success("City saved");
    } catch {
      onCity(previous);
      toast.error("Could not save the city. Try again.");
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveName();
        }}
        className="card p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          {user.image ? (
            <Image src={user.image} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
          ) : (
            <Avatar name={name || user.email || "?"} />
          )}
          <div className="min-w-0">
            <h2 className="text-xl font-bold">Profile</h2>
            <p className="break-all text-sm text-soft">{user.email}</p>
          </div>
        </div>
        <label htmlFor="display-name" className="label">
          Name
        </label>
        <div className="flex flex-wrap gap-3">
          <input
            id="display-name"
            type="text"
            value={name}
            maxLength={60}
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
            className="field flex-1 basis-56"
          />
          <button type="submit" disabled={savingName || !name.trim()} className="btn-main">
            Save name
          </button>
        </div>
      </form>

      <section className="card p-6">
        <h2 className="text-xl font-bold">Start of the day</h2>
        <p className="mb-4 mt-1 text-soft">
          Your board begins at this hour. Shifts after midnight stay with the evening before.
        </p>
        <div className="grid items-start gap-4 sm:grid-cols-[9rem_1fr]">
          <select
            aria-label="Start of the day"
            className="field"
            value={startHour}
            onChange={(e) => saveStartHour(Number(e.target.value))}
          >
            {Array.from({ length: 24 }, (_, i) => (
              <option key={i} value={i}>
                {i.toString().padStart(2, "0")}:00
              </option>
            ))}
          </select>
          <SkyBar startHour={startHour} />
        </div>
      </section>

      {user.role === "MANAGER" && (
        <section className="card p-6">
          <h2 className="text-xl font-bold">Workplace</h2>
          <p className="mb-4 mt-1 text-soft">Your team&apos;s board follows the sunrise and sunset of this city.</p>
          <div className="grid items-center gap-4 sm:grid-cols-[14rem_1fr]">
            <select
              aria-label="City"
              className="field"
              value={place.city}
              onChange={(e) => saveCity(e.target.value)}
            >
              {!place.city && <option value="">Pick a city</option>}
              {CITY_NAMES.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            {isClient && <SunTimes day={new Date()} className="text-base" />}
          </div>
        </section>
      )}

      <button onClick={() => signOut()} className="btn-quiet">
        Sign out
      </button>
    </div>
  );
}
