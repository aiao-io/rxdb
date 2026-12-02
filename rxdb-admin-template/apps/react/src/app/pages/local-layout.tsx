import { Outlet } from 'react-router-dom';
import { LocalDataBanner } from '../shell/local-data-banner';

/**
 * 本机数据（未同步）子树 `/local/…` 的布局（ADMIN-US-237 步骤二）：页面出口上方常驻横幅；库是外壳根上的本机数据库
 * （不经工作台布局换库），不加载同步工作台内核，页面上没有同步组。ADMIN-US-267 下线本机工作台库时连同子树删去。
 */
export default function LocalLayout() {
  return (
    <div className='flex min-h-0 flex-1 flex-col' data-testid='local-data-layout'>
      <LocalDataBanner />
      <Outlet />
    </div>
  );
}
