"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, Plus, Search, Star, X } from "lucide-react";
import {
  addDays,
  endOfDay,
  format,
  isSameDay,
  isValid,
  parseISO,
  setHours,
  setMinutes,
  startOfDay,
} from "date-fns";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Employee, Shift } from "../../../types";
import {
  getRecentShiftTitles,
  removeRecentShiftTitle,
  saveRecentShiftTitle,
} from "../../../actions/shiftMemoryActions";
import Avatar from "../../../components/Avatar";
import SkyBar from "../../../components/SkyBar";
import { weekPeriod } from "../../../libs/periods";
import { formatHours, hoursOf, shiftsInPeriod, shiftTitle, timeRange } from "../../../libs/shifts";

export interface ShiftFormData {
  title: string;
  employees: Employee[];
  allDay: boolean;
  startTime: string;
  endTime: string;
  shiftLeadId: string | null;
}

interface ShiftEditorProps {
  shift: Shift;
  employees: Employee[];
  shifts: Shift[];
  startHour: number;
  isReadOnly: boolean;
  isSaving: boolean;
  /** Called once, when something was changed and not saved yet. */
  onDirty: () => void;
  onSave: (data: ShiftFormData) => void;
  onDelete?: () => void;
}

const RECENT_KEY = ["recentShiftTitles"];
// A short list is quicker to read than to search.
const SEARCH_FROM = 7;

const hourOf = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours + minutes / 60;
};

const PersonText = ({ name, note }: { name: string; note: string }) => (
  <span className="min-w-0 flex-1">
    <span className="block truncate font-semibold">{name}</span>
    <span className="block text-[13px] leading-snug text-soft">{note}</span>
  </span>
);

