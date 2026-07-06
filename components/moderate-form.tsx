"use client";

import { useActionState } from 'react'
import { submitModerateForm, FormState } from "@/lib/moderate-handler"

interface FormProps {
  articleId: string; 
}

const initialState: FormState = {
  success: false,
  message: '',
}

export function ModerateForm({ articleId }: FormProps) {

  const [state, formAction, isPending] = useActionState(submitModerateForm, initialState)

  return (
    <form action={formAction}>
      <div>
        <label htmlFor="address">Address:</label>
        <input type="hidden" name="article-id" value={articleId} />
        <input
          id="address"
          name="address"
          type="text"
          required
          className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
        />
        &nbsp;
        <label htmlFor="category">Category:</label>
        <select
          id="category"
          name="category"
          required
          className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
        >
          <option value="collision">Collision</option>
          <option value="news">News</option>
          <option value="news">Other</option>
        </select>
        &nbsp;
        <button 
          type="submit" 
          disabled={isPending} 
          className="m-1 bg-green-500 hover:bg-green-700 text-sm text-white font-bold py-1 px-2 rounded"
        >
          {isPending ? 'Sending...' : 'APPROVE'}
        </button>

        {state.message && (
          <div
            className={`mt-4 p-3 rounded text-sm text-center ${
              state.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {state.message}
          </div>
        )}

      </div>
    </form>
  );
}