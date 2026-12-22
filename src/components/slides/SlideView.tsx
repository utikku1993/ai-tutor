// SlideView — dispatches a SlideDTO to the renderer for its `type`.
//
// Purely presentational: no fetching, no navigation. The Slideshow page (Wave 4)
// owns paging, dwell tracking and data loading.
import type { SlideDTO } from '../../api/types'
import { TitleSlide } from './TitleSlide'
import { SectionSlide } from './SectionSlide'
import { ContentSlide } from './ContentSlide'
import { ExampleSlide } from './ExampleSlide'
import { SummarySlide } from './SummarySlide'

export interface SlideViewProps {
  slide: SlideDTO
}

export function SlideView({ slide }: SlideViewProps) {
  switch (slide.type) {
    case 'title':
      return <TitleSlide slide={slide} />
    case 'section':
      return <SectionSlide slide={slide} />
    case 'example':
      return <ExampleSlide slide={slide} />
    case 'summary':
      return <SummarySlide slide={slide} />
    case 'content':
    default:
      // `content` is the safe default for any unknown/future type.
      return <ContentSlide slide={slide} />
  }
}

export default SlideView
