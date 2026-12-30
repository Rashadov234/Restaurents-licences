import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { DotSection } from './components/DotSection.jsx';
import { Header } from './components/Header.jsx';
import { JumpLinks } from './components/JumpLinks.jsx';
import { LicenceCard } from './components/LicenceCard.jsx';
import { Notes } from './components/Notes.jsx';
import { Registry } from './components/Registry.jsx';
import { ViewPicker } from './components/ViewPicker.jsx';
import { kindsLayout, landlordsLayout, starsLayout } from './layouts/barsLayout.js';
import { placesLayout } from './layouts/placesLayout.js';
import { yearsLayout } from './layouts/yearsLayout.js';
import { randomIndex, sortByKindThenDate } from './lib/licences.js';
import { scrollBehaviour } from './lib/viewport.js';

const SECTION_IDS = ['places', 'years', 'kinds', 'stars', 'landlords'];

// Sections that do not show the followed licence.
const UNFOLLOWED_SECTIONS = new Set(['kinds']);

const scrollToSection = (id) => document.getElementById(id)?.scrollIntoView({ behavior: scrollBehaviour() });

const pageFromHash = () => (window.location.hash === '#registry' ? 'registry' : 'home');

/**
 * The page to show: 'registry' when the address ends in #registry, otherwise 'home'.
 * Another hash, such as #places, scrolls to that section of the home page.
 */
function useHashNavigation() {
  const [page, setPage] = useState(pageFromHash);

  useEffect(() => {
    const followHash = () => {
      const nextPage = pageFromHash();
      setPage(nextPage);
      const id = window.location.hash.slice(1);
      if (nextPage === 'home' && id) requestAnimationFrame(() => scrollToSection(id));
    };
    followHash();
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, []);

  /** Goes to a page through the address, so the browser's back button returns. */
  const goTo = useCallback((nextPage) => {
    if (nextPage === pageFromHash()) return;
    window.location.hash = nextPage === 'registry' ? 'registry' : '';
    window.scrollTo(0, 0);
  }, []);

  return [page, goTo];
}

export default function App() {
  // The set of licences opened in each section: { sectionId: { label, members, origin } }.
  const [openSets, setOpenSets] = useState({});
  // The licence card: { index, origin, sectionId }, or null when closed.
  const [openCard, setOpenCard] = useState(null);
  const [followedIndex, setFollowedIndex] = useState(null);
  const [isFinderOpen, setIsFinderOpen] = useState(false);
  const [mapView, setMapView] = useState('governorate');
  const sectionHandles = useRef({});
  // A section to scroll to once the home page is back, after leaving the registry page.
  const pendingScroll = useRef(null);

  const [page, goTo] = useHashNavigation();

  useEffect(() => {
    if (page !== 'home' || !pendingScroll.current) return;
    sectionHandles.current[pendingScroll.current]?.scrollToStage();
    pendingScroll.current = null;
  }, [page]);

  const openSet = useCallback(
    (sectionId, set) => setOpenSets((current) => ({ ...current, [sectionId]: set })),
    [],
  );
  const closeSet = useCallback(
    (sectionId) => setOpenSets((current) => ({ ...current, [sectionId]: null })),
    [],
  );

  // Escape closes one thing at a time: the search results first, then the opened sets.
  // An open card closes itself, because it is a <dialog>.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape' || openCard) return;
      if (isFinderOpen) setIsFinderOpen(false);
      else setOpenSets({});
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [openCard, isFinderOpen]);

  /** Opens a set from outside its section (a card or the registry) and scrolls to it. */
  const openSetAndScroll = (sectionId, { label, members }) => {
    goTo('home');
    openSet(sectionId, { label, members: sortByKindThenDate(members), scrollsIntoView: true });
  };

  /** Opens a card out of the licence's dot in the year chart, when the chart is on screen. */
  const openCardFromYears = (index) =>
    setOpenCard({ index, origin: sectionHandles.current.years?.dotPosition(index) });

  const followFromCard = () => {
    const { index, sectionId: cardSection = 'landlords' } = openCard;
    const sectionId = UNFOLLOWED_SECTIONS.has(cardSection) ? 'years' : cardSection;
    const isAlreadyFollowed = followedIndex === index;
    setFollowedIndex(isAlreadyFollowed ? null : index);
    setOpenCard(null);
    if (isAlreadyFollowed) return;
    if (page === 'home') {
      sectionHandles.current[sectionId].scrollToStage();
    } else {
      pendingScroll.current = sectionId;
      goTo('home');
    }
  };

  const placesLayoutForView = useMemo(() => placesLayout.bind(null, mapView), [mapView]);

  /** The props every dot section needs. */
  const sectionProps = (id) => ({
    id,
    ref: (handle) => {
      sectionHandles.current[id] = handle;
    },
    openSet: openSets[id] ?? null,
    onOpenSet: (set) => openSet(id, set),
    onCloseSet: () => closeSet(id),
    onOpenCard: (index, origin) => setOpenCard({ index, origin, sectionId: id }),
    followedIndex: UNFOLLOWED_SECTIONS.has(id) ? null : followedIndex,
    onUnfollow: () => setFollowedIndex(null),
  });

  return (
    <>
      <Header
        page={page}
        onGoTo={goTo}
        isFinderOpen={isFinderOpen}
        onFinderToggle={setIsFinderOpen}
        onPickLicence={(index) => {
          setFollowedIndex(index);
          openCardFromYears(index);
        }}
        onSurprise={() => openCardFromYears(randomIndex())}
      />

      {page === 'registry' ? (
        <main>
          <Registry
            onOpenCard={(index, origin) => setOpenCard({ index, origin })}
            onShowAsDots={openSetAndScroll}
          />
        </main>
      ) : (
        <>
          <JumpLinks sectionIds={SECTION_IDS} onJump={scrollToSection} />

          <main>
            <DotSection
              {...sectionProps('places')}
              buildLayout={placesLayoutForView}
              colourBy="governorate"
              listsTowns
            >
              <ViewPicker
                view={mapView}
                onChange={(view) => {
                  setMapView(view);
                  closeSet('places');
                }}
              />
            </DotSection>
            <DotSection {...sectionProps('years')} buildLayout={yearsLayout} hasLegend />
            <div className="container chart-pair">
              <DotSection {...sectionProps('kinds')} buildLayout={kindsLayout} hasFooter={false} isPaired />
              <DotSection {...sectionProps('stars')} buildLayout={starsLayout} hasLegend isPaired />
            </div>
            <DotSection {...sectionProps('landlords')} buildLayout={landlordsLayout} hasLegend />
          </main>

          <Notes />
        </>
      )}

      {openCard && (
        <LicenceCard
          index={openCard.index}
          origin={openCard.origin}
          isFollowed={followedIndex === openCard.index}
          onClose={() => setOpenCard(null)}
          onToggleFollow={followFromCard}
          onShowAnother={() => setOpenCard({ index: randomIndex(), sectionId: openCard.sectionId })}
          onOpenSet={(homeSectionId, set) => {
            setOpenCard(null);
            openSetAndScroll(openCard.sectionId ?? homeSectionId, set);
          }}
        />
      )}
    </>
  );
}
