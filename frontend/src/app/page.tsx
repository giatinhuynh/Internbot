import { redirect } from 'next/navigation'

export default function RootPage() {
  redirect(process.env.NODE_ENV === 'development' ? '/coordinator/login' : '/login')
}
