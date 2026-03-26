import { APP_NAME, OUTPUT_HEIGHT, OUTPUT_WIDTH } from '@/lib/constants';
import { getPublicFrames } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { PhotoBooth } from '@/components/public/photo-booth';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const frames = await getPublicFrames();
  const cloudReady = isSupabaseConfigured();

  return (
    <div className="stack">
      <section className="hero">
        <div className="page-title-row">
          <div>
            <h1>{APP_NAME}</h1>
            <p>選擇照片、套用相框，立即產生 3:4 直式輸出圖。設定好 Supabase 後，作品也會自動保存到雲端供後台查看。</p>
          </div>
          <div className="stats-grid" style={{ minWidth: 280 }}>
            <div className="stat-card">
              <span className="muted small">輸出尺寸</span>
              <strong>{OUTPUT_WIDTH} x {OUTPUT_HEIGHT}</strong>
              <span className="small muted">適合列印的直式比例</span>
            </div>
            <div className="stat-card">
              <span className="muted small">可用相框</span>
              <strong>{frames.length}</strong>
              <span className="small muted">{cloudReady ? '已連線到 Supabase' : '目前使用內建示範資料'}</span>
            </div>
          </div>
        </div>
      </section>

      {!cloudReady ? (
        <div className="notice warning">尚未設定 Supabase，目前可先試用示範相框與本機下載流程；完成設定後，照片與相框資料會改由 Supabase 提供。</div>
      ) : null}

      <PhotoBooth initialFrames={frames} cloudReady={cloudReady} />
    </div>
  );
}
