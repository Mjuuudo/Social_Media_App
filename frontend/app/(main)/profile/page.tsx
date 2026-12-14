"use client";
import { PersonAvatar } from "../../components/ui/Avatar";
import Icon from "../../components/ui/Icon";
import Scene from "../../components/ui/Scene";
import { Button, NotificationBell, Segmented, SectionTitle } from "../../components/ui/Controls";
import { me, people, profile, tints } from "../../lib/mock";
import {useEffect , useState } from 'react';
import {useRouter} from "next/navigation";
import Link from "next/link";
import type { User } from "../../lib/types"

import { getMe } from "@/app/lib/user";
import axios from "axios";
import { toast } from "sonner";


export default function ProfilePage() {
  const { person } = profile;
  const router=useRouter();
  const [user,setUser]=useState<User | null>(null);
  const [loading,setLoading]=useState(true);

  // Is this the logged-in user's own profile? Always true for now, because this page
  // only ever shows /api/auth/me. When other users' profiles exist (e.g. /profile/[username]),
  // compare the viewed profile's id with the logged-in user's id here.
  const isMine = true;

  useEffect(()=>{
    async function load() {
     setLoading(true);
     try {
      const  response: User = await getMe ( );
     
      setUser(response);
      

    } catch ( error ) {
      if ( axios.isAxiosError( error ) ){
        if ( error.response?.status == 401 ) {
          toast.info("You Are Not Logged In You Should Log In");
          router.push("/login")
          return ;
        } else  {
          toast.info("Network Error Impossible to Show Your Data ");
          return ;
        }
      }
    } finally {
      setLoading(false);
    }



    }
    load();
  }, [router])

  // "About" rows built from the real user. A field the user hasn't filled in
  // has text = null and is shown as "... not shared" in grey.
  const about: { icon: "pin" | "briefcase" | "calendar"; text: string | null; missing: string }[] = [
    { icon: "pin", text: user?.location ? `Lives in ${user.location}` : null, missing: "Location not shared" },
    { icon: "briefcase", text: user?.job_title ?? null, missing: "Job title not shared" },
    {
      icon: "calendar",
      text: user?.created_at
        ? `Joined ${new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}`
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
            {user?.cover_url ? (
              // eslint-disable-next-line @next/next/no-img-element -- cover images come from external storage
              <img src={user.cover_url} alt="Profile cover" className="h-full w-full object-cover" />
            ) : (
              <Scene name="mountain" label="Profile cover: a snowy mountain" />
            )}
          </div>
          <div className="absolute right-4 top-4">
            <NotificationBell />
          </div>
          <PersonAvatar
              person={{
              initials: `${user?.first_name?.[0] ?? ""}${user?.last_name?.[0] ?? ""}`.toUpperCase() || "?   ",
               color: "#f4cd6b",
               }}
               src={user?.avatar_url}
               size="xl"
               className="absolute -bottom-14 left-5 h-28 w-28 border-[6px] border-white text-3xl sm:left-8 sm:h-36 sm:w-36 sm:text-5xl"
                />
        </div>

        <div className="mt-16 flex flex-wrap items-end justify-between gap-4 sm:mt-4 sm:pl-48">
          <div>
            {loading ? (
  <p>Loading profile...</p>
) : user ? (
  <>
    <h1 className="text-3xl font-extrabold text-ink">
      {user.first_name} {user.last_name}
    </h1>
    <p className="text-sm text-muted">
      @{user.username}
    </p>
  </>
) : (
  <p>Unable to load profile.</p>
)}
          </div>
          <div className="flex gap-3">
            {isMine ? (
              <Link
                href="/settings"
                aria-label="Settings"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-ink bg-transparent px-6 text-sm font-bold text-ink transition hover:bg-ink/5"
              >
                <Icon name="settings" className="h-[18px] w-[18px]" />
                Settings
              </Link>
            ) : (
              <>
                <Button className="px-8">Follow</Button>
                <Button variant="outline" className="px-8">Message</Button>
              </>
            )}
          </div>
        </div>

        <p className="mt-6 max-w-2xl leading-relaxed text-ink">{`${user?.bio ?? "User Dosent Have A Bio Yet"}`}</p>

        <dl className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
          {profile.stats.map((s, i) => (
            <div key={s.label} className={`rounded-[24px] px-4 py-4 sm:px-6 ${tints[i % tints.length]}`}>
              <dd className="text-2xl font-extrabold text-ink sm:text-3xl">{s.value}</dd>
              <dt className="text-sm text-muted">{s.label}</dt>
            </div>
          ))}
        </dl>

        <Segmented items={["Posts", "Photos", "About"]} active="Posts" className="mt-6" />

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {profile.photos.map((scene) => (
            <button key={scene} type="button" className="aspect-square overflow-hidden rounded-3xl">
              <Scene name={scene} />
            </button>
          ))}
        </div>
      </div>

      <aside className="space-y-8">
        <section className="rounded-[32px] bg-cream p-6">
          <SectionTitle>About</SectionTitle>
          <ul className="mt-4 space-y-3 text-sm text-ink">
            {/* Wait for the profile, so the rows don't flash "not shared" while loading */}
            {user && about.map((a) => (
              <li key={a.icon} className={`flex items-center gap-3 ${a.text ? "" : "italic text-muted"}`}>
                <Icon name={a.icon} className="h-[18px] w-[18px]" /> {a.text ?? a.missing}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <SectionTitle>Interests</SectionTitle>
          <ul className="mt-4 flex flex-wrap gap-2">
            {profile.interests.map((it) => (
              <li key={it.name} className="rounded-full px-4 py-2 text-sm font-bold text-ink" style={{ background: it.bg }}>
                {it.name}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <SectionTitle>Mutual friends</SectionTitle>
          <div className="mt-4 flex">
            {[people.lena, people.omar, people.sofia].map((p) => (
              <Link key={p.name} href={`/profile/${p.username}`} aria-label={`${p.name}'s profile`}>
                <PersonAvatar person={p} size="md" className="-mr-2 border-2 border-white" />
              </Link>
            ))}
            <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-white bg-ink text-sm font-bold text-white">
              +18
            </span>
          </div>
          <Link href="/friends" className="mt-4 inline-block text-sm text-muted hover:text-ink">See all friends</Link>
        </section>
      </aside>
    </div>
  );
}
