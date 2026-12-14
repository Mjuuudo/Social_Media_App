"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import axios from "axios";
import PageHeader from "../../components/layout/PageHeader";
import { PersonAvatar } from "../../components/ui/Avatar";
import Icon from "../../components/ui/Icon";
import { Badge, Button, NotificationBell, Segmented, SectionTitle } from "../../components/ui/Controls";
import { avatarColors, friendRequests, tints } from "../../lib/mock";
import { getInitials } from "../../lib/auth";
import { getHomeProfiles } from "../../lib/user";
import type { PublicProfile } from "../../lib/types";

export default function FriendsPage() {
  const router = useRouter();
  // Real users from the backend (GET /api/profiles/home). There is no friends endpoint yet.
  const [friends, setFriends] = useState<PublicProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setFriends(await getHomeProfiles());
      } catch (error) {
        if (axios.isAxiosError(error)) {
          if (!error.response) {
            toast.error("Can't reach the server, check your connection.");
          } else if (error.response.status === 401) {
            toast.info("Session expired, please log in again.");
            router.push("/login");
          } else {
            toast.error("Couldn't load your friends, try again later.");
          }
        } else {
          toast.error("Something went wrong.");
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  return (
    <div>
      <PageHeader title="Friends">
        <label className="relative w-full sm:w-80">
          <span className="sr-only">Search friends</span>
          <Icon name="search" className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            placeholder="Search friends"
            className="h-12 w-full rounded-full bg-field pl-12 pr-5 text-ink outline-none placeholder:text-muted focus:ring-2 focus:ring-lilac"
          />
        </label>
        <NotificationBell />
      </PageHeader>

      <section className="mt-8">
        <div className="flex items-center gap-3">
          <SectionTitle>Friend requests</SectionTitle>
          <Badge count={friendRequests.length} />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:max-w-[800px]">
          {friendRequests.map(({ person, mutual }, i) => (
            <div key={person.name} className={`rounded-[28px] p-5 ${tints[i % tints.length]}`}>
              <div className="flex items-center gap-3">
                <Link href={`/profile/${person.username}`} aria-label={`${person.name}'s profile`}>
                  <PersonAvatar person={person} size="md" />
                </Link>
                <div>
                  <Link href={`/profile/${person.username}`} className="font-bold text-ink hover:underline">
                    {person.name}
                  </Link>
                  <p className="text-xs text-muted">{mutual} mutual friends</p>
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                <Button className="flex-1 px-4">Accept</Button>
                <Button variant="outline" className="flex-1 px-4">Decline</Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionTitle>All friends · {friends.length}</SectionTitle>
          <Segmented items={["All", "Online", "Close friends"]} active="All" />
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {friends.map((f, i) => (
            <li key={f.username} className="flex flex-col items-center rounded-[28px] border border-[#eceef4] p-4 text-center">
              <Link href={`/profile/${f.username}`} aria-label={`${f.first_name} ${f.last_name}'s profile`}>
                <PersonAvatar
                  person={{ initials: getInitials(f), color: avatarColors[i % avatarColors.length] }}
                  src={f.avatar_url}
                  size="lg"
                />
              </Link>
              <Link href={`/profile/${f.username}`} className="mt-3 max-w-full truncate font-bold text-link hover:underline">
                {f.first_name} {f.last_name}
              </Link>
              <p className="max-w-full truncate text-xs text-muted">@{f.username}</p>
              <Button variant="soft" icon="comment" className="mt-4 h-11 w-full px-3">Message</Button>
            </li>
          ))}
        </ul>
        {!loading && friends.length === 0 && <p className="mt-5 text-sm text-muted">No friends to show yet.</p>}
      </section>
    </div>
  );
}
