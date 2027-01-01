"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { guessPlace, Place, placeOf, SOMEWHERE } from "../libs/places";

const PlaceContext = createContext<Place>(SOMEWHERE);
const never = () => () => {};

/** False on the server and while React takes over its page, true right after. */
export const useIsClient = () =>
  useSyncExternalStore(never, () => true, () => false);

/** Everything inside follows the sun over this city, or over the browser's time zone. */
export const PlaceProvider = ({
  city,
  children,
}: {
  city: string | null | undefined;
  children: React.ReactNode;
}) => {
  const guess = useSyncExternalStore(never, guessPlace, () => SOMEWHERE);
  return <PlaceContext.Provider value={placeOf(city) ?? guess}>{children}</PlaceContext.Provider>;
};

export const usePlace = () => useContext(PlaceContext);
