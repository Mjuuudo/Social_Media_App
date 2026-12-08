"use client"

import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import AvatarPicker from "../../components/settings/AvatarPicker";
import { Button, NotificationBell } from "../../components/ui/Controls";
import { me } from "../../lib/mock";
import { getInitials, loadProfile, loadSettings, modifySettings } from "@/app/lib/auth";
import type { AllowedImageType, UploadUrlRequest, User, UserSettings, isAllowedImageType } from "@/app/lib/types";
import { useRouter } from "next/navigation"
import Link from "next/link";
import { toast } from "sonner";
import { modifyProfile } from "@/app/lib/auth";
import { getUploadUrl, uploadToStorage, setAvatar, removeProfile } from "@/app/lib/api";
import { getMe, getMySettings } from "@/app/lib/user";
import axios from "axios";
import { updateMe, updateMySettings } from "@/app/lib/user";
import { saveAvatarKey, uploadFileToS3Storage, uploadFileToS3Url } from "@/app/lib/files";



const sections = ["Account", "Privacy", "Notifications", "Appearance", "Security"];

// Labels for each notification setting. `id` is the backend field name, and the
// on/off value comes from the `settings` state (loaded from GET /api/auth/settings).
type NotificationKey = Exclude<keyof UserSettings, "user_id">;

const notificationOptions: { id: NotificationKey; title: string; hint: string }[] = [
  { id: "notify_reactions", title: "Likes and reactions", hint: "When someone reacts to your posts" },
  { id: "notify_comments", title: "Comments and mentions", hint: "Replies, tags and @mentions" },
  { id: "notify_follows", title: "New followers", hint: "When someone starts following you" },
  { id: "notify_messages", title: "Messages", hint: "When someone sends you a message" },
  { id: "weekly_digest", title: "Weekly digest", hint: "A Sunday summary of what you missed" },
];

const field =
  "h-12 w-full rounded-2xl border border-[#e6e8ef] bg-white px-4 text-ink outline-none focus:ring-2 focus:ring-lilac";

