import { profilePhotoUrl } from '../../api'
import type { Account } from '../../api'
import { Avatar } from '../Avatar'

export function AccountTopbarAvatar({ account }: { account: Account | null }) {
  const name = account?.name ?? ''
  const url = account && account.has_image !== false ? account.profile_image_url || profilePhotoUrl(account.id) : undefined
  return <Avatar name={name} initials={name.trim().slice(0, 1).toUpperCase()} imageUrl={url} size={36}
    className="avatar ring-2 ring-white shadow-sm" />
}
