import CITIES from "./cities";

export interface Place {
  /** Empty when the place is only an estimate. */
  city: string;
  lat: number;
  lon: number;
}

export const CITY_NAMES = CITIES.map(([name]) => name);

// What the server uses before the browser says where it is.
export const SOMEWHERE: Place = { city: "", lat: 35, lon: 0 };

const PLACES = new Map<string, Place>(
  CITIES.map(([city, lat, lon]) => [city, { city, lat, lon }])
);

export const placeOf = (city: string | null | undefined) => PLACES.get(city ?? "");

// Zones whose own city isn't the best first guess, and old names browsers still use.
const FIRST_GUESS: Record<string, string> = {
  "Asia/Jerusalem": "Tel Aviv",
  "Asia/Tel_Aviv": "Tel Aviv",
  "Asia/Calcutta": "Kolkata",
  "Asia/Saigon": "Ho Chi Minh",
  "Asia/Katmandu": "Kathmandu",
  "Asia/Rangoon": "Yangon",
  "Europe/Kiev": "Kyiv",
  "America/Buenos_Aires": "Buenos Aires",
  "America/Indianapolis": "Chicago",
};

let guessed: Place | undefined;

/** The place the browser's time zone is named after. Nobody is asked for a location. */
export const guessPlace = (): Place => {
  if (!guessed) {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const own = zone?.split("/").pop()?.replace(/_/g, " ");
    guessed = placeOf(FIRST_GUESS[zone]) ??
      placeOf(own) ?? { ...SOMEWHERE, lon: -new Date().getTimezoneOffset() / 4 };
  }
  return guessed;
};
