import {Header} from '@/components/header';import {Footer} from '@/components/footer';import {OrderConfirmation} from '@/components/order-confirmation';
export const metadata={title:'Order Confirmation'};
export default async function OrderConfirmationPage({searchParams}:{searchParams:Promise<{token?:string}>}){const token=(await searchParams).token??'';return <><Header/><main id="storefront-main"><OrderConfirmation token={token}/></main><Footer/></>}
