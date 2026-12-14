"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { PersonAvatar } from "../../../components/ui/Avatar";
import Icon from "../../../components/ui/Icon";
import Scene from "../../../components/ui/Scene";
import { NotificationBell, SectionTitle } from "../../../components/ui/Controls";
import { getInitials } from "../../../lib/auth";
import type { PublicProfile } from "../../../lib/types";

import { getPublicProfile } from "@/app/lib/user";
import axios from "axios";

// Someone else's profile, e.g. /profile/lena.hoffmann. Read-only: no edit buttons.
// With cacheComponents on, useParams() must sit inside a Suspense boundary.
export default function PublicProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <PublicProfileContent />
    </Suspense>
  );
}

function PublicProfileContent() {
  // useParams() gives string | string[]: only a plain string is a valid username.
  const { username } = useParams<{ username: string | string[] }>();
  const router = useRouter();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Re-runs when the username in the URL changes (e.g. going from one profile to another).
  useEffect(() => {
    async function load() {
      if (typeof username !== "string") {
        router.replace("/");
        return;
      }

      setLoading(true);
      try {
        const response = await getPublicProfile(username);
        setProfile(response);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          if (!error.response) {
            toast.error("Can't reach the server, check your connection.");
          } else if (error.response.status === 422) {
            toast.info("This is your profile");
            router.replace("/profile");
          } else if (error.response.status === 404) {
            toast.error("This user doesn't exist");
            router.replace("/");
          } else if (error.response.status === 401) {
            toast.info("Session expired, please log in again.");
            router.push("/login");
          } else {
            toast.error("Couldn't load this profile, try again later.");
          }
        } else {
          toast.error("Something went wrong.");
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [username, router]);

  // Errors redirect away, so a missing profile just keeps the skeleton until then.
  if (loading || !profile) return <ProfileSkeleton />;

  // A private account hides everything except its name and pictures.
  const isHidden = profile.is_private && profile.bio === null;

  // "About" rows. A field the user hasn't filled in has text = null and is shown as "... not shared" in grey.
  const about: { icon: "pin" | "briefcase" | "calendar"; text: string | null; missing: string }[] = [
    { icon: "pin", text: profile.location ? `Lives in ${profile.location}` : null, missing: "Location not shared" },
    { icon: "briefcase", text: profile.job_title, missing: "Job title not shared" },
    {
      icon: "calendar",
      text: profile.created_at
        ? `Joined ${new Date(profile.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}`
        : null,
      missing: "Join date not shared",
    },
  ];

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0">
        {/* Cover + avatar */}
        <div className="relative">
          <div className="h-44 overflow-hidden rounded-[32px] sm:h-60">
            {profile.cover_url ? (
              // eslint-disable-next-line @next/next/no-img-element -- cover images come from external storage
              <img src={profile.cover_url} alt={`${profile.first_name}'s cover`} className="h-full w-full object-cover" />
            ) : (
              <Scene name="mountain" label="Profile cover: a snowy mountain" />
            )}
          </div>
          <div className="absolute right-4 top-4">
            <NotificationBell />
          </div>
          <PersonAvatar
            person={{ initials: getInitials(profile), color: "#f4cd6b" }}
            src={profile.avatar_url}
            size="xl"
            className="absolute -bottom-14 left-5 h-28 w-28 border-[6px] border-white text-3xl sm:left-8 sm:h-36 sm:w-36 sm:text-5xl"
          />
        </div>

        <div className="mt-16 sm:mt-4 sm:pl-48">
          <h1 className="text-3xl font-extrabold text-ink">
            {profile.first_name} {profile.last_name}
          </h1>
          <p className="text-sm text-muted">@{profile.username}</p>
        </div>

        {!isHidden && (
          <p className={`mt-6 max-w-2xl leading-relaxed ${profile.bio ? "text-ink" : "italic text-muted"}`}>
            {profile.bio ?? "No bio yet."}
          </p>
        )}
      </div>

      <aside className="space-y-8">
        {isHidden ? (
          <section className="rounded-[32px] bg-field p-6">
            <SectionTitle>🔒 This account is private</SectionTitle>
            <p className="mt-3 text-sm text-muted">
              Only approved followers can see {profile.first_name}&apos;s bio and details.
            </p>
          </section>
        ) : (
          <section className="rounded-[32px] bg-cream p-6">
            <SectionTitle>About</SectionTitle>
            <ul className="mt-4 space-y-3 text-sm text-ink">
              {about.map((a) => (
                <li key={a.icon} className={`flex items-center gap-3 ${a.text ? "" : "italic text-muted"}`}>
                  <Icon name={a.icon} className="h-[18px] w-[18px]" /> {a.text ?? a.missing}
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    </div>
  );
}

// Grey placeholder blocks in the same layout as the loaded profile.
function ProfileSkeleton() {
  return (
    <div className="grid animate-pulse gap-8 xl:grid-cols-[minmax(0,1fr)_280px]" aria-busy="true" aria-label="Loading profile">
      <div className="min-w-0">
        <div className="relative">
          <div className="h-44 rounded-[32px] bg-field sm:h-60" />
          <div className="absolute -bottom-14 left-5 h-28 w-28 rounded-full border-[6px] border-white bg-[#e6e8ef] sm:left-8 sm:h-36 sm:w-36" />
        </div>
        <div className="mt-16 space-y-2 sm:mt-4 sm:pl-48">
          <div className="h-8 w-56 rounded-full bg-field" />
          <div className="h-4 w-28 rounded-full bg-field" />
        </div>
        <div className="mt-6 max-w-2xl space-y-2">
          <div className="h-4 w-full rounded-full bg-field" />
          <div className="h-4 w-2/3 rounded-full bg-field" />
        </div>
      </div>

      <aside>
        <div className="space-y-4 rounded-[32px] bg-cream p-6">
          <div className="h-7 w-24 rounded-full bg-white/70" />
          <div className="h-4 w-40 rounded-full bg-white/70" />
          <div className="h-4 w-32 rounded-full bg-white/70" />
          <div className="h-4 w-36 rounded-full bg-white/70" />
        </div>
      </aside>
    </div>
  );
}
