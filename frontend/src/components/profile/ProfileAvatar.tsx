import { Camera, Trash2 } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'

interface ProfileAvatarProps {
  fullName: string
  avatarDataUrl: string | null
  onChangeAvatar: (dataUrl: string | null) => void
  editable?: boolean
}

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
])
const MAX_AVATAR_BYTES = 2 * 1024 * 1024

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'CS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function ProfileAvatar({
  fullName,
  avatarDataUrl,
  onChangeAvatar,
  editable = true,
}: ProfileAvatarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setError('Unsupported format. Please select a PNG, JPG, JPEG, or WEBP image.')
      return
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError('Image exceeds the 2 MB maximum size limit.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setError(null)
        onChangeAvatar(reader.result)
      }
    }
    reader.onerror = () => {
      setError('Failed to read the selected image.')
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-brand-charcoal/12 bg-brand-orange text-brand-white shadow-xs">
          {avatarDataUrl ? (
            <img
              src={avatarDataUrl}
              alt={`${fullName} avatar`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-2xl font-bold">
              {getInitials(fullName)}
            </span>
          )}
        </div>

        {editable ? (
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Upload profile avatar"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 py-2 text-xs font-semibold text-brand-charcoal hover:border-brand-orange hover:text-brand-orange"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              {avatarDataUrl ? 'Change Photo' : 'Upload Photo'}
            </button>

            {avatarDataUrl ? (
              <button
                type="button"
                onClick={() => {
                  setError(null)
                  onChangeAvatar(null)
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 py-2 text-xs font-semibold text-brand-charcoal/75 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {editable ? (
        <p className="text-[11px] text-brand-charcoal/55">
          PNG, JPG, JPEG, or WEBP up to 2 MB · Saved locally in your browser.
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs font-semibold text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  )
}
