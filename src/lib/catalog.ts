/**
 * DEMO ONLY: Prices, colours, availability and copy are placeholders.
 * Later, this typed module will be replaced by the catalogue repository
 * backed by PostgreSQL without changing storefront component contracts.
 */
export type Occasion = 'office' | 'smart-casual' | 'weekend';
export type ShirtFamily = 'Poplin' | 'Oxford' | 'Twill' | 'Linen' | 'Stripe';
export type ShirtColor = { name: string; hex: string; image: string; variants?: Record<string,string>; availability?: Record<string,boolean>; media?: string[] };
export type Product = {
  id: string;
  slug: string;
  name: string;
  family: ShirtFamily;
  description: string;
  priceLkr: number;
  colors: ShirtColor[];
  sizes: readonly string[];
  occasions: readonly Occasion[];
  featured?: boolean;
  /** Demo images are not confirmed photos of manufactured HARLEN WEST products. */
  detailImage?: string;
};
const SIZES = ['S','M','L','XL','XXL'] as const;

export const products: Product[] = [
  { id:'HW-POP-01', slug:'signature-poplin', name:'Signature Poplin',family:'Poplin', description:'A clean, refined essential for the days that matter.',priceLkr:5900, sizes:SIZES,occasions:['office','smart-casual'],featured:true, colors:[{name:'White',hex:'#f2f0ec',image:'/images/colombo/shirt-white.webp'},{name:'Sky Blue',hex:'#a4bfd9',image:'/images/colombo/shirt-blue.webp'},{name:'Midnight',hex:'#172a40',image:'/images/colombo/shirt-navy.webp'}],detailImage:'/images/editorial-white.webp'},
  { id:'HW-OXF-01',slug:'everyday-oxford',name:'Everyday Oxford',family:'Oxford',description:'A modern classic with easy versatility.',priceLkr:6500,sizes:SIZES,occasions:['office','smart-casual','weekend'],featured:true,colors:[{name:'Sky Blue',hex:'#a4bfd9',image:'/images/colombo/shirt-blue.webp'},{name:'White',hex:'#f2f0ec',image:'/images/colombo/shirt-white.webp'},{name:'Stone',hex:'#c2b19f',image:'/images/colombo/shirt-sand.webp'}]},
  { id:'HW-TWL-01',slug:'refined-twill',name:'Refined Twill',family:'Twill',description:'Considered details and a confident silhouette.',priceLkr:6900,sizes:SIZES,occasions:['office','smart-casual'],featured:true,colors:[{name:'Midnight',hex:'#172a40',image:'/images/colombo/shirt-navy.webp'},{name:'Charcoal',hex:'#4a4c4e',image:'/images/colombo/shirt-charcoal.webp'}]},
  { id:'HW-LIN-01',slug:'relaxed-linen',name:'Relaxed Linen',family:'Linen',description:'Ease and texture for warmer moments.',priceLkr:6900,sizes:SIZES,occasions:['smart-casual','weekend'],featured:true,colors:[{name:'Sand',hex:'#c2b19f',image:'/images/colombo/shirt-sand.webp'},{name:'Sage',hex:'#848c7c',image:'/images/colombo/shirt-sage.webp'},{name:'White',hex:'#f2f0ec',image:'/images/colombo/shirt-white.webp'}]},
  { id:'HW-STR-01',slug:'fine-stripe',name:'Fine Stripe',family:'Stripe',description:'A subtle statement for everyday refinement.',priceLkr:6250,sizes:SIZES,occasions:['office','smart-casual'],colors:[{name:'Blue Stripe',hex:'#99abc2',image:'/images/colombo/shirt-stripe.webp'},{name:'White',hex:'#f2f0ec',image:'/images/colombo/shirt-white.webp'},{name:'Navy',hex:'#172a40',image:'/images/colombo/shirt-navy.webp'}]},
  { id:'HW-OXF-02',slug:'relaxed-oxford',name:'Relaxed Oxford',family:'Oxford',description:'A softer expression of the classic Oxford.',priceLkr:6500,sizes:SIZES,occasions:['smart-casual','weekend'],colors:[{name:'Sage',hex:'#848c7c',image:'/images/colombo/shirt-sage.webp'},{name:'Sky Blue',hex:'#a4bfd9',image:'/images/colombo/shirt-blue.webp'},{name:'Blush',hex:'#b77786',image:'/images/colombo/shirt-pink.webp'}]},
  { id:'HW-POP-02',slug:'modern-poplin',name:'Modern Poplin',family:'Poplin',description:'Designed for clean lines and modern movement.',priceLkr:5900,sizes:SIZES,occasions:['office'],colors:[{name:'White',hex:'#f2f0ec',image:'/images/colombo/shirt-white.webp'},{name:'Stone',hex:'#c2b19f',image:'/images/colombo/shirt-sand.webp'},{name:'Sky Blue',hex:'#a4bfd9',image:'/images/colombo/shirt-blue.webp'}]},
  { id:'HW-LIN-02',slug:'weekend-linen',name:'Weekend Linen',family:'Linen',description:'Relaxed structure for time well spent.',priceLkr:6900,sizes:SIZES,occasions:['weekend'],colors:[{name:'Stone',hex:'#c2b19f',image:'/images/colombo/shirt-sand.webp'},{name:'White',hex:'#f2f0ec',image:'/images/colombo/shirt-white.webp'},{name:'Sage',hex:'#848c7c',image:'/images/colombo/shirt-sage.webp'}]},
  { id:'HW-TWL-02',slug:'night-twill',name:'Night Twill',family:'Twill',description:'A deeper tone for the modern wardrobe.',priceLkr:6900,sizes:SIZES,occasions:['smart-casual','weekend'],colors:[{name:'Charcoal',hex:'#4a4c4e',image:'/images/colombo/shirt-charcoal.webp'},{name:'Midnight',hex:'#172a40',image:'/images/colombo/shirt-navy.webp'}]},
  { id:'HW-STR-02',slug:'tailored-stripe',name:'Tailored Stripe',family:'Stripe',description:'Classic vertical lines with an easy finish.',priceLkr:6250,sizes:SIZES,occasions:['office','smart-casual'],colors:[{name:'Blue Stripe',hex:'#99abc2',image:'/images/colombo/shirt-stripe.webp'},{name:'Charcoal',hex:'#4a4c4e',image:'/images/colombo/shirt-charcoal.webp'},{name:'White',hex:'#f2f0ec',image:'/images/colombo/shirt-white.webp'}]},
  { id:'HW-OXF-03',slug:'city-oxford',name:'City Oxford',family:'Oxford',description:'A wardrobe anchor with understated presence.',priceLkr:6500,sizes:SIZES,occasions:['office','smart-casual'],colors:[{name:'White',hex:'#f2f0ec',image:'/images/colombo/shirt-white.webp'},{name:'Midnight',hex:'#172a40',image:'/images/colombo/shirt-navy.webp'},{name:'Sky Blue',hex:'#a4bfd9',image:'/images/colombo/shirt-blue.webp'}]},
  { id:'HW-POP-03',slug:'everyday-poplin',name:'Everyday Poplin',family:'Poplin',description:'A dependable foundation for the week.',priceLkr:5900,sizes:SIZES,occasions:['office'],colors:[{name:'White',hex:'#f2f0ec',image:'/images/colombo/shirt-white.webp'},{name:'Sky Blue',hex:'#a4bfd9',image:'/images/colombo/shirt-blue.webp'},{name:'Charcoal',hex:'#4a4c4e',image:'/images/colombo/shirt-charcoal.webp'}]}
];

export const occasions = [
 {slug:'office' as const,label:'Office',image:'/images/office.webp',description:'Composed for the day ahead.'},
 {slug:'smart-casual' as const,label:'Smart Casual',image:'/images/smart-casual.webp',description:'Refined without the formality.'},
 {slug:'weekend' as const,label:'Weekend',image:'/images/weekend.webp',description:'An easier kind of confidence.'}
];

export const featuredProducts=products.filter(p=>p.featured);
export const getProductBySlug=(slug:string)=>products.find(p=>p.slug===slug);
export const money=(amount:number)=>`LKR ${amount.toLocaleString('en-LK')}`;
