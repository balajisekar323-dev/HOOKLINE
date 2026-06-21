import ActionBar from './ActionBar.jsx'
import CaptionGroups from './CaptionGroups.jsx'
import HashtagCloud from './HashtagCloud.jsx'
import HookList from './HookList.jsx'
import MetaCards from './MetaCards.jsx'
import SummaryCard from './SummaryCard.jsx'

export default function ResultsPanel({
  result,
  filename,
  onRegenerateHooks,
  onRegenerateCaptions,
  regeneratingHooks,
  regeneratingCaptions,
  canRegenerate = true,
}) {
  if (!result) return null

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-lg font-semibold text-ink">Results</h2>
        <ActionBar result={result} filename={filename} />
      </div>

      <MetaCards
        language={result.language}
        category={result.category}
        targetAudience={result.target_audience}
      />

      <SummaryCard summary={result.summary} />

      <HookList
        hooks={result.hooks || []}
        onRegenerate={onRegenerateHooks}
        isRegenerating={regeneratingHooks}
        canRegenerate={canRegenerate}
      />

      <CaptionGroups
        captions={result.captions || {}}
        onRegenerate={onRegenerateCaptions}
        isRegenerating={regeneratingCaptions}
        canRegenerate={canRegenerate}
      />

      <HashtagCloud hashtags={result.hashtags || []} />
    </div>
  )
}
