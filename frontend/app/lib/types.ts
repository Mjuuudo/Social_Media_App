// Shared frontend types. Each one mirrors a backend Pydantic schema
// (backend/app/schemas/) and keeps its snake_case field names.
// UUIDs and datetimes arrive as strings in JSON (datetimes are ISO 8601).

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

// mirrors backend `loginModel` — body of POST /api/auth/login
export type LoginData = {
  identifier: string; // username or email
  password: string;
};

// mirrors backend `RegisterRequest` — body of POST /api/auth/register
export type RegisterData = {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
};

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

// mirrors backend `loggedInUser` — response of GET /api/auth/me (and items of GET /api/auth/users)
export type User = {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  bio: string | null;
  location: string | null;
  job_title: string | null;
  avatar_key: string | null;
  cover_key: string | null;
  avatar_url: string | null; // computed field, built from avatar_key
  cover_url: string | null;  // computed field, built from cover_key
  is_private: boolean;
  created_at: string;
  updated_at: string;
  last_seen_at: string | null;
};

// mirrors the public profile — response of GET /api/profiles/{username}
// (404 = user not found, 422 = it's the caller's own username)
// bio, location, job_title and created_at are null when the account is private.
export type PublicProfile = {
  username: string;
  first_name: string;
  last_name: string;
  is_private: boolean;
  avatar_url: string | null;
  cover_url: string | null;
  bio: string | null;
  location: string | null;
  job_title: string | null;
  created_at: string | null;
};

// mirrors backend `UpdateProfileRequest` — body of PATCH /api/auth/me (204, no body)
// Only send the fields that changed. first_name, last_name and is_private must not be null.
export type UpdateProfileData = {
  first_name?: string;
  last_name?: string;
  bio?: string | null;
  location?: string | null;
  job_title?: string | null;
  is_private?: boolean;
};

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

// mirrors backend `UserSettings` — response of GET /api/auth/settings
export type UserSettings = {
  user_id: string;
  notify_reactions: boolean;
  notify_comments: boolean;
  notify_follows: boolean;
  notify_messages: boolean;
  weekly_digest: boolean;
};

// mirrors backend `UserUpdateSettings` — body of PATCH /api/auth/settings (204, no body)
// Only send the flags that changed.
export type UpdateSettingsData = Partial<Omit<UserSettings, "user_id">>;

// ---------------------------------------------------------------------------
// Files
// ---------------------------------------------------------------------------

// mirrors backend `UploadUrlRequest.kind` Literal — used by POST /api/files/me/upload-url
export type UploadKind = "avatars" | "covers";

// mirrors backend `UploadUrlRequest.content_type` Literal — used by POST /api/files/me/upload-url
export type AllowedImageType = "image/jpeg" | "image/png" | "image/webp";

// mirrors backend `UploadUrlRequest` — body of POST /api/files/me/upload-url
export type UploadUrlRequest = {
  kind: UploadKind;
  content_type: AllowedImageType;
};

// mirrors the dict returned by backend `create_presigned_upload` (no Pydantic schema) — response of POST /api/files/me/upload-url
export type UploadUrlResponse = {
  upload_url: string; // presigned PUT URL for the storage bucket
  key: string;        // e.g. "avatars/<user_id>/<uuid>.jpg"
};

// mirrors backend `CheckingIfFileExistsRequest` — body of PUT /api/files/me/avatar (204, no body)
export type SetAvatarRequest = {
  key: string;
};

// mirrors backend `deleteAvatarRequest` — body of DELETE /api/files/me/avatar
export type RemoveAvatarRequest = {
  key: string;
};
