export const EXTRACTION_STATUS = {
  UPLOADED: { label: 'Uploaded', tone: 'neutral', icon: '↑' },
  PROCESSING: { label: 'Processing', tone: 'info', icon: '…' },
  COMPLETED: { label: 'Completed', tone: 'ok', icon: '✓' },
  FAILED: { label: 'Failed', tone: 'danger', icon: '✕' },
}

export const REVIEW_STATUS = {
  PENDING: { label: 'Pending review', tone: 'neutral', icon: '○' },
  NEEDS_ATTENTION: { label: 'Needs attention', tone: 'warn', icon: '!' },
  REVIEWED: { label: 'Reviewed', tone: 'ok', icon: '✓' },
}

export const DUPLICATE_STATUS = {
  NOT_CHECKED: { label: 'Not checked', tone: 'neutral', icon: '–' },
  CLEAR: { label: 'No duplicate found', tone: 'ok', icon: '✓' },
  POSSIBLE_DUPLICATE: { label: 'Possible duplicate', tone: 'warn', icon: '⚠' },
  CONFIRMED_DUPLICATE: { label: 'Confirmed duplicate', tone: 'danger', icon: '⚠' },
}

export const STATUS_MAPS = {
  extraction: EXTRACTION_STATUS,
  review: REVIEW_STATUS,
  duplicate: DUPLICATE_STATUS,
}

export const isDuplicateFlagged = (status) =>
  status === 'POSSIBLE_DUPLICATE' || status === 'CONFIRMED_DUPLICATE'