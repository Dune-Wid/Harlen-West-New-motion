import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { WishlistGrid } from '@/components/wishlist-grid';
export const metadata={title:'Wishlist'};
export default function Wishlist(){return <><Header/><main id="storefront-main"><WishlistGrid/></main><Footer/></>}
