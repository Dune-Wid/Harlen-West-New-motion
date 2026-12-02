'use server';
import {randomUUID} from 'node:crypto';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {createAdminClient,requireStaff} from '@/lib/supabase/admin-server';

function safeId(value:FormDataEntryValue|null){const v=String(value??'');if(!/^[0-9a-f-]{36}$/i.test(v))throw new Error('Invalid colour ID.');return v}
function safeProductId(value:FormDataEntryValue|null){const v=String(value??'');if(!/^[a-zA-Z0-9-]{2,90}$/.test(v))throw new Error('Invalid product ID.');return v}
function returnTo(productId:string,notice:string):never{redirect(`/admin/catalog/${encodeURIComponent(productId)}?notice=${encodeURIComponent(notice)}`)}
export async function uploadProductImageAction(form:FormData){
 await requireStaff(['owner','manager']);
 const productId=safeProductId(form.get('product_id'));const colorId=safeId(form.get('colorway_id'));
 const file=form.get('photo');
 if(!(file instanceof File)||file.size<500||file.size>8*1024*1024)throw new Error('Choose a product photo under 8 MB.');
 const client=await createAdminClient();
 const {data:color,error:colorError}=await client.from('product_colorways').select('product_id').eq('id',colorId).single();
 if(colorError||!color||color.product_id!==productId)throw new Error('Colour does not belong to product.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 let extension='';
 if(bytes[0]===0xFF&&bytes[1]===0xD8&&bytes[2]===0xFF)extension='jpg';
 else if(bytes.length>8&&bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71)extension='png';
 else if(bytes.length>12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP')extension='webp';
 if(!extension)throw new Error('Image must be JPEG, PNG or WebP.');
 const mimetype=extension==='jpg'?'image/jpeg':`image/${extension}`;
 const path=`products/${productId}/${colorId}/${randomUUID()}.${extension}`;
 const {error:uploadError}=await client.storage.from('harlen-product-media').upload(path,bytes,{contentType:mimetype,upsert:false});
 if(uploadError)throw new Error('Image upload failed: '+uploadError.message);
 const {data:existing}=await client.from('product_media').select('id').eq('colorway_id',colorId).eq('is_active',true).limit(1);
 const {error:mediaError}=await client.from('product_media').insert({colorway_id:colorId,storage_path:path,alt_text:String(form.get('alt_text')??'').trim().slice(0,180),sort_order:(existing?.length??0)*10});
 if(mediaError){await client.storage.from('harlen-product-media').remove([path]);throw new Error('Media record could not be created.');}
 if(!existing?.length){const publicUrl=client.storage.from('harlen-product-media').getPublicUrl(path).data.publicUrl;await client.from('product_colorways').update({image_path:publicUrl}).eq('id',colorId);}
 revalidatePath('/shop');revalidatePath('/');revalidatePath(`/shop/${productId}`);
 returnTo(productId,'Photo uploaded successfully.');
}
export async function updatePhotoAction(form:FormData){
 await requireStaff(['owner','manager']);const client=await createAdminClient();
 const productId=safeProductId(form.get('product_id'));const colorId=safeId(form.get('colorway_id'));const id=safeId(form.get('media_id'));
 const {data:row,error}=await client.from('product_media').select('id,colorway_id,storage_path').eq('id',id).single();
 if(error||!row||row.colorway_id!==colorId)throw new Error('Photo not found.');
 const {data:color}=await client.from('product_colorways').select('product_id').eq('id',colorId).single();
 if(!color||color.product_id!==productId)throw new Error('Product mismatch.');
 const mode=String(form.get('mode')??'');
 if(mode==='hide'){
   const {error:edit}=await client.from('product_media').update({is_active:false}).eq('id',id);
   if(edit)throw new Error(edit.message);
   const {data:other}=await client.from('product_media').select('storage_path').eq('colorway_id',colorId).eq('is_active',true).order('sort_order').limit(1);
   const newUrl=other?.length?client.storage.from('harlen-product-media').getPublicUrl(other[0].storage_path).data.publicUrl:'/images/product-white.webp';
   await client.from('product_colorways').update({image_path:newUrl}).eq('id',colorId);
  }
 else if(mode==='primary'){
  const url=client.storage.from('harlen-product-media').getPublicUrl(row.storage_path).data.publicUrl;
  const {error:edit}=await client.from('product_colorways').update({image_path:url}).eq('id',colorId);
  if(edit)throw new Error(edit.message);
  const {data:rows}=await client.from('product_media').select('id').eq('colorway_id',colorId).eq('is_active',true).order('sort_order');
  if(rows)await Promise.all(rows.map((v,i)=>client.from('product_media').update({sort_order:v.id===id?0:10+i}).eq('id',v.id)));
 }else if(mode==='order'){
  const rank=Number(form.get('sort_order'));
  if(!Number.isInteger(rank)||rank<0||rank>10000)throw new Error('Invalid order.');
  const {error:edit}=await client.from('product_media').update({sort_order:rank}).eq('id',id);if(edit)throw new Error(edit.message);
 }else throw new Error('Invalid image action.');
 revalidatePath(`/admin/catalog/${productId}`);revalidatePath('/shop');revalidatePath('/');
 returnTo(productId,'Photograph updated.');
}
