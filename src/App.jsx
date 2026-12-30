import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { DotSection } from './components/DotSection.jsx';
import { Header } from './components/Header.jsx';
import { JumpLinks } from './components/JumpLinks.jsx';
import { LicenceCard } from './components/LicenceCard.jsx';
import { Notes } from './components/Notes.jsx';
import { Registry } from './components/Registry.jsx';
import { ViewPicker } from './components/ViewPicker.jsx';
import { kindsLayout, starsLayout } from './layouts/barsLayout.js';
import { landlordsLayout } from './layouts/landlordsLayout.js';
import { placesLayout } from './layouts/placesLayout.js';
import { yearsLayout } from './layouts/yearsLayout.js';
import { randomIndex, sortByKindThenDate } from './lib/licences.js';
import { scrollBehaviour } from './lib/viewport.js';

const SECTION_IDS = ['years', 'kinds', 'places', 'stars', 'landlords'];

const scrollToSection = (id) =>
  document.getElementById(id)?.scrollIntoView({ behavior: scrollBehaviour() });

/** Scrolls to the section named in the address, such as #places, now and when it changes. */
function useHashNavigation() {
  useEffect(() => {
    const followHash = () => {
      const id = window.location.hash.slice(1);
      if (id) scrollToSection(id);
    };
    followHash();
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, []);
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

  useHashNavigation();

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
  const openSetAndScroll = (sectionId, { label, members }) =>
    openSet(sectionId, { label, members: sortByKindThenDate(members), scrollsIntoView: true });

  /** Opens a card out of the licence's dot in the year chart. */
  const openCardFromYears = (index) =>
    setOpenCard({ index, origin: sectionHandles.current.years.dotPosition(index) });

  const followFromCard = () => {
    const { index, sectionId = 'landlords' } = openCard;
    const isAlreadyFollowed = followedIndex === index;
    setFollowedIndex(isAlreadyFollowed ? null : index);
    setOpenCard(null);
    if (!isAlreadyFollowed) sectionHandles.current[sectionId].scrollToStage();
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
    followedIndex,
    onUnfollow: () => setFollowedIndex(null),
  });

  return (
    <>
      <Header
        isFinderOpen={isFinderOpen}
        onFinderToggle={setIsFinderOpen}
        onPickLicence={(index) => {
          setFollowedIndex(index);
          openCardFromYears(index);
        }}
        onSurprise={() => openCardFromYears(randomIndex())}
      />

      <JumpLinks sectionIds={[...SECTION_IDS, 'registry']} onJump={scrollToSection} />

      <main>
        <DotSection {...sectionProps('years')} buildLayout={yearsLayout} hasLegend />
        <DotSection {...sectionProps('kinds')} buildLayout={kindsLayout} hasFooter={false} />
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
        <DotSection {...sectionProps('stars')} buildLayout={starsLayout} hasLegend />
        <DotSection {...sectionProps('landlords')} buildLayout={landlordsLayout} hasLegend />
      </main>

      <Registry
        onOpenCard={(index, origin) => setOpenCard({ index, origin })}
        onShowAsDots={openSetAndScroll}
      />
      <Notes />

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
