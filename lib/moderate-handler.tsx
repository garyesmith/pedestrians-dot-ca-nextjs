"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from 'next/cache'

export type FormState = {
  success: boolean
  message: string
}

export async function submitModerateForm(prevState: FormState, formData: FormData): Promise<FormState> {
    
  const address = formData.get('address')
  const category = formData.get('category')

  const articleId = formData.get('article-id')

  console.log({ address, category, articleId })

  const supabase = await createClient();

  console.log(`Approving article ID: ${articleId}`);

  const { error } = await supabase
    .from('collisions')
    .update({ status: 'approved', category: category, location: address })
    .eq('id', articleId);
 
  if (error) {
    return { success: false, message: error.message }
  }

  revalidatePath('/collisions')
  
  return { success: true, message: 'Database updated.' }

}