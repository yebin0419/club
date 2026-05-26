import { redirect } from 'next/navigation'

interface Props { params: Promise<{ clubId: string }> }

export default async function ClubPage({ params }: Props) {
  const { clubId } = await params
  redirect(`/clubs/${clubId}/notices`)
}
