"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface ButtonProps {
  articleId: string; 
}

export default function HideButton({ articleId }: ButtonProps) {
  
  const router = useRouter(); 

  const handleClick = async (articleId: string) => {
    const supabase = createClient();
    console.log(`Button clicked for article ID: ${articleId}`);
    const {  error } = await supabase
      .from('collisions')
      .update({ status: 'hidden' })
      .eq('id', articleId);
    if (error) {
      console.log("ERROR");
      console.log(error);
      return  <div>Error</div>
    } 
    router.refresh(); 
  };

  return (
    <button type="button" onClick={() => handleClick(articleId)} className="bg-red-500 hover:bg-red-700 text-sm text-white font-bold py-1 px-2 rounded">
      HIDE
    </button>
  );
}