const ShiftDetails = ({ shift, startHour }: { shift: Shift; startHour: number }) => {
  const start = parseISO(shift.startTime);
  const from = start.getHours() + start.getMinutes() / 60;

  return (
    <div className="space-y-5 px-6 pb-6 pt-2">
      <div>
        <p className="text-lg font-semibold">{shiftTitle(shift)}</p>
        <p className="text-soft">
          {format(start, "EEEE, MMM d")}, {timeRange(shift)}
        </p>
      </div>
      {!shift.allDay && <SkyBar startHour={startHour} day={start} from={from} to={from + hoursOf(shift)} />}
      {shift.employees.length === 0 ? (
        <p className="text-soft">Nobody is on this shift yet.</p>
      ) : (
        <ul className="space-y-3">
          {shift.employees.map((person) => (
            <li key={person.id} className="flex items-center gap-3">
              <Avatar name={person.name} />
              <PersonText
                name={person.name}
                note={person.id === shift.shiftLeadId ? "Shift lead" : person.position || "Staff"}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const ShiftForm: React.FC<ShiftEditorProps> = ({
  shift,
  employees,
  shifts,
  startHour,
  isSaving,
  onDirty,
  onSave,
  onDelete,
}) => {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(shift.title ?? "");
  const [allDay, setAllDay] = useState(shift.allDay);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [selectedIds, setSelectedIds] = useState(() => shift.employees.map((e) => e.id));
  const [leadId, setLeadId] = useState(shift.shiftLeadId ?? null);
  const [search, setSearch] = useState("");

  // The shift can also be moved on the board while it is open here.
  useEffect(() => {
    const start = parseISO(shift.startTime);
    setDate(format(start, "yyyy-MM-dd"));
    setStartTime(format(start, "HH:mm"));
    setEndTime(format(parseISO(shift.endTime), "HH:mm"));
    setAllDay(shift.allDay);
  }, [shift.startTime, shift.endTime, shift.allDay]);

  const change =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      onDirty();
    };

  const { data: recentTitles = [] } = useQuery({
    queryKey: RECENT_KEY,
    queryFn: () => getRecentShiftTitles() as Promise<string[]>,
  });
  const refreshTitles = () => queryClient.invalidateQueries({ queryKey: RECENT_KEY });
  const saveTitle = useMutation({ mutationFn: saveRecentShiftTitle, onSuccess: refreshTitles });
  const removeTitle = useMutation({ mutationFn: removeRecentShiftTitle, onSuccess: refreshTitles });

  const day = parseISO(date);
  const validDay = isValid(day);

  // Whoever was on the shift when it was opened comes first. The order then stays
  // put, so a name doesn't jump away from under the pointer.
  const people = useMemo(() => {
    const first = new Set(shift.employees.map((e) => e.id));
    return [...employees].sort(
      (a, b) => Number(first.has(b.id)) - Number(first.has(a.id)) || a.name.localeCompare(b.name)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employees, shift.id]);

  const needle = search.trim().toLowerCase();
  const shownPeople = people.filter((person) =>
    `${person.name} ${person.position ?? ""}`.toLowerCase().includes(needle)
  );

  const otherShifts = useMemo(() => shifts.filter((s) => s.id !== shift.id), [shifts, shift.id]);
  const weekShifts = useMemo(
    () => (validDay ? shiftsInPeriod(otherShifts, weekPeriod(parseISO(date)), startHour) : []),
    [otherShifts, validDay, date, startHour]
  );

  const noteFor = (person: Employee) => {
    const theirs = weekShifts.filter((s) => s.employees.some((e) => e.id === person.id));
    const sameDay = validDay && theirs.find((s) => isSameDay(parseISO(s.startTime), day));
    if (sameDay) return `Also works ${timeRange(sameDay).toLowerCase()} that day`;
    const hours = theirs.reduce((sum, s) => sum + hoursOf(s), 0);
    return hours ? `${formatHours(hours)} elsewhere this week` : person.position || "Staff";
  };

  const togglePerson = (id: string) => {
    onDirty();
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((other) => other !== id));
      if (leadId === id) setLeadId(null);
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;
    if (!validDay || (!allDay && (!startTime || !endTime))) {
      toast.error("Pick a date and both times first.");
      return;
    }
    if (!allDay && startTime === endTime) {
      toast.error("The shift needs to end after it starts.");
      return;
    }

    const trimmedTitle = title.trim();
    if (trimmedTitle) saveTitle.mutate(trimmedTitle);

    const at = (time: string) => {
      const [hours, minutes] = time.split(":").map(Number);
      return setMinutes(setHours(day, hours), minutes);
    };
    const start = allDay ? startOfDay(day) : at(startTime);
    let end = allDay ? endOfDay(day) : at(endTime);
    // An end before the start means the shift runs past midnight.
    if (end < start) end = addDays(end, 1);

    onSave({
      title: trimmedTitle,
      employees: employees.filter((e) => selectedIds.includes(e.id)),
      allDay,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      shiftLeadId: leadId,
    });
  };

  const from = startTime ? hourOf(startTime) : undefined;
  const until = endTime ? hourOf(endTime) : undefined;
  const overnight = from !== undefined && until !== undefined && until < from;
  const to = until !== undefined && overnight ? until + 24 : until;

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 pb-5 pt-2">
        <div>
          <label htmlFor="shift-title" className="label">
            Name
          </label>
          <input
            id="shift-title"
            type="text"
            value={title}
            maxLength={60}
            autoComplete="off"
            placeholder="Opening, Kitchen, Late bar"
            onChange={(e) => change(setTitle)(e.target.value)}
            className="field"
          />
          {recentTitles.length > 0 && !title && (
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Names you used before">
              {recentTitles.slice(0, 5).map((recent) => (
                <li key={recent} className="flex items-center rounded-full border border-line text-sm">
                  <button
                    type="button"
                    onClick={() => change(setTitle)(recent)}
                    className="max-w-40 truncate rounded-l-full py-1.5 pl-3 pr-1 hover:bg-pick"
                  >
                    {recent}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTitle.mutate(recent)}
                    aria-label={`Forget ${recent}`}
                    className="rounded-r-full py-2 pl-1 pr-2 text-soft hover:bg-pick hover:text-danger"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label htmlFor="shift-date" className="label">
                Day
              </label>
              <input
                id="shift-date"
                type="date"
                value={date}
                onChange={(e) => change(setDate)(e.target.value)}
                className="field"
              />
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={allDay}
                onChange={(e) => change(setAllDay)(e.target.checked)}
                className="h-5 w-5 accent-ember"
              />
              All day
            </label>
          </div>

          {!allDay && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="shift-start" className="label">
                    Starts
                  </label>
                  <input
                    id="shift-start"
                    type="time"
                    value={startTime}
                    onChange={(e) => change(setStartTime)(e.target.value)}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="shift-end" className="label">
                    {overnight ? "Ends the next day" : "Ends"}
                  </label>
                  <input
                    id="shift-end"
                    type="time"
                    value={endTime}
                    onChange={(e) => change(setEndTime)(e.target.value)}
                    className="field"
                  />
                </div>
              </div>
              <SkyBar startHour={startHour} day={validDay ? day : undefined} from={from} to={to} />
            </>
          )}
        </div>

        <fieldset>
          <legend className="label">
            {selectedIds.length === 0 ? "Nobody on this shift yet" : `${selectedIds.length} on this shift`}
          </legend>
          {employees.length >= SEARCH_FROM && (
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-soft" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Find someone"
                placeholder="Find someone"
                className="field pl-10"
              />
            </div>
          )}
          {employees.length === 0 && (
            <p className="text-soft">Add people on the Team page, and they show up here.</p>
          )}
          {employees.length > 0 && shownPeople.length === 0 && (
            <p className="py-3 text-soft">No one matches that name.</p>
          )}
          <ul className="space-y-1.5">
            {shownPeople.map((person) => {
              const on = selectedIds.includes(person.id);
              const lead = leadId === person.id;
              return (
                <li
                  key={person.id}
                  className={`flex items-center rounded-xl border border-line ${on ? "bg-pick" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => togglePerson(person.id)}
                    aria-pressed={on}
                    className="flex min-h-[52px] min-w-0 flex-1 items-center gap-3 rounded-xl py-1.5 pl-2 pr-3 text-left"
                  >
                    <Avatar name={person.name} />
                    <PersonText name={person.name} note={lead ? "Shift lead" : noteFor(person)} />
                    {on ? (
                      <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Plus className="h-5 w-5 shrink-0 text-soft" aria-hidden="true" />
                    )}
                  </button>
                  {on && (
                    <button
                      type="button"
                      onClick={() => change(setLeadId)(lead ? null : person.id)}
                      aria-pressed={lead}
                      aria-label={`${person.name} leads this shift`}
                      title="Shift lead"
                      className="icon-btn hover:bg-panel"
                    >
                      <Star className={`h-5 w-5 ${lead ? "fill-ember text-ember" : "text-soft"}`} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </fieldset>
      </div>

      <div className="flex gap-3 border-t border-line px-6 py-4">
        {onDelete && (
          <button type="button" onClick={onDelete} className="btn-quiet text-danger">
            Delete
          </button>
        )}
        <button type="submit" disabled={isSaving} className="btn-main flex-1">
          {isSaving ? "Saving" : "Save shift"}
        </button>
      </div>
    </form>
  );
};

const ShiftEditor: React.FC<ShiftEditorProps> = (props) =>
  props.isReadOnly ? (
    <ShiftDetails shift={props.shift} startHour={props.startHour} />
  ) : (
    <ShiftForm {...props} />
  );

export default ShiftEditor;
