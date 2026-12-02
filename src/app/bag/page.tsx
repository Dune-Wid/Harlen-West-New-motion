import { Header } from '@/components/header';import { Footer } from '@/components/footer';import { BagPageContent } from '@/components/bag-page-content';
export const metadata={title:'Your Bag'};
export default function BagPage(){return <><Header/><main id="storefront-main"><BagPageContent/></main><Footer/></>}
