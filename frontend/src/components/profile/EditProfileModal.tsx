import { Loader2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { ACADEMIC_YEAR_OPTIONS } from '../../constants/profileDemoData'
import type { ApiError } from '../../types/api'
import type {
  BackendProfileUpsertPayload,
  BackendStudentProfile,
} from '../../types/auth'

interface EditProfileModalProps {
  profile: BackendStudentProfile | null
  onClose: () => void
  onSave: (payload: BackendProfileUpsertPayload) => Promise<void>
}

export function EditProfileModal({
  profile,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [collegeName, setCollegeName] = useState(profile?.college_name ?? '')
  const [course, setCourse] = useState(profile?.course ?? '')
  const [branch, setBranch] = useState(profile?.branch ?? '')
  const [academicYear, setAcademicYear] = useState(
    profile?.academic_year ?? ACADEMIC_YEAR_OPTIONS[0],
  )
  const [phoneNumber, setPhoneNumber] = useState(profile?.phone_number ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSaving) onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose, isSaving])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const trimmedCollege = collegeName.trim()
    const trimmedCourse = course.trim()
    const trimmedBranch = branch.trim()
    const trimmedPhone = phoneNumber.trim()

    if (trimmedCollege.length < 2) {
      setError('College / University name must be at least 2 characters.')
      return
    }
    if (trimmedCourse.length < 2) {
      setError('Course must be at least 2 characters.')
      return
    }
    if (trimmedBranch.length < 2) {
      setError('Branch must be at least 2 characters.')
      return
    }
    if (trimmedPhone && !/^[+\d\s()-]{7,20}$/.test(trimmedPhone)) {
      setError('Please enter a valid phone number or leave it blank.')
      return
    }

    setError(null)
    setIsSaving(true)

    try {
      await onSave({
        college_name: trimmedCollege,
        course: trimmedCourse,
        branch: trimmedBranch,
        academic_year: academicYear,
        phone_number: trimmedPhone || null,
      })
      onClose()
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Unable to save profile.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
      onClick={() => {
        if (!isSaving) onClose()
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-brand-charcoal/10 bg-brand-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-brand-charcoal/10 pb-3">
          <h2
            id="edit-profile-title"
            className="text-lg font-bold text-brand-charcoal"
          >
            Edit Student Profile
          </h2>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close edit profile modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-bg text-brand-charcoal/75 hover:bg-brand-charcoal/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="edit-college"
              className="block text-xs font-semibold text-brand-charcoal/75"
            >
              College / University *
            </label>
            <input
              id="edit-college"
              type="text"
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              placeholder="e.g. National Institute of Technology"
              className="mt-1 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm text-brand-charcoal focus:border-brand-orange focus:bg-brand-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-course"
                className="block text-xs font-semibold text-brand-charcoal/75"
              >
                Course *
              </label>
              <input
                id="edit-course"
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="e.g. B.Tech"
                className="mt-1 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm text-brand-charcoal focus:border-brand-orange focus:bg-brand-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-branch"
                className="block text-xs font-semibold text-brand-charcoal/75"
              >
                Branch *
              </label>
              <input
                id="edit-branch"
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="e.g. Computer Science"
                className="mt-1 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm text-brand-charcoal focus:border-brand-orange focus:bg-brand-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-year"
                className="block text-xs font-semibold text-brand-charcoal/75"
              >
                Academic Year *
              </label>
              <select
                id="edit-year"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
              >
                {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-phone"
                className="block text-xs font-semibold text-brand-charcoal/75"
              >
                Phone Number (Optional)
              </label>
              <input
                id="edit-phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="e.g. +91 98765 43210"
                className="mt-1 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm text-brand-charcoal focus:border-brand-orange focus:bg-brand-white focus:outline-none"
              />
            </div>
          </div>

          {error ? (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 border-t border-brand-charcoal/10 pt-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="rounded-xl border border-brand-charcoal/15 px-4 py-2 text-xs font-semibold text-brand-charcoal hover:bg-brand-bg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-brand-white hover:opacity-95 disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
