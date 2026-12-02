'use server';
import {revalidatePath} from 'next/cache';import {redirect} from 'next/navigation';
import {requireStaff,createAdminClient} from '@/lib/supabase/admin-server';import {commerceAdmin} from '@/lib/commerce/server';
const roles=['owner','manager','fulfilment'];
export async function inviteStaff(form:FormData){
 await requireStaff(['owner']);const email=String(form.get('email')??'').trim().toLowerCase();const role=String(form.get('role')??'');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>180||!roles.includes(role))throw new Error('Invalid invitation.');
 const db=commerceAdmin();
 const {data,error}=await db.auth.admin.inviteUserByEmail(email);
 if(error||!data.user)throw new Error('Invitation failed. Check Supabase email settings.');
 const {error:membershipError}=await db.from('staff_members').upsert({user_id:data.user.id,role},{onConflict:'user_id'});
 if(membershipError)throw new Error('User invited, but role assignment failed. Resolve in Supabase before they sign in.');
 revalidatePath('/admin/team');redirect('/admin/team?notice=Invitation%20issued');
}
export async function changeStaffRole(form:FormData){
 const owner=await requireStaff(['owner']);const id=String(form.get('id')??'');const role=String(form.get('role')??'');
 if(!/^[0-9a-f-]{36}$/i.test(id)||!roles.includes(role))throw new Error('Invalid role request.');
 if(id===owner.userId&&role!=='owner')throw new Error('You cannot downgrade your own owner account.');
 const db=await createAdminClient();
 const {error}=await db.rpc('hw_set_staff_role',{p_user:id,p_role:role});
 if(error)throw new Error('Unable to change role: '+error.message);
 revalidatePath('/admin/team');redirect('/admin/team?notice=Updated');
}

export async function removeStaffAccess(form:FormData){
 const owner=await requireStaff(['owner']);
 const id=String(form.get('id')??'');
 if(!/^[0-9a-f-]{36}$/i.test(id))throw new Error('Invalid staff identifier.');
 if(id===owner.userId)throw new Error('You cannot revoke your own access.');
 if(String(form.get('confirmation')??'').trim()!=='REMOVE')throw new Error('Type REMOVE to confirm.');
 const client=await createAdminClient();
 const {error}=await client.rpc('hw_remove_staff_access',{p_user:id});
 if(error)throw new Error('Unable to remove staff access: '+error.message);
 revalidatePath('/admin/team');redirect('/admin/team?notice=Access%20removed');
}
