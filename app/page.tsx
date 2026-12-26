import { HomeContent } from '@/components/home/home-content';
import { ScrollBackground } from '@/components/home/scroll-background';
import { PopupBanners } from '@/components/public/popup-banners';
import { fetchActivePopups, fetchHomepageBackgrounds } from '@/lib/data';

export default async function HomePage() {
  const [backgrounds, popups] = await Promise.all([
    fetchHomepageBackgrounds(),
    fetchActivePopups(),
  ]);

  return (
    <>
      <ScrollBackground backgrounds={backgrounds} />
      <HomeContent />
      <PopupBanners popups={popups} />
    </>
  );
}
