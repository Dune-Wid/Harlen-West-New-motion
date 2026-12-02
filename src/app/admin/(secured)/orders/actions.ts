'use server';
import {revalidatePath} from 'next/cache';import {redirect} from 'next/navigation';
import {sendOrderUpdate} from '@/lib/commerce/email';
import {createAdminClient,requireStaff} from '@/lib/supabase/admin-server';
export async function updateOrderStatus(form:FormData){
 await requireStaff(['owner','manager','fulfilment']);
 const id=String(form.get('id')??''),status=String(form.get('status')??'');
 if(!/^[0-9a-f-]{36}$/i.test(id)||!['confirmed','fulfilling','shipped','delivered','cancelled'].includes(status))throw new Error('Invalid order transition.');
 const client=await createAdminClient();
 const {error}=await client.rpc('hw_change_order_status',{p_id:id,p_status:status});
 if(error)redirect(`/admin/orders/${encodeURIComponent(id)}?error=${encodeURIComponent(error.message.slice(0,160))}`);
 const {data:updated}=await client.from('orders').select('guest_email,public_reference').eq('id',id).single();
 if(updated?.guest_email && updated.public_reference)await sendOrderUpdate({email:updated.guest_email,reference:updated.public_reference,status,idempotencyKey:`order-${id}-${status}`});
 revalidatePath('/admin/orders');revalidatePath(`/admin/orders/${id}`);revalidatePath('/admin/inventory');
 redirect(`/admin/orders/${id}?notice=Order%20updated`);
}
