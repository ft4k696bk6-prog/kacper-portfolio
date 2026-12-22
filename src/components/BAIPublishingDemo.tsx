"use client";

import { useEffect, useState } from "react";
import { Check, FileText, ImagePlus, Sparkles } from "lucide-react";
import type { AutomationLanguage } from "@/content/automation-routes";

const platforms = ["Facebook", "Instagram", "LinkedIn", "TikTok"] as const;
type Platform = typeof platforms[number];
type Mode = "own" | "assist" | "ai";
type Stage = "compose" | "review" | "approved" | "done";

const copy = {
  pl: {
    title: "B-AI / Publikacja", badge: "Symulacja · dane przykładowe",
    modes: ["Mój gotowy post", "Mój materiał + AI", "Polecenie dla AI"],
    file: "Własne zdjęcie lub film (opcjonalnie)", asset: "Materiał przykładowy",
    brief: "Polecenie dla AI", seed: "Zaproponuj post i krótki film o nowej usłudze firmy.",
    caption: "Opis posta", example: "Poznaj naszą nową usługę. Napisz do nas po szczegóły.",
    suggestions: ["Chcesz sprawdzić, czy ta usługa pasuje do Twojej firmy? Napisz do nas.", "Nowa usługa dla firm. Zobacz, jak działa na krótkim przykładzie."],
    suggest: "Pokaż przykładową propozycję", mediaIdea: "Propozycja filmu: problem klienta, ujęcie działania usługi, zaproszenie do rozmowy.",
    profiles: "Profile do publikacji", format: "Sprawdź wersję dla profilu",
    schedule: "Termin publikacji", immediate: "Po zatwierdzeniu", later: "Zaplanuj",
    date: "Data i godzina (lokalna)", review: "Przekaż do kontroli", edit: "Edytuj",
    approve: "Zatwierdź wersję", finish: "Symuluj publikację lub zapis w harmonogramie",
    reviewReady: "Sprawdź materiał, opis, profile i termin, a potem zatwierdź tę wersję.",
    approved: "Wersja zatwierdzona. Możesz wykonać symulację.",
    queued: "Symulacja: wpis w harmonogramie", published: "Symulacja: publikacja po akceptacji",
    checklist: "Kontrola: materiał, osobny opis, wybrane profile i termin.",
    hint: "Plik zostaje na urządzeniu. Propozycje są przykładowe. Demo nie wysyła materiału do AI ani na profile.",
    empty: "Wybierz co najmniej jeden profil, uzupełnij opis i podaj przyszły termin, jeśli planujesz publikację.",
  },
  en: {
    title: "B-AI / Publishing", badge: "Simulation · sample data",
    modes: ["My finished post", "My media + AI", "Brief for AI"],
    file: "Your own photo or video (optional)", asset: "Sample media",
    brief: "Brief for AI", seed: "Suggest a post and a short video introducing our new service.",
    caption: "Caption", example: "Discover our new service. Message us for details.",
    suggestions: ["Curious whether this service fits your business? Get in touch.", "New service for businesses. See how it works in a short example."],
    suggest: "Show a sample suggestion", mediaIdea: "Sample video: show the customer's problem, the service in action and an invitation to get in touch.",
    profiles: "Destination profiles", format: "Review the version for a profile",
    schedule: "Publish timing", immediate: "After approval", later: "Schedule",
    date: "Date and time (local)", review: "Send to review", edit: "Edit",
    approve: "Approve this version", finish: "Simulate publishing or scheduling",
    reviewReady: "Check the media, caption, profiles and timing, then approve this version.",
    approved: "Version approved. You can now run the simulation.",
    queued: "Simulation: post added to the schedule", published: "Simulation: published after approval",
    checklist: "Check the media, each caption, destination profiles and timing.",
    hint: "Files stay on your device. Suggestions are samples. The demo sends nothing to an AI service or a social profile.",
    empty: "Select at least one profile, enter a caption and choose a future date if scheduling.",
  },
};

