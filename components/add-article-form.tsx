"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useActionState } from "react";
import { submitAddArticleForm, FormState } from "@/lib/form-handlers/add-article-form-handler";

const initialState: FormState = {
    success: false,
    message: '',
}

export default function AddArticleForm() {

    const router = useRouter();

    const [formIsOpen, setFormIsOpen] = useState(false);
    const addUrlInputRef = useRef<HTMLInputElement>(null);
    const [state, formAction, isPending] = useActionState(submitAddArticleForm, initialState)

    useEffect(() => {
        if (formIsOpen) {
            addUrlInputRef.current?.focus();
            addUrlInputRef.current?.select();
        }
    }, [addUrlInputRef]);

    // when forms state changes, check if it's a success and if so, refresh view
    useEffect(() => {
        if (!state.success) return;
        setFormIsOpen(false);
        router.push("/moderation?status=draft");
    }, [state, router]);

    return (
        <>
            {! formIsOpen && <button 
                className="absolute top-2 right-4 uppercase font-body hover:bg-black hover:text-white p-0 rounded-sm px-5 md:px-3 py-3 md:py-1 w-auto whitespace-nowrap text-sky-700"
                onClick={() => setFormIsOpen(!formIsOpen)}
            >
                Add Article +
            </button>}
            {formIsOpen && <div 
                className="w-full h-auto bg-slate-200 m-0 -mt-2 p-0 pt-2 pb-2">
                    <form 
                    id="add-article-form"
                    action={formAction}
                    className="block relative bg-slate-200 rounded-lg my-0 ml-4 mr-4 p-5"
                >
                    <label htmlFor="add-url" className="font-bold text-base inline-block w-auto">Add Article from URL: &nbsp;</label>
                    <input 
                        type="text" 
                        name="add-url"
                        id="add-url"
                        ref={addUrlInputRef}
                        pattern="https://.*"
                        required
                        placeholder="https://example.com" 
                        onFocus={(e) => e.currentTarget.select()}
                        className="w-3/4 text-base max-w-[1024px] font-normal w-96 m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded" 
                    />
                    <button 
                        type="button" 
                        name="add-article-cancel" 
                         className="bg-slate-400 hover:bg-slate-600 min-w-[100px] text-sm text-white font-bold py-1 px-2 rounded mt-2 mx-1"
                        onClick={() => setFormIsOpen(false)}
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        name="add-article-submit" 
                         className="bg-green-500 hover:bg-green-700 min-w-[100px] text-sm text-white font-bold py-1 px-2 rounded mt-2 mx-1"
                    >
                        Add
                    </button>
                    {!state.success && !!state.message.length && (
                    <div className="mt-5 p-3 text-left w-1/2 rounded text-sm bg-red-800 text-white font-normal">
                        {state.message}
                    </div>
                    )}
                </form>
            </div>}
        </>
    )
}

