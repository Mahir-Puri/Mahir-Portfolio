import Carousel from './Carousel'
import RepoCard from './RepoCard'
import { useGithubStats, type RecentRepo } from '../hooks/useGithubStats'

export default function RecentlyShippedSection() {
  const { recentRepos } = useGithubStats()

  return (
    <Carousel<RecentRepo>
      title="Recent work on GitHub"
      items={recentRepos}
      getKey={(r) => r.name}
      renderItem={(r) => <RepoCard repo={r} />}
    />
  )
}
