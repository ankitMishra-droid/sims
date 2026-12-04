let _activeLocks = 0
let _rootLockCount = 0
let _savedBodyOverflow = ''
let _savedRootOverflow = ''

/**
 * Acquire a reference-counted background scroll lock so overlapping overlays
 * (mobile sidebar drawer, modals, command palette, AI chat) never clobber each other.
 */
export function acquireBodyScrollLock({ lockRoot = false } = {}) {
  if (typeof document === 'undefined') {
    return () => {}
  }

  let released = false
  if (_activeLocks === 0) {
    _savedBodyOverflow = document.body.style.overflow || ''
  }
  _activeLocks += 1
  document.body.style.overflow = 'hidden'

  if (lockRoot) {
    if (_rootLockCount === 0) {
      _savedRootOverflow = document.documentElement.style.overflow || ''
    }
    _rootLockCount += 1
    document.documentElement.style.overflow = 'hidden'
  }

  return () => {
    if (released) return
    released = true

    _activeLocks = Math.max(0, _activeLocks - 1)
    if (_activeLocks === 0) {
      document.body.style.overflow = _savedBodyOverflow
    }

    if (lockRoot) {
      _rootLockCount = Math.max(0, _rootLockCount - 1)
      if (_rootLockCount === 0) {
        document.documentElement.style.overflow = _savedRootOverflow
      }
    }
  }
}

export function resetScrollLocksForTest() {
  _activeLocks = 0
  _rootLockCount = 0
  _savedBodyOverflow = ''
  _savedRootOverflow = ''
}