const modes = [{ id: "own", icon: FileText }, { id: "assist", icon: ImagePlus }, { id: "ai", icon: Sparkles }] as const;
const field = "mt-2 block w-full min-w-0 rounded-lg border border-white/25 bg-[#111217] p-3 text-sm text-white";
const action = "min-h-11 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-50";
const outline = "min-h-11 rounded-lg border border-white/25 px-4 py-2 text-sm hover:border-white/55";

export function BAIPublishingDemo({ lang, project = false }: { lang: AutomationLanguage; project?: boolean }) {
  const ui = !project ? copy[lang] : lang === "pl" ? {
    ...copy.pl, modes: ["Gotowy post", "Dodaj opis do zdjęcia", "Zacznij od pomysłu"],
    brief: "Co chcesz pokazać?", checklist: "Sprawdź materiał, opisy, profile i termin.",
    hint: "Plik zostaje na urządzeniu. W tej próbie można sprawdzić różne wersje bez publikowania.",
  } : {
    ...copy.en, modes: ["Finished post", "Caption my photo", "Start with an idea"],
    brief: "What would you like to show?", hint: "Your file stays on this device. Try different versions without publishing anything.",
  };
  const [mode, setMode] = useState<Mode>("own");
  const [brief, setBrief] = useState(ui.seed);
  const [caption, setCaption] = useState(ui.example);
  const [variants, setVariants] = useState<Partial<Record<Platform, string>>>({});
  const [selected, setSelected] = useState<Platform[]>(["Facebook", "Instagram"]);
  const [profile, setProfile] = useState<Platform>("Facebook");
  const [stage, setStage] = useState<Stage>("compose");
  const [later, setLater] = useState(false);
  const [date, setDate] = useState("");
  const [file, setFile] = useState<File>();
  const [mediaUrl, setMediaUrl] = useState("");
  const [suggested, setSuggested] = useState(false);
  const [showError, setShowError] = useState(false);
  const profileCaption = variants[profile] ?? caption;
  const formattedDate = date ? new Date(date).toLocaleString(lang === "pl" ? "pl-PL" : "en-GB") : "";
  const schedule = later ? formattedDate : ui.immediate;

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMediaUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function pickMode(next: Mode) {
    setMode(next);
    setCaption(ui.example);
    setVariants({});
    setSuggested(false);
    setShowError(false);
    setStage("compose");
  }

  function toggle(platform: Platform) {
    const next = selected.includes(platform) ? selected.filter((item) => item !== platform) : [...selected, platform];
    setSelected(next);
    if (!next.includes(profile)) setProfile(next[0] ?? platform);
  }

  function showSuggestion() {
    setCaption(ui.suggestions[mode === "assist" ? 0 : 1]);
    setVariants({
      Instagram: ui.suggestions[0],
      TikTok: ui.suggestions[1],
      LinkedIn: ui.suggestions[1],
    });
    setSuggested(true);
  }

  function review() {
    const valid = selected.length > 0
      && selected.every((item) => (variants[item] ?? caption).trim())
      && (!later || (date && new Date(date).getTime() > Date.now()));
    setShowError(!valid);
    if (valid) setStage("review");
  }

  return (
    <div className="rounded-2xl border border-white/15 bg-[#111217] p-4 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{ui.title}</h3><span className="text-xs text-white/65">{ui.badge}</span>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {modes.map(({ id, icon: Icon }, index) => (
          <button type="button" key={id} onClick={() => pickMode(id)} aria-pressed={mode === id}
            className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm ${mode === id ? "border-white/75 bg-white/10" : "border-white/20 hover:border-white/50"}`}>
            <Icon size={17} className="shrink-0" aria-hidden="true" />{ui.modes[index]}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-white/15 p-4">
          {stage === "compose" ? (
            <div className="space-y-4">
              <label className="block text-sm">{ui.file}
                <input type="file" accept="image/*,video/*" className="mt-2 block w-full min-w-0 text-xs file:mr-2 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white" onChange={(event) => {
                  setMediaUrl("");
                  setFile(event.target.files?.[0]);
                }} />
              </label>
              {mode === "ai" && <label className="block text-sm">{ui.brief}<textarea className={field} rows={2} maxLength={400} value={brief} onChange={(event) => setBrief(event.target.value)} /></label>}
              {mode !== "own" && <button type="button" disabled={mode === "ai" && !brief.trim()} className={outline} onClick={showSuggestion}>{ui.suggest}</button>}
              <label className="block text-sm">{ui.caption}<textarea className={field} rows={3} maxLength={800} value={caption} onChange={(event) => setCaption(event.target.value)} /></label>
              <fieldset>
                <legend className="text-sm">{ui.profiles}</legend>
                <div className="mt-2 flex flex-wrap gap-2">{platforms.map((item) => (
                  <label key={item} className="flex min-h-10 items-center gap-2 rounded-lg border border-white/20 px-3 text-xs">
                    <input type="checkbox" checked={selected.includes(item)} onChange={() => toggle(item)} />{item}
                  </label>
                ))}</div>
              </fieldset>
              <label className="block text-sm">{ui.schedule}
                <select className={field} value={later ? "later" : "now"} onChange={(event) => setLater(event.target.value === "later")}>
                  <option value="now">{ui.immediate}</option><option value="later">{ui.later}</option>
                </select>
              </label>
              {later && <label className="block text-sm">{ui.date}<input className={field} type="datetime-local" value={date} onChange={(event) => setDate(event.target.value)} /></label>}
              {showError && <p role="alert" className="text-sm text-amber-200">{ui.empty}</p>}
              <button type="button" className={action} onClick={review}>{ui.review}</button>
            </div>
          ) : (
            <div className="bai-result-enter space-y-3">
              <p className="text-sm leading-6" role="status">{stage === "review" ? ui.reviewReady : stage === "approved" ? ui.approved : later ? `${ui.queued} · ${schedule}` : ui.published}</p>
              <p className="text-sm text-white/75">{ui.profiles}: {selected.join(", ")}</p>
              {stage !== "done" && <p className="text-sm text-white/75">{ui.schedule}: {schedule}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={outline} onClick={() => setStage("compose")}>{ui.edit}</button>
                {stage === "review" && <button type="button" className={action} onClick={() => setStage("approved")}>{ui.approve}</button>}
                {stage === "approved" && <button type="button" className={action} onClick={() => setStage("done")}>{ui.finish}</button>}
                {stage === "done" && <Check size={22} aria-hidden="true" />}
              </div>
            </div>
          )}
        </div>
        <div className="min-w-0 rounded-xl border border-white/15 bg-[#181a21] p-4">
          <label className="block text-sm">{ui.format}
            <select className={field} value={profile} disabled={!selected.length} onChange={(event) => setProfile(event.target.value as Platform)}>
              {selected.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <div className="mt-4 overflow-hidden rounded-xl border border-white/15 bg-black/25">
            {mediaUrl && file?.type.startsWith("image/") ? (
              // The local blob has no remote URL and is never uploaded.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaUrl} alt={file.name} className="max-h-60 w-full object-contain" />
            ) : mediaUrl && file?.type.startsWith("video/") ? (
              <video src={mediaUrl} controls playsInline preload="metadata" className="max-h-60 w-full" aria-label={file.name} />
            ) : <p className="p-4 text-sm leading-6 text-white/70">{mode === "ai" && suggested ? ui.mediaIdea : ui.asset}</p>}
          </div>
          {stage === "compose" && selected.length > 0 ? (
            <textarea aria-label={`${ui.caption} · ${profile}`} className={field} rows={3} maxLength={800} value={profileCaption} onChange={(event) => setVariants({ ...variants, [profile]: event.target.value })} />
          ) : <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6">{profileCaption}</p>}
          <p className="mt-3 text-xs text-white/65">{ui.checklist}</p>
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-white/65">{ui.hint}</p>
    </div>
  );
}
