import AuthorCard from '../common/AuthorCard'
import TableOfContents from '../common/TableOfContents'
import TagList from '../common/TagList'
import RelatedLinks from '../common/RelatedLinks'
import type { TocItem } from "../content/article"

const Sidebar = ({ activeTocId, tocItems }: { activeTocId: string; tocItems: TocItem[] }) => {
  return (
    <aside className="min-w-0 lg:pt-2" aria-labelledby="sidebar-heading">
      <div className="space-y-6 lg:sticky lg:top-6">
        <h2 id="sidebar-heading" className="sr-only">
          Article sidebar
        </h2>
        <AuthorCard />
        <TableOfContents activeId={activeTocId} items={tocItems} />
        <TagList />
        <RelatedLinks />
      </div>
    </aside>
  )
}

export default Sidebar