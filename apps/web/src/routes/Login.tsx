import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '@/store'
import { login } from '@/store/slices/authSlice'
import { useLoginMutation, useRegisterMutation, useGetUniversitiesQuery } from '@/store/api/apiSlice'

type Tab = 'signin' | 'signup'

const YEAR_OPTIONS = ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate']

const inputClass =
  'w-full rounded-lg border border-umd-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 px-3 py-2 text-sm shadow-sm focus:border-uni-primary dark:focus:border-uni-secondary focus:ring-2 focus:ring-uni-primary/20 focus:outline-none transition-colors'

export default function Login() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('signin')

  const [loginApi, { isLoading: loginLoading }] = useLoginMutation()
  const [registerApi, { isLoading: registerLoading }] = useRegisterMutation()
  const { data: universities = [] } = useGetUniversitiesQuery()

  // ── Sign In state (unified for student + admin) ──
  const [loginId, setLoginId] = useState('')
  const [loginPass, setLoginPass] = useState('')
  const [loginError, setLoginError] = useState('')

  // ── Student Sign Up state ──
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [directoryId, setDirectoryId] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [dob, setDob] = useState('')
  const [major, setMajor] = useState('')
  const [year, setYear] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [universityId, setUniversityId] = useState('')
  const [signupError, setSignupError] = useState('')

  // ── Unified login handler — routes by role ──
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')

    try {
      const result = await loginApi({ username: loginId, password: loginPass }).unwrap()
      dispatch(
        login({
          id: result.id,
          email: result.email,
          name: result.name,
          role: result.role,
          firstName: result.firstName,
          lastName: result.lastName,
          directoryId: result.directoryId ?? undefined,
          dob: result.dob ?? undefined,
          major: result.major ?? undefined,
          year: result.year ?? undefined,
          phone: result.phone ?? undefined,
          university: result.university ?? undefined,
        })
      )
      // Route to the correct dashboard based on role
      navigate((result.role === 'admin' || result.role === 'super_admin') ? '/admin' : '/student')
    } catch (err: any) {
      setLoginError(err?.data?.error || 'Invalid credentials. Please try again.')
    }
  }

  // ── Student signup handler ──
  const handleStudentSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setSignupError('')

    if (!universityId) {
      setSignupError('Please select your university.')
      return
    }

    if (password !== confirmPassword) {
      setSignupError('Passwords do not match.')
      return
    }

    if (password.length < 6) {
      setSignupError('Password must be at least 6 characters.')
      return
    }

    try {
      const result = await registerApi({
        email,
        password,
        firstName,
        lastName,
        directoryId: directoryId || undefined,
        dob: dob || undefined,
        major: major || undefined,
        year: year || undefined,
        phone: phone || undefined,
        universityId,
      }).unwrap()

      dispatch(
        login({
          id: result.id,
          role: result.role,
          email: result.email,
          name: result.name,
          firstName: result.firstName,
          lastName: result.lastName,
          directoryId: result.directoryId ?? undefined,
          dob: result.dob ?? undefined,
          major: result.major ?? undefined,
          year: result.year ?? undefined,
          phone: result.phone ?? undefined,
          university: result.university ?? undefined,
        })
      )
      navigate('/student')
    } catch (err: any) {
      setSignupError(err?.data?.error || 'Registration failed. Please try again.')
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center py-8">
      <div className="w-full max-w-lg">
        {/* Card */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 shadow-xl border border-umd-gray-200 dark:border-slate-600 overflow-hidden">
          {/* Header band — neutral dark slate */}
          <div className="bg-universal px-8 py-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
              <span className="text-2xl">🎓</span>
            </div>
            <h2 className="text-xl font-bold text-white">University Snack Stalker</h2>
            <p className="mt-1 text-sm text-white/60">
              {tab === 'signin'
                ? 'Sign in with your university credentials'
                : 'Create a new student account'}
            </p>
          </div>

          {/* Tab switcher */}
          <div className="flex border-b border-umd-gray-200 dark:border-slate-600">
            <button
              type="button"
              onClick={() => { setTab('signin'); setSignupError('') }}
              className={`flex-1 py-3 text-sm font-semibold transition-colors cursor-pointer border-none ${
                tab === 'signin'
                  ? 'bg-white dark:bg-slate-800 text-umd-gray-900 dark:text-slate-100 border-b-2 border-b-umd-gray-900 dark:border-b-slate-200'
                  : 'bg-umd-gray-50 dark:bg-slate-700/50 text-umd-gray-500 dark:text-slate-400 hover:text-umd-gray-700 dark:hover:text-slate-300'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setTab('signup'); setLoginError('') }}
              className={`flex-1 py-3 text-sm font-semibold transition-colors cursor-pointer border-none ${
                tab === 'signup'
                  ? 'bg-white dark:bg-slate-800 text-umd-gray-900 dark:text-slate-100 border-b-2 border-b-umd-gray-900 dark:border-b-slate-200'
                  : 'bg-umd-gray-50 dark:bg-slate-700/50 text-umd-gray-500 dark:text-slate-400 hover:text-umd-gray-700 dark:hover:text-slate-300'
              }`}
            >
              Student Sign Up
            </button>
          </div>

          {/* ── Unified Sign In Form ── */}
          {tab === 'signin' && (
            <form onSubmit={handleLogin} className="px-8 py-6 space-y-5">
              {loginError && (
                <div className="rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 px-4 py-2.5 text-sm text-red-700 dark:text-red-300">
                  {loginError}
                </div>
              )}

              <div>
                <label htmlFor="loginId" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                  Email or Directory ID
                </label>
                <input
                  id="loginId"
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="you@university.edu or your ID"
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-umd-gray-500 dark:text-slate-400">
                  Students: use your university email or Directory ID. Admins: use your admin username.
                </p>
              </div>

              <div>
                <label htmlFor="loginPass" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <input
                  id="loginPass"
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full rounded-lg bg-universal py-2.5 text-sm font-bold text-white shadow-sm hover:bg-universal-dark focus:ring-2 focus:ring-slate-400/40 focus:outline-none transition-colors cursor-pointer border-none disabled:opacity-60"
              >
                {loginLoading ? 'Signing In...' : 'Sign In'}
              </button>

              <p className="text-center text-xs text-umd-gray-500 dark:text-slate-400">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setTab('signup')}
                  className="text-umd-gray-700 dark:text-slate-300 font-semibold hover:underline cursor-pointer bg-transparent border-none p-0"
                >
                  Sign up here
                </button>
              </p>
            </form>
          )}

          {/* ── Student Sign Up Form ── */}
          {tab === 'signup' && (
            <form onSubmit={handleStudentSignup} className="px-8 py-6 space-y-4">
              {signupError && (
                <div className="rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 px-4 py-2.5 text-sm text-red-700 dark:text-red-300">
                  {signupError}
                </div>
              )}

              {/* University picker — first field */}
              <div>
                <label htmlFor="university" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                  University <span className="text-umd-gray-900 dark:text-slate-100 font-bold">*</span>
                </label>
                <select
                  id="university"
                  required
                  value={universityId}
                  onChange={(e) => setUniversityId(e.target.value)}
                  className={inputClass}
                >
                  <option value="" disabled>Select your university</option>
                  {universities.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>

              {/* Name row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                    First Name <span className="text-uni-primary dark:text-amber-400">*</span>
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                    Last Name <span className="text-uni-primary dark:text-amber-400">*</span>
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Directory ID */}
              <div>
                <label htmlFor="directoryId" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                  University Directory ID <span className="text-uni-primary dark:text-amber-400">*</span>
                </label>
                <input
                  id="directoryId"
                  type="text"
                  required
                  value={directoryId}
                  onChange={(e) => setDirectoryId(e.target.value)}
                  placeholder="e.g. jsmith123"
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-umd-gray-500 dark:text-slate-400">
                  Your university Directory ID (used as your login)
                </p>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                  University Email <span className="text-uni-primary dark:text-amber-400">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className={inputClass}
                />
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(555) 555-0123"
                  className={inputClass}
                />
              </div>

              {/* DOB + Year row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dob" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                    Date of Birth <span className="text-uni-primary dark:text-amber-400">*</span>
                  </label>
                  <input
                    id="dob"
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="year" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                    Year <span className="text-uni-primary dark:text-amber-400">*</span>
                  </label>
                  <select
                    id="year"
                    required
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className={inputClass}
                  >
                    <option value="" disabled>Select year</option>
                    {YEAR_OPTIONS.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Major */}
              <div>
                <label htmlFor="major" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                  Major <span className="text-uni-primary dark:text-amber-400">*</span>
                </label>
                <input
                  id="major"
                  type="text"
                  required
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  placeholder="e.g. Computer Science"
                  className={inputClass}
                />
              </div>

              {/* Password row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                    Password <span className="text-uni-primary dark:text-amber-400">*</span>
                  </label>
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 chars"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-umd-gray-700 dark:text-slate-300 mb-1">
                    Confirm Password <span className="text-uni-primary dark:text-amber-400">*</span>
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={registerLoading}
                className="w-full rounded-lg bg-universal py-2.5 text-sm font-bold text-white shadow-sm hover:bg-universal-dark focus:ring-2 focus:ring-slate-400/40 focus:outline-none transition-colors cursor-pointer border-none disabled:opacity-60"
              >
                {registerLoading ? 'Creating Account...' : 'Create Account'}
              </button>

              <p className="text-center text-xs text-umd-gray-500 dark:text-slate-400">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setTab('signin')}
                  className="text-umd-gray-700 dark:text-slate-300 font-semibold hover:underline cursor-pointer bg-transparent border-none p-0"
                >
                  Sign in here
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
