import { useLanguage } from '../i18n/LanguageContext.jsx';

/** Says which licence is being followed. Clicking it stops following. */
export function FollowChip({ name, onUnfollow }) {
  const { text } = useLanguage();

  return (
    <button type="button" className="follow-chip" aria-label={text.stage.stopFollowing} onClick={onUnfollow}>
      <span>
        {text.stage.following}
        <bdi>{name}</bdi>
      </span>
      <span aria-hidden="true">×</span>
    </button>
  );
}