export default function SettingsPage() {

  const [user, setUser ] = useState<User | null>(null);
  const [settings, setSettings ] = useState<UserSettings | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- setter is used once handleAvatarRemove is written
  const [removingAvatar, setRemovingAvatar] = useState(false);
  const router = useRouter( )


  useEffect ( ( ) => {
    const importUserData = async ( ) => {

      try {
        const response = await getMe ( )

        setUser(response)
      } catch ( error ) {
        if ( axios.isAxiosError( error )) {
          if ( error.response?.status == 401 ) {
            toast.info("Session Expired, Log In Please !");
            router.push("/login");
            return ;
          } else {
            toast.error("Network Error has Been Detected !");
            return
          }
        }
      }
    }

    const importSettings = async ( ) => {
      try{
        const response = await getMySettings ( );
      
        setSettings(response)
      } catch ( error ) {
         if ( error.response?.status == 401 ) {
            toast.info("Session Expired, Log In Please !");
            router.push("/login");
            return ;
          } else {
            toast.error("Network Error has Been Detected !");
            return
          }
      }
    }

    importUserData();
    importSettings();
  }, [  ])


  // Saves one notification switch right away (PATCH /api/auth/settings).
  // The switch flips immediately, and flips back if the request fails.
  async function handleToggle ( key: NotificationKey, on: boolean ) {
    setSettings((s) => (s ? { ...s, [key]: on } : s));

    const response = await updateMySettings({ [key]: on });

    if ( response.status === 401 ) {
      router.push("/login");
      return ;
    }
    if ( !response.ok ) {
      setSettings((s) => (s ? { ...s, [key]: !on } : s));
      toast.error("Couldn't save your notification settings");
    }
  }

  // Called by AvatarPicker with the image the user picked (it already shows a local preview).
  async function handleAvatarSelected(file: File) {

      const ALLOWED_IMAGE_TYPES: string[] = ["image/jpeg", "image/png", "image/webp"];

        function isAllowedImageType(type: string): type is AllowedImageType {
          return ALLOWED_IMAGE_TYPES.includes(type);
        }
    // 1. check type and size (max 5 MB)
    if (!isAllowedImageType(file.type)) {
      toast.error("Only JPG, PNG or WebP images are allowed");
      return;
    }
    if ( file.size > 5 * 1024 * 1024 ) {
      toast.error(`File Size Is to Large`)
      return ;
    }

    setUploadingAvatar(true);
    try {
      const uploadingUrlData: UploadUrlRequest = {
        kind: "avatars",
        content_type: file.type
      }
      const uploadingUrl = await uploadFileToS3Url( uploadingUrlData );

      await uploadFileToS3Storage(uploadingUrl.upload_url, file);
      const newUser = await saveAvatarKey ( uploadingUrl.key );

      
      


    } catch  ( error ) {
        if ( !axios.isAxiosError(error) || error.response.status !== 401) {
          toast.error( "Unkown Error Happend !");
          console.log(error);
          return ;
        }

        toast.info("Session Expired, Login Required !")
        router.push("/login");
        return ;


    } finally {
      setUploadingAvatar(false);
    }
  }

  // Called by AvatarPicker when "Remove" is clicked (only enabled when the user has an avatar).
  async function handleAvatarRemove() {
    // TODO (me): 1. setRemovingAvatar(true)
    // TODO (me): 2. call the backend to clear the avatar (handle 401 → /login)
    // TODO (me): 3. update the user state (avatar_url: null), toast success / error
    // TODO (me): 4. setRemovingAvatar(false) in a finally block
    setRemovingAvatar( true );
    
    const response = await removeProfile("test");  
    if ( response.status === 401 ){
      router.push("/login");
      return ;
    }

    if ( !response.ok ){
      toast.error(`Error Happend While removing Profile Photo`);
      return ;
    }

    
    toast.success(`Avatar Photo Removed Successfully !`);
    setRemovingAvatar( false );
  
  }

  // Called on "Save changes" with the Account form's data (read values with form.get("first_name"), ...).
  async function handleChanges ( form: FormData ) {
    const first_name = String(form.get("first_name") ?? "").trim();
    const last_name  = String(form.get("last_name") ?? "").trim();
    const location   = String(form.get("location") ?? "").trim() || null;
    const bio        = String(form.get("bio") ?? "").trim() || null;
   

    const body = {
      ...(first_name !== user?.first_name && { first_name }),
      ...(last_name  !== user?.last_name  && { last_name }),
      ...(location   !== user?.location   && { location }),
      ...(bio        !== user?.bio        && { bio }),
    };

    if ( !Object.keys(body).length) {
      toast.info("No Fields Were Changed")
      return ;
    }
    
    try{
      const response = await updateMe(body);


      toast.info("Changes Saved Successfully")
      // if ( response.data )
      //   setUser( {...user, ...body});

    }catch ( error ) {
      if ( axios.isAxiosError(error) || error.response.status === 401 ) {
        router.push("/login");
        return ;
      } else {
        toast.error("Error happend While Modifying the Profile");
        return ;
      }
    }
    
    
  }



  return (
    <div>
      <PageHeader title="Settings">
        <NotificationBell />
      </PageHeader>

      <div className="mt-6 grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className="-mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:block lg:space-y-1 lg:px-0">
          {sections.map((s) => (
            <a
              key={s}
              href={`#${s.toLowerCase()}`}
              aria-current={s === "Account" ? "true" : undefined}
              className={`block shrink-0 rounded-2xl px-5 py-3.5 text-[15px] font-semibold text-ink transition ${
                s === "Account" ? "bg-sky" : "hover:bg-field"
              }`}
            >
              {s}
            </a>
          ))}
        </nav>

        <div className="space-y-5">
          {/* Account */}
          {/* key remounts the form once the profile loads, so defaultValue picks up the real data */}
          <form id="account" key={user?.id ?? "loading"} onSubmit={(event) => { event.preventDefault(); handleChanges(new FormData(event.currentTarget)); }} className="rounded-[32px] bg-field p-5 sm:p-7">
            <h2 className="text-2xl font-bold text-ink">Account</h2>
            <div className="mt-5">
              <AvatarPicker
                avatarUrl={user?.avatar_url ?? null}
                initials={getInitials(user)}
                color={me.color}
                isUploading={uploadingAvatar}
                onFileSelected={handleAvatarSelected}
                isRemoving={removingAvatar}
                onRemove={handleAvatarRemove}
              />
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <Field label="First name" id="first_name" defaultValue={user?.first_name ?? ""} placeholder="Your first name" />
              <Field label="Last name" id="last_name" defaultValue={user?.last_name ?? ""} placeholder="Your last name" />
              <Field label="Location" id="location" defaultValue={user?.location ?? ""} placeholder="Location not specified" />
              <Field label="Username" id="username" defaultValue={user ? `@${user.username}` : ""}  />
              <Field label="Email" id="email" type="email" defaultValue={user?.email ?? ""} />
            </div>

            <label htmlFor="bio" className="mb-2 mt-4 block text-sm font-bold text-ink">Bio</label>
            <textarea
              id="bio"
              name="bio"
              rows={3}
              className={`${field} h-auto py-3`}
              defaultValue={user?.bio ?? ""}
              placeholder="You don't have a bio yet, write one"
            />

            <div className="mt-5 flex justify-end gap-3">
              <Link href="/" className="inline-flex h-12 shrink-0 items-center justify-center rounded-full border border-ink bg-transparent px-7 text-sm font-bold text-ink transition hover:bg-ink/5">Cancel</Link>
              <Button type="submit" className="px-7">Save changes</Button>
            </div>
          </form>

          {/* Notifications */}
          <section id="notifications" className="rounded-[32px] bg-cream p-5 sm:p-7">
            <h2 className="text-2xl font-bold text-ink">Notifications</h2>
            <ul className="mt-5 space-y-5">
              {notificationOptions.map((opt) => (
                <li key={opt.id} className="flex items-center justify-between gap-4">
                  <label htmlFor={opt.id} className="cursor-pointer">
                    <span className="block font-bold text-ink">{opt.title}</span>
                    <span className="block text-sm text-muted">{opt.hint}</span>
                  </label>
                  <Toggle
                    id={opt.id}
                    checked={settings?.[opt.id] ?? false}
                    disabled={!settings}
                    onChange={(on) => handleToggle(opt.id, on)}
                  />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({ label, id, type = "text", defaultValue, placeholder }: { label: string; id: string; type?: string; defaultValue: string; placeholder?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-ink">{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className={field}
      />
    </div>
  );
}

// A styled checkbox that looks like an on/off switch. Its value is controlled by the parent.
function Toggle({ id, checked, disabled = false, onChange }: { id: string; checked: boolean; disabled?: boolean; onChange: (checked: boolean) => void }) {
  return (
    // A <label> (not a <span>) so clicking the visible switch toggles the hidden checkbox.
    <label className={`relative inline-flex shrink-0 ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span className="h-8 w-14 rounded-full bg-[#d8d6cc] transition peer-checked:bg-ink peer-focus-visible:ring-2 peer-focus-visible:ring-lilac" />
      <span className="pointer-events-none absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow transition peer-checked:translate-x-6" />
    </label>
  );
}
